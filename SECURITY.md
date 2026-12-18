# Security Policy

## Supported versions

Security fixes are issued for the latest minor release of each published package.

| Version | Supported |
| ------- | --------- |
| `0.3.x` | Yes       |
| `< 0.3` | No        |

## Reporting a vulnerability

Please do **not** open a public issue for security reports.

Use GitHub private vulnerability reporting:

<https://github.com/smfengLabs/opencaptcha/security/advisories/new>

Include, when possible:

- affected package and version
- a minimal reproduction or proof of concept
- impact and any known preconditions
- suggested fix, if you have one

We aim to acknowledge reports within 72 hours and to ship a fix or mitigation for confirmed issues as soon as practical. Please allow time for a coordinated disclosure before publishing details.

## Scope

In scope:

- `@opencaptcha/core`, `@opencaptcha/elements`, `@opencaptcha/react`, `@opencaptcha/vue`, `@opencaptcha/mock`, `@opencaptcha/assets`
- the showcase/documentation site and its deployment configuration
- reference examples under `examples/`

Out of scope:

- self-hosted backends built by downstream users. OpenCaptcha's client is not a security boundary; the server must issue, store, verify and consume challenges and verification tokens atomically.
- findings that require a compromised browser, extension, or network already fully controlled by the attacker, unless the library makes the impact materially worse.

## Security model reminder

The browser component is only the interaction layer. Production deployments must enforce:

- TLS and a strict Content-Security-Policy
- server-side answer generation and validation
- short-lived, single-use `challengeId` and `verification` values
- binding challenges to `clientId` plus challenge type/answer
- atomic consumption and rate limiting
- logs that never contain answers or full tokens
