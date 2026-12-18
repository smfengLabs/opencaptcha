---
description: 'OpenCaptcha security model: TTL, one-time tokens, rate limits and tracks.'
---

# Security model

A browser captcha raises the cost of abuse; it is not a security boundary. Scripts can recognize images or replay requests. What matters is how the server issues, stores and consumes tickets.

## Server guarantees

- `challengeId` and `verification` are short-lived and single-use.
- A challenge is bound to `clientId`, type and answer.
- `verification` is consumed once by your login / register endpoint.
- Rate-limit `/captcha/assess`, `/captcha/challenge` and `/captcha/answer` by IP and account.
- Validate the drag track and reject teleports or constant-speed motion.
- Never put the answer in `/captcha/challenge` responses or logs.

## Production checklist

- Store challenges and verifications in shared storage (Redis / KV / database), not process memory.
- Make read → check → delete atomic to prevent concurrent reuse.
- Use a 120-second challenge TTL and a 180-second verification TTL.
- Rate-limit challenge, answer, assessment and business verification separately.
- Keep answers and full `challengeId` values out of logs and monitoring labels.

## Smart assessment and PoW

`assess` can score environment, access frequency, behaviour history and IP / account signals. Low risk can receive a `verification` directly; high risk gets a challenge.

`pow` adds another cost layer: the server issues a `salt` and difficulty, and the client finds a SHA-256 nonce with leading zeroes. It does not replace business risk controls, but it raises the cost of bulk scripting without image assets.

## Edge deployment

Cloudflare Workers have no DOM or Canvas. Recommended split:

- Pre-generate image challenges at build time and serve them from R2 / KV; the Worker only selects and verifies.
- Make PoW stateless with an HMAC-signed `salt + difficulty + expiry`.
- Use KV or Durable Objects for TTL and atomic consumption.
- Rate-limit public demo endpoints separately from production namespaces.

## Transport, CSP and CORS

- Serve both the page and `/captcha/*` over HTTPS. PoW uses `crypto.subtle`, which browsers only expose in secure contexts.
- Set a strict Content-Security-Policy. The client displays images as `data:` URLs, so `img-src` must allow `data:`. `@opencaptcha/vue` ships a stylesheet; `@opencaptcha/elements` injects styles into a shadow root and may require `style-src` permission.
- Do not use `Access-Control-Allow-Origin: *` on production endpoints that accept credentials. Allowlist your exact origins and set `Vary: Origin`.
- `createHttpProvider` sends JSON with `credentials: "same-origin"` by default. Configure `credentials` explicitly when the API lives on another origin.
- If cookies authenticate your business endpoints, protect the final verification call against CSRF (SameSite cookies or a CSRF token). Treat `verification` as a bearer token: never log it, never reuse it, and consume it only server-side.
- Limit request body size and reject the wrong `Content-Type`. Keep `/captcha/verify` server-to-server only, with authentication or network isolation.

## Privacy and browser support

- `clientId` is stored in `sessionStorage` and is a correlation hint, not an authentication factor. Do not treat it as a security boundary.
- Decide whether you store IP addresses or behavioural signals, set retention limits, and document them in your privacy policy.
- Modern evergreen browsers are recommended. `pow` requires Web Crypto and a secure context; older browsers fall back to other challenge types when unsupported.
- Validate `challengeId`, `verification`, image MIME types and payload sizes again on the server. Do not trust values returned by the client.
