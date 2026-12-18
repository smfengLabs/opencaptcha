---
description: Use @opencaptcha/react with React 18/19 — typed props, events, refs and SSR notes.
---

<script setup>
import ReactDemo from '../../../components/ReactDemo.vue'
</script>

# React

`@opencaptcha/react` is the React binding. It reuses the native Web Components from `@opencaptcha/elements`, so the seven challenge types, theming, i18n and protocol exist once. React only owns props, events and refs.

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

## Inline and popup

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

The ref exposes `show()`, `close()`, `refresh()` and `element()`.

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
| `mode`      | `'inline' \| 'popup'`                                                                    | `'inline'` | Inline card or viewport popup   |
| `onSuccess` | `(payload) => void`                                                                      | —          | `{ verification, trackPoints }` |
| `onError`   | `(payload) => void`                                                                      | —          | `{ message }`                   |
| `onReady`   | `() => void`                                                                             | —          | Challenge is ready              |
| `onClose`   | `() => void`                                                                             | —          | Popup closed                    |

`OpenCaptchaTrigger` adds `onSuccess` and `onError`.

## Not another renderer

On mount the React component dynamically loads `@opencaptcha/elements`, configures attributes and object properties, and only then inserts the element into the DOM. That prevents the custom element from fetching a challenge with default props. A stable listener bridges DOM events to the latest React callback.

## SSR and Next.js

The package never touches `HTMLElement` at import time, so it is safe to import. The real custom elements load on the client only.

- Component files are marked `'use client'`, so they work in the Next.js App Router.
- If you wrap them in a server component, render `<OpenCaptcha>` from a client module.
- Do not import `@opencaptcha/elements` from an SSR server entry; it needs browser globals.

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
