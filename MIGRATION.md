# Migration guide

## Unreleased server URL validation

Use a root-relative path such as `/treetop-api` or an absolute HTTP(S) URL.
Remove credentials, queries and fragments. Use the dedicated access token
field or a server-side proxy credential. Rotate any credentials previously
pasted into a URL. Invalid stored profiles are ignored and removed when
browser profiles are next saved. Recreate them with safe URLs. The
Vite build and container reject configuration containing credential-bearing
URLs or extra profile fields. Use only `name`, `url` and optional `id` per
server and `servers` with optional `defaultServer` in a configuration object.
Proxy tokens must be single-line Bearer values with trailing padding only.
Correct the deployment variables and rebuild or restart.

## Unreleased policy lookups

Use a nonempty user ID other than `.` or `..` for both JSON and raw Cedar
lookups. Browsers can interpret these values as path navigation. Embedded
slashes, question marks and fragments remain encoded as part of the ID.

## Authenticated API requests

Point each profile at the final API endpoint. Bearer requests no longer
follow redirects. Use HTTPS outside loopback. Ensure proxies preserve
nonblank version hashes, load timestamps and permit identifiers.

## Frontend 0.2.2 with REST 0.4.0

Rebuild the workbench with `npm ci` and `npm run build` or use the published
image. Demos and API generation pin the REST 0.4.0 source. Rebuild and re-sign
policy archives with Bundle CLI 0.5.0 before upgrading the server. No browser
profile or HTTP request changes are needed.

## Frontend 0.2.1 with REST 0.3.0

Rebuild the workbench using the REST 0.3.0 OpenAPI description. API generation,
live tests, and demo environments pin the signed server release commit.
Rebuild and re-sign policy archives with Bundle CLI 0.4.0 before upgrading REST.

## Frontend 0.2.0 with REST 0.2.0

Use Node.js 22.22.2+, 24.15.0+, or 26+ before running `npm ci`; Node.js 23
and 25 are unsupported by the updated tooling. API generation, live tests, and
demos use the immutable REST 0.2.0 release commit with Core and Bundle 0.3.0.
Browser profiles and the strict authorization JSON contract are unchanged.

Rebuild and re-sign policy archives with Bundle CLI 0.3.0 (or Bundle Action v3)
before upgrading the server. Existing archives from older generator versions
are rejected even when their source manifests use format 2.

## Breaking frontend 0.1.0 migration

Upgrade the workbench and REST to the coordinated 0.1.0 contract. Early releases
prioritize correctness over compatibility. The generated API comes from the
immutable REST revision in `scripts/lib/treetop-contract.mjs`.

### Declared targets

Label rules now declare one exact resource type and attribute:

```json
{
  "target": {"resource_type": "DNS::Host", "attribute": "nameLabels"},
  "field": "name",
  "patterns": [{"name": "prod", "regex": "^prod"}]
}
```

Guided forms exclude attributes owned on the exact selected Cedar type. Equal
attribute names on other types are independent. Old `kind`/`output` rules and
duplicate ownership are rejected before metadata enters the workspace. Core and
Bundle own Cedar validation and label application; the UI reads their declared
scope for presentation. Constrain resource types before trusting derived labels.

Migrate bundle/module manifests to format 2, rebuild archives, and re-sign.
All included demos use the new syntax and verify their advertised decisions
against the same released server revision.

### Current metadata and responses

The UI requires complete status capabilities and policy versions with `hash`,
`loaded_at`, nullable `label_set`, and `generation`. Missing batch limits no longer
appear as unlimited. Zero is an explicit limit. Schema revisions are distinct
hash/timestamp objects. Server version strings report package versions.

Authorization responses must match submitted counts, positions, and IDs; include
consistent versions and decisions; and provide the correct permit ID or array.
Malformed responses show an error. JavaScript cannot represent every u64 exactly:
integer metadata outside its safe range is rejected instead of silently rounding.

The retired `treetop.baseUrl` storage key is ignored. Configure current server
profiles again if you previously used only that key. Current stored profiles are
unchanged.

### Reproducible builds

Demo and live-test scripts build the exact source revision with `cargo --locked`;
old release-download selection is removed. `TREETOP_SERVER_BIN` accepts an explicit
local executable. The Docker demo builds the same revision. Source builds require
Git and Rust. The pinned REST revision uses published Core and Bundle 0.3.0
crates with registry checksums in both lockfiles.

### Dependency refresh

Use Node.js 22.22.2+, 24.15.0+, or 26+ before running `npm ci`. The updated
Vitest and jsdom releases do not support odd-numbered Node.js 23 or 25.

### Core 0.3.0 contract refresh

API generation, live tests, demos, and the Docker demo now share the immutable
REST revision using Core/Bundle 0.3.0 and Utoipa 6. Generated types reflect the
new OpenAPI descriptions and nullable-reference ordering; authorization JSON,
profile storage, and response validation retain the existing strict contract.
Rebuild and re-sign archives with Bundle CLI 0.3.0 before deploying that server.
