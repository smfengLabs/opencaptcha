# OpenCaptcha

React-first, self-hosted behavioral captcha with Vue 3 and plain HTML support. Smart assessment lets normal visitors pass automatically and only challenges suspicious traffic, with slide, word/icon click, sentence, rotate, align and proof-of-work modes.

[简体中文](./README.md) · [Documentation](https://opencaptcha.dev/docs/) · [Live demo](https://opencaptcha.dev/demo/) · [Gallery](https://opencaptcha.dev/gallery/)

> Status: `0.3.x`. React 18/19 is the primary adapter; Vue 3 and plain HTML are fully supported. APIs may change before `1.0.0`.

## Install

```bash
pnpm add @opencaptcha/react
```

```tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaSuccessPayload } from '@opencaptcha/react'

export function LoginCaptcha() {
  function onSuccess(payload: CaptchaSuccessPayload) {
    // Send payload.verification to your login / register endpoint.
    console.log(payload.verification)
  }

  return <OpenCaptchaTrigger onSuccess={onSuccess} />
}
```

Vue 3 and plain HTML:

```bash
pnpm add @opencaptcha/vue
# or use @opencaptcha/elements via <script> tags
```

## Packages

| Package                 | Purpose                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| `@opencaptcha/react`    | React 18/19 bindings: typed props, events, refs (primary)            |
| `@opencaptcha/vue`      | Vue 3 components and styles                                          |
| `@opencaptcha/elements` | Web Components runtime, usable from plain HTML                       |
| `@opencaptcha/core`     | Protocol types, headless session, i18n, HTTP provider                |
| `@opencaptcha/mock`     | Development-only mock provider / assessor (never ship in production) |
| `@opencaptcha/assets`   | Optional 40 backgrounds + 40 icons + manifest                        |

## Security model

The browser component is an interaction layer, not a security boundary. Your server must:

- generate and validate challenges server-side
- keep answers out of challenge responses and logs
- issue short-lived, single-use `challengeId` and `verification` values
- bind challenges to `clientId`, type and answer
- consume verification atomically and rate-limit endpoints
- serve over TLS with a strict Content-Security-Policy and CORS allowlist

See [SECURITY.md](./SECURITY.md) for private vulnerability reporting and `apps/site/guide/security.md` for the detailed model.

## Development

Requires Node.js 20+ and pnpm 11.

```bash
pnpm install
pnpm build:packages
pnpm test
pnpm typecheck
pnpm build:site
```

Contributions are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

## License

MIT for code. Third-party assets and fonts carry their own terms; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). Background photos in `@opencaptcha/assets` are under the Unsplash License and are not MIT.
