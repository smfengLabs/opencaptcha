---
description: 'OpenCaptcha security guidance: server validation, one-time tickets, rate limits and deployment checks.'
---

# Security guidance

A browser captcha raises the cost of abuse; it does not replace server-side authentication and risk controls. What matters is how the server issues, stores and consumes verification tickets.

## Server guarantees

- `challengeId` and `verification` are short-lived and single-use.
- Each challenge is bound to `clientId`, challenge type and answer.
- `verification` is consumed once by your login / register endpoint.
- Rate-limit assessment, challenge, answer and business verification separately.
- Validate drag tracks and reject teleports or constant-speed motion.
- Never put answers in challenge responses, error messages or logs.

## Production checklist

- Store challenges and verification tickets in shared storage (Redis / KV / database), not process memory.
- Make read → check → delete atomic to prevent concurrent reuse.
- Protect business endpoints against CSRF and treat `verification` as a one-time credential.
- Keep answers and full ticket values out of logs and monitoring labels.
- Validate request parameters, sizes and response shapes again on the server; do not trust client input.

## Smart assessment and automatic checks

`assess` can use environment, access frequency and behaviour signals to pass a visitor directly or issue a challenge. `pow` suits scenarios without image assets, but it does not replace business risk controls.

## Transport and browser security

- Serve both pages and `/captcha/*` endpoints over HTTPS.
- Set a strict Content-Security-Policy and allow image and style sources for your actual rendering setup.
- Do not use a permissive `Access-Control-Allow-Origin: *` on production endpoints; allowlist exact origins and set `Vary: Origin`.
- Configure `credentials` explicitly for cross-origin calls; protect cookie-authenticated endpoints against CSRF.
- Limit request body size and validate `Content-Type`. Keep `/captcha/verify` server-to-server only, with authentication or network isolation.
- Fall back to another available challenge when a browser lacks support for a specific type or secure context.

## Privacy

- `clientId` is a session correlation hint, not an identity credential or security boundary.
- Decide whether you store IP addresses or behavioural signals, set retention limits, and document them in your privacy policy.
