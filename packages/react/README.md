# @opencaptcha/react

React 18/19 bindings for [OpenCaptcha](https://github.com/smfengLabs/opencaptcha). A smart trigger and all seven challenge types, rendered with the shared Web Components runtime and typed for React.

```bash
pnpm add @opencaptcha/react
```

`react` is a peer dependency supplied by your app.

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

Defaults to same-origin `/captcha/*`. Pass `provider` and `assessor` for a custom endpoint:

```tsx
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/react'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })

<OpenCaptchaTrigger provider={provider} assessor={assessor} onSuccess={onSuccess} />
```

## Popup and inline

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type OpenCaptchaHandle } from '@opencaptcha/react'

const captcha = useRef<OpenCaptchaHandle>(null)

<button type="button" onClick={() => captcha.current?.show()}>
  Verify
</button>
<OpenCaptcha ref={captcha} mode="popup" type="slide" onSuccess={onSuccess} />
```

```tsx
<OpenCaptcha mode="inline" type="words" onSuccess={onSuccess} />
```

## Props

| Prop                                            | Type                                                                                     | Default                  | Description                                      |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------ |
| `type`                                          | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`                | Challenge type; `smart` lets the assessor decide |
| `mode`                                          | `'inline' \| 'popup'`                                                                    | `'inline'`               | Inline card or viewport popup                    |
| `width`                                         | `number`                                                                                 | `360`                    | Board width in CSS pixels                        |
| `height`                                        | `number`                                                                                 | `300`                    | Board height, ignored with `square`              |
| `barHeight`                                     | `number`                                                                                 | `48`                     | Slider / hint bar height                         |
| `square`                                        | `boolean`                                                                                | `false`                  | Keep the board square                            |
| `title`                                         | `string`                                                                                 | `''`                     | Override the dialog title                        |
| `locale`                                        | `string`                                                                                 | shared default           | Per-instance locale                              |
| `theme`                                         | `'dark'`                                                                                 | follows `.dark` ancestor | Force dark theme                                 |
| `provider`                                      | `CaptchaProvider`                                                                        | same-origin HTTP         | Custom challenge transport                       |
| `assessor`                                      | `CaptchaAssessor`                                                                        | same-origin HTTP         | Custom smart assessor                            |
| `i18n`                                          | `CaptchaI18n`                                                                            | `undefined`              | Explicit i18n instance                           |
| `className` / `style`                           | React style props                                                                        | —                        | Host element styling                             |
| `onSuccess` / `onError` / `onReady` / `onClose` | callbacks                                                                                | —                        | Lifecycle callbacks                              |

`ref` exposes `show()`, `close()`, `refresh()` and `element()`.

## Notes

- Client-only: the Web Components runtime is imported in `useEffect`, so importing in a Server Component is safe.
- The captcha is a visual challenge and not a security boundary. Validate and consume `verification` on your server exactly once.
- The shared stylesheet is injected by `@opencaptcha/elements`; strict CSP setups should allow it or use `@opencaptcha/vue` / plain `@opencaptcha/elements` with their documented CSP setup.
- Dev-only demo helpers live in `@opencaptcha/mock`; never ship them in production.

MIT
