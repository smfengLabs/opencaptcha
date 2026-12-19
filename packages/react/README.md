# @opencaptcha/react

React 18/19 components for [OpenCaptcha](https://github.com/smfengLabs/opencaptcha). Includes a smart trigger and all seven challenge types with typed props, events and refs.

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

## Integration modes

```tsx
// Smart button + popup (default)
<OpenCaptchaTrigger onSuccess={onSuccess} />

// Classic checkbox widget
<OpenCaptchaTrigger variant="checkbox" onSuccess={onSuccess} />

// Inline challenge
<OpenCaptcha mode="inline" type="smart" onSuccess={onSuccess} />
```

Controlled popup:

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type OpenCaptchaHandle } from '@opencaptcha/react'

const captcha = useRef<OpenCaptchaHandle>(null)

<button type="button" onClick={() => captcha.current?.show()}>
  Verify
</button>
<OpenCaptcha ref={captcha} mode="popup" type="slide" onSuccess={onSuccess} />
```

Invisible / programmatic mode:

```tsx
const captcha = useRef<OpenCaptchaHandle>(null)

async function submit() {
  const { verification } = await captcha.current!.execute()
  // Send verification to your login / register endpoint
}

;<OpenCaptcha ref={captcha} mode="invisible" />
```

## Props

| Prop                                            | Type                                                                                     | Default                  | Description                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------ | ----------------------------------------------- |
| `type`                                          | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`                | Challenge type; `smart` lets the backend decide |
| `mode`                                          | `'inline' \| 'popup' \| 'invisible'`                                                     | `'inline'`               | Inline card, controlled popup or invisible mode |
| `width`                                         | `number`                                                                                 | `360`                    | Board width in CSS pixels                       |
| `height`                                        | `number`                                                                                 | `300`                    | Board height, ignored with `square`             |
| `barHeight`                                     | `number`                                                                                 | `48`                     | Slider / hint bar height                        |
| `square`                                        | `boolean`                                                                                | `false`                  | Keep the board square                           |
| `title`                                         | `string`                                                                                 | `''`                     | Override the dialog title                       |
| `locale`                                        | `string`                                                                                 | shared default           | Per-instance locale                             |
| `theme`                                         | `'dark'`                                                                                 | follows `.dark` ancestor | Force dark theme                                |
| `provider`                                      | `CaptchaProvider`                                                                        | same-origin HTTP         | Custom challenge transport                      |
| `assessor`                                      | `CaptchaAssessor`                                                                        | same-origin HTTP         | Custom smart assessment                         |
| `i18n`                                          | `CaptchaI18n`                                                                            | `undefined`              | Explicit i18n instance                          |
| `className` / `style`                           | React style props                                                                        | —                        | Host element styling                            |
| `onSuccess` / `onError` / `onReady` / `onClose` | callbacks                                                                                | —                        | Lifecycle callbacks                             |

`ref` exposes `show()`, `execute()`, `close()`, `refresh()`, `reset()` and `element()`. `OpenCaptchaTrigger` accepts `variant: 'button' | 'checkbox'`.

## Notes

- Works in Next.js App Router and server-rendered projects; render it from a client component.
- The captcha is a visual challenge and not a security boundary. Validate and consume `verification` on your server exactly once.
- Full documentation, theming and security notes: [React guide](https://oc.fastllm.cc/guide/react).

MIT
