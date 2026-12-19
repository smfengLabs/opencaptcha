# OpenCaptcha

[简体中文](./README.md) | [English](./README.en.md)

React-first, self-hosted behavioral captcha with Vue 3 and plain HTML support. Normal visitors pass automatically; suspicious traffic receives a slide, click or image challenge.

[Documentation](https://oc.fastllm.cc/en/docs/) · [Live demo](https://oc.fastllm.cc/en/demo/) · [Gallery](https://oc.fastllm.cc/en/gallery/) · [GitHub](https://github.com/smfengLabs/opencaptcha) · [Gitee](https://gitee.com/smfengLabs/opencaptcha)

> Status: `0.3.x`. React 18/19 is the primary adapter; Vue 3 and plain HTML are fully supported. APIs may change before `1.0.0`.

## Features

- **Smart assessment**: your backend decides whether to pass a visitor directly or issue a challenge.
- **Seven verification styles**: slide, word click, icon click, sentence order, rotate, align and automatic proof of work.
- **Framework support**: React 18/19 out of the box, with Vue 3 and plain HTML integrations.
- **Multiple integration modes**: smart button, classic checkbox, inline card, controlled popup and invisible `execute()` flow.
- **Fully self-hosted**: no third-party captcha service. Challenges, answers and verification tickets stay in your backend.
- **Themeable and localized**: light/dark mode, brand colors and built-in locales.
- **Lightweight**: about 19.6 kB gzip for React, 16.1 kB for Vue 3 and 18.4 kB for plain HTML, excluding framework runtimes.
- **MIT licensed**: open-source code with separate asset licensing notes.

## Quick start

### React (recommended)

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

For an inline card or popup, use `<OpenCaptcha>`:

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type OpenCaptchaHandle } from '@opencaptcha/react'

export function InlineCaptcha() {
  const captcha = useRef<OpenCaptchaHandle>(null)

  return (
    <>
      <button type="button" onClick={() => captcha.current?.show()}>
        Verify
      </button>
      <OpenCaptcha ref={captcha} mode="popup" type="slide" />
    </>
  )
}
```

See the [React guide](https://oc.fastllm.cc/en/guide/react) for props, events and SSR notes.

### Vue 3

```bash
pnpm add @opencaptcha/vue
```

```vue
<script setup lang="ts">
import '@opencaptcha/vue/style.css'
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

function onSuccess(payload: CaptchaSuccessPayload) {
  console.log(payload.verification)
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

See the [Vue 3 guide](https://oc.fastllm.cc/en/guide/vue).

### Plain HTML / JavaScript

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"></script>

<oc-captcha type="slide" width="360" height="300" locale="en-US"></oc-captcha>
<oc-captcha-trigger></oc-captcha-trigger>
```

You can also install `@opencaptcha/elements` from npm, or use the official mirror `https://oc.fastllm.cc/cdn/opencaptcha-elements.min.js`. See the [plain HTML guide](https://oc.fastllm.cc/en/guide/html).

## Backend integration

The frontend component handles interaction. Your backend generates challenges, validates answers and issues verification tickets. By default it calls same-origin `/captcha/*` endpoints:

| Endpoint             | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| `/captcha/assess`    | Smart assessment: pass directly or issue a challenge |
| `/captcha/challenge` | Return a challenge payload                           |
| `/captcha/answer`    | Validate an answer and issue a one-time ticket       |
| `/captcha/verify`    | Consume the ticket from your business endpoint       |

See the [backend protocol](https://oc.fastllm.cc/en/guide/backend) and `examples/php` for a reference implementation.

For production:

- Keep answers server-side; never return them in challenge responses or write them to logs.
- Make challenges and verification tickets short-lived and single-use, and consume them atomically.
- Rate-limit assessment, challenge, answer and business verification separately.
- Validate drag tracks and reject obviously non-human interaction patterns.

## Theming and localization

Customize colors, radius and dark mode with CSS variables:

```css
.oc-captcha-theme {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

Built-in locales include `zh-CN`, `zh-TW` and `en-US`; custom locales are supported. See [theming](https://oc.fastllm.cc/en/guide/vue/theming) and [i18n](https://oc.fastllm.cc/en/guide/vue/i18n).

## Assets package

Background photos and icons ship separately:

```bash
pnpm add @opencaptcha/assets
```

```ts
import { randomBackground, randomIcons } from '@opencaptcha/assets'

const background = randomBackground()
const icons = randomIcons(4)
```

`@opencaptcha/assets/manifest.json` is available for backends, and the [gallery](https://oc.fastllm.cc/en/gallery/) shows every asset.

## Packages

| Package                 | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| `@opencaptcha/react`    | React 18/19 components (primary)                   |
| `@opencaptcha/vue`      | Vue 3 components and styles                        |
| `@opencaptcha/elements` | Web Components runtime, usable from plain HTML     |
| `@opencaptcha/assets`   | Optional backgrounds, icons and manifest           |
| `@opencaptcha/core`     | Framework-agnostic runtime installed automatically |

## Documentation

- [Docs home](https://oc.fastllm.cc/en/docs/)
- [React quick start](https://oc.fastllm.cc/en/guide/react)
- [Vue 3 quick start](https://oc.fastllm.cc/en/guide/vue)
- [Plain HTML](https://oc.fastllm.cc/en/guide/html)
- [Challenge types](https://oc.fastllm.cc/en/guide/challenges)
- [Backend protocol](https://oc.fastllm.cc/en/guide/backend)
- [Security](https://oc.fastllm.cc/en/guide/security)
- [Deploy](https://oc.fastllm.cc/en/guide/deploy)
- [Customize and extend](https://oc.fastllm.cc/en/extend/)

## Examples

- `examples/php`: runnable PHP reference backend.
- `examples/html`: copyable plain HTML examples.

## Security

A browser captcha raises the cost of abuse; it is not a replacement for server-side authentication and risk controls. Always validate answers, consume tickets once and apply rate limits on the server. See [SECURITY.md](./SECURITY.md) for private vulnerability reporting and the [security guide](https://oc.fastllm.cc/en/guide/security) for recommended practices.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) first.

## License

Code is licensed under [MIT](./LICENSE). Background photos in `@opencaptcha/assets` use the Unsplash License, icons use ISC (Lucide); see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for third-party terms.
