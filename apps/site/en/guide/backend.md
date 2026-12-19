---
description: 'OpenCaptcha backend protocol: assess, challenge, answer and verify.'
---

# Backend protocol

The default provider sends JSON to the same origin. Every endpoint is `POST`.

## Envelope

Success:

```json
{ "ok": true, "data": { "verification": "v_..." } }
```

Failure:

```json
{ "ok": false, "error": { "code": "captcha.invalid", "message": "..." } }
```

## Endpoints

| Endpoint             | Purpose                                                   |
| -------------------- | --------------------------------------------------------- |
| `/captcha/assess`    | Smart assessment; pass or issue a challenge               |
| `/captcha/challenge` | Issue an image, click or PoW challenge                    |
| `/captcha/answer`    | Submit an answer and track; issue a one-time verification |
| `/captcha/verify`    | Consume the verification in your business endpoint        |

## Challenge types

| Type       | Interaction                               | Answer         |
| ---------- | ----------------------------------------- | -------------- |
| `slide`    | Drag the piece into the gap               | `{ x, y }`     |
| `words`    | Click target characters in order          | `{ points }`   |
| `icon`     | Click target icons in order               | `{ points }`   |
| `sentence` | Click the characters of a phrase in order | `{ points }`   |
| `rotate`   | Rotate the image upright                  | `{ angle }`    |
| `concat`   | Align the image seam                      | `{ offset }`   |
| `pow`      | Invisible proof of work                   | `{ solution }` |

## assess

```json
{ "clientId": "c4f7...", "ts": 1730000000000 }
```

Pass:

```json
{ "ok": true, "data": { "action": "pass", "verification": "v_9f2c..." } }
```

Challenge:

```json
{ "ok": true, "data": { "action": "challenge", "type": "slide" } }
```

The `verification` must be a one-time random value bound to `clientId`. A TTL of 180 seconds is recommended.

On retry or refresh, the client sends `previousType` (the last challenge type). Backends can use it to return a different type; when the backend returns only `{ "action": "challenge" }`, the client prefers a random type different from `previousType`.

## challenge

```json
{ "type": "slide", "clientId": "c4f7...", "ts": 1730000000000 }
```

`slide` response:

```json
{
  "ok": true,
  "data": {
    "type": "slide",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "pieceImage": "iVBORw0KGgo...",
    "pieceY": 96,
    "expiresIn": 120
  }
}
```

Keep the correct answer for every challenge type on the server; never return it. For `pow`, return `salt` and `difficulty` and keep the TTL server-side.

## answer

`slide`:

```json
{
  "type": "slide",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "x": 312, "y": 96 },
  "track": [
    { "x": 0, "y": 23, "t": 0 },
    { "x": 8, "y": 24, "t": 32 }
  ],
  "ts": 1730000000000
}
```

`rotate`, `concat` and `pow` submit `{ angle }`, `{ offset }` and `{ solution }` respectively.

Success:

```json
{ "ok": true, "data": { "verification": "v_a81f..." } }
```

Verify that the challenge exists, is unexpired and unused, matches `clientId`, is within tolerance and has a human-looking track. Then mark it used atomically and issue the verification.

## verify

```json
{ "verification": "v_a81f..." }
```

Consume it once in your login / register flow before checking credentials.

## Error codes

| Code                      | Meaning                                       |
| ------------------------- | --------------------------------------------- |
| `captcha.expired`         | Challenge or verification expired             |
| `captcha.invalid`         | Bad payload, wrong answer or suspicious track |
| `captcha.client_mismatch` | `clientId` mismatch                           |
| `captcha.rate_limited`    | Rate limited                                  |
| `captcha.misconfigured`   | Backend does not support this challenge type  |
| `captcha.unavailable`     | Backend error                                 |
| `captcha.not_found`       | Unknown endpoint                              |

See `examples/php` in the repository for a runnable reference implementation.
