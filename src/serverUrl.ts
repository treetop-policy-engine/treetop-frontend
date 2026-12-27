// Base URLs are public profile data. A query or fragment also changes
// which part of the URL receives the appended API path.
export function isServerUrl(value: string): boolean {
  const url = value.trim()
  if (/[\\?#\s]/.test(url)) return false
  if (url.startsWith('/')) return !url.startsWith('//')
  if (!/^https?:\/\/[^/]/i.test(url)) return false
  try {
    const parsed = new URL(url)
    return !parsed.username && !parsed.password
  } catch {
    return false
  }
}

export const SERVER_URL_ERROR = 'Server URL must be an HTTP(S) URL or root-relative path without credentials, query or fragment.'

// Strip a slash run in linear time, even on a large pasted URL.
export function trimServerUrl(value: string): string {
  const url = value.trim()
  let end = url.length
  while (end && url[end - 1] === '/') end--
  return url.slice(0, end)
}

// Vite embeds configuration in public JS. Fail before bundling, without
// reproducing the rejected value or a JSON parser's input excerpt.
export function assertPublicServerUrls(apiUrl?: string, profiles?: string): void {
  if (apiUrl && !isServerUrl(apiUrl)) throw new Error(SERVER_URL_ERROR)
  if (!profiles) return
  const invalid = new Error('VITE_TREETOP_SERVER_PROFILES must contain only public server names, IDs and safe URLs.')
  let config: unknown
  try {
    config = JSON.parse(profiles)
  } catch {
    throw invalid
  }
  if (!Array.isArray(config)) {
    if (!config || typeof config !== 'object' || !('servers' in config)) throw invalid
    if (Object.keys(config).some((key) => key !== 'servers' && key !== 'defaultServer')) throw invalid
    if ('defaultServer' in config && typeof config.defaultServer !== 'string') throw invalid
    config = config.servers
  }
  if (!Array.isArray(config)) throw invalid
  for (const server of config) {
    if (!server || typeof server !== 'object' ||
      Object.keys(server).some((key) => !['name', 'id', 'url'].includes(key)) ||
      typeof server.name !== 'string' || (server.id !== undefined && typeof server.id !== 'string') ||
      typeof server.url !== 'string' || !isServerUrl(server.url)) throw invalid
  }
}
