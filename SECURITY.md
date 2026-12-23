# Security Policy

## Supported versions

Sizium is actively maintained on the `main` branch. Security fixes are released for the latest published version of each package.

| Version | Supported |
| ------- | --------- |
| 2.x     | ✅        |
| < 2.0   | ❌        |

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Report vulnerabilities privately using [GitHub Security Advisories](https://github.com/pigeonposse/sizium/security/advisories/new) or email **dev@pigeonposse.com**.

When reporting, please include:

- A description of the vulnerability and its impact.
- Steps to reproduce or a proof of concept.
- Affected package(s) and version(s).
- Any suggested fix or mitigation.

We aim to acknowledge reports within 48 hours and will keep you updated on the fix and disclosure timeline.

## Security practices in this repository

- All dependencies are audited in CI with `pnpm audit --audit-level=high` (fails on high/critical advisories).
- Dependency installs use the committed `pnpm-lock.yaml` and `pnpm install --frozen-lockfile` in CI.
- `pnpm` supply-chain protections are enabled in `pnpm-workspace.yaml`:
  - `minimumReleaseAge` (24 hours) to reduce the risk of freshly published compromised releases.
  - `trustPolicy: no-downgrade` to flag trust downgrades.
  - `strictDepBuilds` and `onlyBuiltDependencies` to limit lifecycle scripts to an explicit allowlist (`esbuild` and `workerd`; `sharp` uses its prebuilt binaries without install scripts).
  - `blockExoticSubdeps` to block non-registry transitive dependencies.
- The REST API accepts only npm package names (with an optional version range) and never accepts local paths or arbitrary URLs, limiting SSRF and file access risk.
- Remote package metadata requests have timeouts and package names are URL-encoded.
- The web app sets a Content Security Policy and security headers (`_headers` + Vite dev/preview headers).
- Dependabot is configured for npm dependencies and GitHub Actions.

## Scope

The following are generally **out of scope**:

- Vulnerabilities in packages that are not part of this repository.
- Reports requiring physical or local device access.
- Denial of service caused by intentionally huge inputs against the public demo.

Thank you for helping keep Sizium and its users safe!
