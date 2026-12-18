---
description: 'OpenCaptcha component props, events, methods and transports.'
---

# Component API

OpenCaptcha ships two components: `OpenCaptchaTrigger` (the recommended smart button) and `OpenCaptcha` (popup or inline card).

## Install

```bash
pnpm add @opencaptcha/vue
```

```ts
// main.ts
import '@opencaptcha/vue/style.css' // before your own app CSS
import './style.css'
```

## OpenCaptchaTrigger

```vue
<script setup lang="ts">
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

function onSuccess(payload: CaptchaSuccessPayload) {
  // Send this to your login / register endpoint and consume it server-side.
  console.log(payload.verification)
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

| Prop       | Type              | Default        | Description                         |
| ---------- | ----------------- | -------------- | ----------------------------------- |
| `provider` | `CaptchaProvider` | HTTP provider  | Custom challenge / answer transport |
| `assessor` | `CaptchaAssessor` | HTTP assessor  | Custom smart assessment             |
| `locale`   | `string`          | global default | Per-instance locale                 |
| `i18n`     | `CaptchaI18n`     | `undefined`    | Explicit i18n instance              |

Events: `success`, `error`.

## OpenCaptcha

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptcha } from '@opencaptcha/vue'

const captcha = ref<InstanceType<typeof OpenCaptcha> | null>(null)
</script>

<template>
  <button type="button" @click="captcha?.show()">Verify</button>
  <OpenCaptcha ref="captcha" mode="pop" captcha-type="slide" @success="onSuccess" />
</template>
```

| Prop          | Type                                                                                     | Default        | Description                                 |
| ------------- | ---------------------------------------------------------------------------------------- | -------------- | ------------------------------------------- |
| `captchaType` | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`      | Challenge type or smart mode                |
| `mode`        | `'pop' \| 'fixed'`                                                                       | `'pop'`        | Popup (Teleport) or inline card             |
| `width`       | `number`                                                                                 | `360`          | Image width                                 |
| `height`      | `number`                                                                                 | `300`          | Image height; ignored when `square` is true |
| `barHeight`   | `number`                                                                                 | `48`           | Slider / hint bar height                    |
| `square`      | `boolean`                                                                                | `false`        | Keep the image area square                  |
| `title`       | `string`                                                                                 | `''`           | Override the popup title                    |
| `locale`      | `string`                                                                                 | global default | Per-instance locale                         |
| `i18n`        | `CaptchaI18n`                                                                            | `undefined`    | Explicit i18n instance                      |
| `provider`    | `CaptchaProvider`                                                                        | HTTP provider  | Custom transport                            |
| `assessor`    | `CaptchaAssessor`                                                                        | HTTP assessor  | Custom smart assessment                     |

Events: `success`, `error`, `ready`, `close`.

Exposed methods: `show()`, `close()`, `refresh()`.

## Custom transport

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/vue'

const baseURL = 'https://api.example.com'
const provider = createHttpProvider({ baseURL })
const assessor = createHttpAssessor({ baseURL })
```

```vue
<OpenCaptchaTrigger :provider="provider" :assessor="assessor" />
```

You can also use WebSocket, RPC or signed requests as long as the data shapes match.

## Event payloads

```ts
interface CaptchaSuccessPayload {
  verification: string
  trackPoints: number
}

interface CaptchaErrorPayload {
  message: string
}
```

Always consume `verification` on the server. Never trust a browser-only check.

## Bundle size

Measured from the current build (gzip / Brotli). Run `pnpm size` to verify:

| Package                 | gzip    | Brotli  | Notes                                      |
| ----------------------- | ------- | ------- | ------------------------------------------ |
| `@opencaptcha/vue`      | 15.7 kB | 13.6 kB | JS + CSS                                   |
| `@opencaptcha/react`    | 18.7 kB | 16.2 kB | Adapter + core + elements, excluding React |
| `@opencaptcha/elements` | 17.5 kB | 15.2 kB | Browser bundle                             |
| `@opencaptcha/mock`     | 6.9 kB  | 6.2 kB  | Demo only, never shipped in production     |

React and Vue runtimes are not included. Numbers move with releases; treat the `pnpm size` output as the source of truth.
