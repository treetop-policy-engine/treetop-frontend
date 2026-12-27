# Changelog

## [Unreleased]

### Security

- **Breaking change.** Reject credentials, query strings and fragments in
  server URLs. Use a root-relative path or an absolute HTTP(S) URL and
  enter credentials separately. Recreate invalid saved profiles and rotate
  exposed secrets. Failed authorization items also redact reflected tokens.
  Vite and the container reject unexpected public profile fields. Keep
  proxy credentials on one line with padding only at the end.
- Redact reflected credentials in API error messages and codes. Retain only
  numeric line and column details. Reject blank revision and permit identifiers.
- **Breaking change.** Token-bearing requests reject redirects. Configure the
  final server or reverse-proxy URL directly.

### Breaking changes

- Policy lookups now reject empty, `.` and `..` user IDs before sending
  requests. Use a distinct user ID. Other IDs still use URL encoding.

## [0.2.2] - 2026-12-16

### Changed

- Generate the API and run live browser and demo tests against REST 0.4.0.
- Refresh Vite, Playwright, ESLint, jsdom, icons, types and the setup-node
  action. Keep TypeScript 5.9.3 for openapi-typescript's TypeScript 5 peer.
- Build with Node 24.24.0, serve with nginx 1.30.9 and use Python 3.15 for demo fixtures.

### Security

- Update the npm lockfile to resolve the cross-spawn and minimatch advisories.

## [0.2.1] - 2026-11-25

### Changed

- Exclude the downloaded REST checkout from frontend lint after running live tests.

- Generate the API and verify demos against the REST 0.3.0 release commit
  with Core and Bundle 0.4.0.

### Security

- Update the runtime image to nginx 1.30.8, which fixes CVE-2026-132779 for configurations using TLS early data.

## [0.2.0] - 2026-10-03

### Changed

- Refresh compatible frontend dependencies and Action pins, including Vite 8.3.2,
  Vitest 5.0.3, ESLint 10.12.0, and current icon, DOM, and TypeScript lint tooling.
  Keep TypeScript 5.9 for the API generator's declared peer dependency.

- Pin API generation, live/demo verification, and Docker demos to the REST
  revision using Core/Bundle 0.3.0 and Utoipa 6. Regenerate TypeScript declarations
  from that exact OpenAPI document. Authorization JSON and strict response
  validation are unchanged; archive users must rebuild and re-sign with Bundle
  CLI 0.3.0. See [MIGRATION.md](MIGRATION.md) for archive migration guidance.

- Update React to 19.3, Vite to 8.3, Vitest to 5, jsdom to 30, Playwright to
  1.63, and the remaining supported runtime and development dependencies.
- Refresh all transitive dependencies and pinned GitHub Actions. TypeScript
  remains on 5.9 because the current OpenAPI generator requires TypeScript 5.

### Breaking changes

- Require Node.js 22.22.2+, 24.15.0+, or 26+ for development; Node.js 23 and 25
  are unsupported by the updated test tooling. Use a supported Node.js release
  before running `npm ci`.

## [0.1.0] - 2026-09-06

### Breaking changes

- Adopt REST 0.1.0 and declared `(resource_type, attribute)` label ownership.
  Update guided fields, demos, generated API, and reproducible release source builds.
- Require current status and policy versions. Reject old label syntax, duplicate
  targets, malformed batch responses, and numeric metadata that would lose
  precision in JavaScript. Remove unlimited-limit and omitted-generation display.
- Remove the retired single-server storage migration and historical binary
  selector. See [MIGRATION.md](MIGRATION.md) for configuration and format 2 bundles.
