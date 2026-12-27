import { afterEach, describe, expect, it, vi } from 'vitest'
import { statusResponse } from '../test/fixtures'
import { TreetopApiError, TreetopClient, validateBrowserAccessToken } from './client'

function ok(body = '{}', contentType = 'application/json') {
  return new Response(body, { status: 200, headers: { 'Content-Type': contentType } })
}

describe('TreetopClient access tokens', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each(['', '.', '..'])('rejects an ambiguous policy path for user "%s" before fetching', async (user) => {
    const fetchMock = vi.fn(async () => ok())
    vi.stubGlobal('fetch', fetchMock)
    const client = new TreetopClient('https://example.com')
    await expect(client.userPolicies(user)).rejects.toThrow(/user/i)
    await expect(client.userPoliciesRaw(user)).rejects.toThrow(/user/i)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('keeps reserved characters inside the user path segment', async () => {
    const fetchMock = vi.fn(async () => ok('policy', 'text/plain'))
    vi.stubGlobal('fetch', fetchMock)
    const client = new TreetopClient('https://example.com')
    await client.userPoliciesRaw('a/b?#')
    expect(fetchMock).toHaveBeenCalledWith('https://example.com/api/v1/policies/a%2Fb%3F%23?format=raw', expect.anything())
  })

  it.each(['https://user:secret@server.test', 'https://server.test?key=secret', '/proxy#secret',
    '//server.test', '/\\server.test', 'http://', 'file:///tmp', 'relative/path'])(
    'rejects an ambiguous or credential-bearing base URL without reflecting it (%s)',
    (baseUrl) => {
      expect(() => new TreetopClient(baseUrl)).toThrow('Server URL')
      expect(() => validateBrowserAccessToken(baseUrl, 'sample')).toThrow('Server URL')
      expect(() => new TreetopClient(baseUrl)).not.toThrow(/secret/)
    },
  )

  it('redacts reflected tokens in failed items within a successful HTTP response', async () => {
    const version = { hash: 'hash', loaded_at: '2026-12-26T11:00:00Z', label_set: null, generation: 1 }
    vi.stubGlobal('fetch', vi.fn(async () => ok(JSON.stringify({
      results: [{ index: 0, status: 'failed', error: 'invalid secret-token' }], successful: 0, failed: 1, version,
    }))))
    const client = new TreetopClient('/', { accessToken: 'secret-token' })
    const body = await client.authorize({ requests: [{
      principal: { User: { id: 'alice', groups: [], namespace: [] } },
      action: { id: 'read', namespace: [] }, resource: { kind: 'Photo', id: '1' },
    }] })
    expect(body.results[0].error).toBe('invalid <redacted>')
  })

  it('adds Bearer authorization only to protected paths', async () => {
    const requests: Array<{ url: string; authorization: string | null }> = []
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (new Headers(init?.headers).has('Authorization')) expect(init?.redirect).toBe('error')
      requests.push({
        url: String(input),
        authorization: new Headers(init?.headers).get('Authorization'),
      })
      return String(input).endsWith('/metrics') || String(input).endsWith('/livez') || String(input).endsWith('/readyz')
        ? ok('ok\n', 'text/plain')
        : ok(JSON.stringify(statusResponse))
    }))
    const client = new TreetopClient('/treetop-api', { accessToken: 'memory-only-token' })

    await client.status()
    await client.metrics()
    await client.live()
    await client.ready()
    await client.openapi()

    expect(requests.map(({ url, authorization }) => [new URL(url, location.href).pathname, authorization]))
      .toEqual([
        ['/treetop-api/api/v1/status', 'Bearer memory-only-token'],
        ['/treetop-api/metrics', 'Bearer memory-only-token'],
        ['/treetop-api/livez', null],
        ['/treetop-api/readyz', null],
        ['/treetop-api/openapi.json', null],
      ])
  })

  it('clears rejected credentials through the unauthorized callback', async () => {
    const onUnauthorized = vi.fn()
    vi.stubGlobal('fetch', vi.fn(async () => new Response('rejected-token', { status: 401 })))
    const client = new TreetopClient('/treetop-api', {
      accessToken: 'rejected-token',
      onUnauthorized,
    })

    const error = await client.status().catch((cause: unknown) => cause)

    expect(error).toBeInstanceOf(TreetopApiError)
    expect((error as Error).message).toBe('Access token required or rejected.')
    expect((error as Error).message).not.toContain('rejected-token')
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('redacts a token echoed by a non-authentication error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      JSON.stringify({
        error: 'bad secret-token', code: 'bad_secret-token',
        details: { line: 12, column: 'secret-token', extra: 'secret-token' },
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    )))
    const client = new TreetopClient('/treetop-api', { accessToken: 'secret-token' })

    const error = await client.status().catch((cause: unknown) => cause)

    expect((error as Error).message).toBe('bad <redacted>')
    expect(error).toMatchObject({ code: 'bad_<redacted>', details: { line: 12 } })
    expect(JSON.stringify(error)).not.toContain('secret-token')
  })

  it.each(['null', '{"error":123}', '[]'])('handles malformed JSON error envelopes (%s)', async (body) => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status: 400 })))
    await expect(new TreetopClient('/').status()).rejects.toThrow('Request failed (400)')
  })

  it('rejects malformed tokens and non-loopback plaintext servers without echoing tokens', () => {
    const secret = 'invalid token value'
    expect(() => validateBrowserAccessToken('/treetop-api', secret)).toThrow('invalid characters')
    try {
      validateBrowserAccessToken('/treetop-api', secret)
    } catch (error) {
      expect(String(error)).not.toContain(secret)
    }
    expect(() => validateBrowserAccessToken('http://example.test', 'valid-token'))
      .toThrow('require HTTPS outside loopback')
    expect(() => validateBrowserAccessToken('http://127.0.0.2:9999', 'valid-token')).not.toThrow()
  })
})
