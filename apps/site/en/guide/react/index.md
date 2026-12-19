---
description: Use @opencaptcha/react with React 18/19 — typed props, events, refs and SSR notes.
---

<script setup>
import ReactDemo from '../../../components/ReactDemo.vue'
</script>

# React

`@opencaptcha/react` provides typed components, events and refs for React 18/19, with seven challenge types, theming and localization.

## Live demo

The component below is real React, rendered by `@opencaptcha/react`. Switch types, drag, click, or try the smart trigger.

<ReactDemo lang="en" />

## Install

```bash
pnpm add @opencaptcha/react
```

Works with React 18 and 19. `react` is a peer dependency provided by your app.

## Smart trigger

```tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaSuccessPayload } from '@opencaptcha/react'

export function LoginCaptcha() {
  function onSuccess(payload: CaptchaSuccessPayload) {
    // Send it to your login / register endpoint
    console.log(payload.verification)
  }

  return <OpenCaptchaTrigger onSuccess={onSuccess} />
}
```

The same-origin HTTP provider and assessor are the defaults. Override them when needed:

```tsx
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/react'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })

<OpenCaptchaTrigger provider={provider} assessor={assessor} onSuccess={onSuccess} />
```

Use the classic checkbox widget style with `variant="checkbox"`:

```tsx
<OpenCaptchaTrigger variant="checkbox" onSuccess={onSuccess} />
```

## Inline, popup and invisible

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type OpenCaptchaHandle } from '@opencaptcha/react'

export function InlineCaptcha() {
  return (
    <OpenCaptcha
      type="slide"
      mode="inline"
      width={360}
      height={300}
      barHeight={48}
      locale="en-US"
      onSuccess={(payload) => console.log(payload.verification)}
    />
  )
}

export function PopupCaptcha() {
  const captcha = useRef<OpenCaptchaHandle>(null)

  return (
    <>
      <button type="button" onClick={() => captcha.current?.show()}>
        Verify
      </button>
      <OpenCaptcha ref={captcha} type="smart" mode="popup" />
    </>
  )
}
```

The ref exposes `show()`, `execute()`, `close()`, `refresh()`, `reset()` and `element()`.

Invisible mode renders no UI; call `execute()` before submitting. Low-risk visitors get a token directly, while risky visitors see a popup challenge automatically:

```tsx
async function submit() {
  const { verification } = await captcha.current!.execute()
  // Send verification to your login / register endpoint
}

;<OpenCaptcha ref={captcha} mode="invisible" />
```

## Props

`OpenCaptcha` and `OpenCaptchaTrigger` share:

| Prop                  | Type              | Default                  | Notes                    |
| --------------------- | ----------------- | ------------------------ | ------------------------ |
| `width`               | `number`          | `360`                    | Width in CSS pixels      |
| `height`              | `number`          | `300`                    | Board height             |
| `barHeight`           | `number`          | `48`                     | Slider / hint bar height |
| `square`              | `boolean`         | `false`                  | Keep the board square    |
| `title`               | `string`          | `''`                     | Override the title       |
| `locale`              | `string`          | global default           | Per-instance locale      |
| `theme`               | `'dark'`          | follows `.dark` ancestor | Force dark mode          |
| `provider`            | `CaptchaProvider` | HTTP provider            | Custom transport         |
| `assessor`            | `CaptchaAssessor` | HTTP assessor            | Custom smart assessment  |
| `i18n`                | `CaptchaI18n`     | `undefined`              | Explicit i18n instance   |
| `className` / `style` | —                 | —                        | Applied to the container |

`OpenCaptcha` adds:

| Prop        | Type                                                                                     | Default    | Notes                           |
| ----------- | ---------------------------------------------------------------------------------------- | ---------- | ------------------------------- |
| `type`      | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`  | Challenge type                  |
| `mode`      | `'inline' \| 'popup' \| 'invisible'`                                                     | `'inline'` | Inline card, popup or invisible |
| `onSuccess` | `(payload) => void`                                                                      | —          | `{ verification, trackPoints }` |
| `onError`   | `(payload) => void`                                                                      | —          | `{ message }`                   |
| `onReady`   | `() => void`                                                                             | —          | Challenge is ready              |
| `onClose`   | `() => void`                                                                             | —          | Popup closed                    |

`OpenCaptchaTrigger` also supports `variant` (`'button' | 'checkbox'`), `onSuccess` and `onError`.

## SSR and Next.js

The components work in the Next.js App Router and server-rendered projects:

- Component files are marked `'use client'`, so they work as client components.
- If you wrap them in a server component, render `<OpenCaptcha>` from a client module.

## Theming

Same `--oc-*` variables as Vue and Elements:

```css
.oc-captcha-theme {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

```tsx
<OpenCaptcha className="oc-captcha-theme" type="words" />
```

Use `theme="dark"` or a `.dark` ancestor for dark mode.

## Notes

- The backend still validates answers. The component is not a security boundary.
- React 18+ is required; this project verifies React 19.
