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

| Prop       | Type                     | Default        | Description                         |
| ---------- | ------------------------ | -------------- | ----------------------------------- |
| `variant`  | `'button' \| 'checkbox'` | `'button'`     | Button or checkbox trigger style    |
| `provider` | `CaptchaProvider`        | HTTP provider  | Custom challenge / answer transport |
| `assessor` | `CaptchaAssessor`        | HTTP assessor  | Custom smart assessment             |
| `locale`   | `string`                 | global default | Per-instance locale                 |
| `i18n`     | `CaptchaI18n`            | `undefined`    | Explicit i18n instance              |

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
  <OpenCaptcha ref="captcha" mode="popup" captcha-type="slide" @success="onSuccess" />
</template>
```

| Prop          | Type                                                                                     | Default        | Description                                 |
| ------------- | ---------------------------------------------------------------------------------------- | -------------- | ------------------------------------------- |
| `captchaType` | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`      | Challenge type or smart mode                |
| `mode`        | `'inline' \| 'popup' \| 'invisible'`                                                     | `'popup'`      | Inline, popup or invisible mode             |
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

Exposed methods: `show()`, `execute()`, `close()`, `refresh()`, `reset()`. `mode="fixed"` and `mode="pop"` remain supported as legacy aliases.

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

Measured from the current build (gzip / Brotli):

| Package                 | gzip    | Brotli  | Notes                                      |
| ----------------------- | ------- | ------- | ------------------------------------------ |
| `@opencaptcha/vue`      | 16.1 kB | 14.0 kB | JS + CSS                                   |
| `@opencaptcha/react`    | 19.6 kB | 17.0 kB | Adapter + core + elements, excluding React |
| `@opencaptcha/elements` | 18.4 kB | 15.9 kB | Browser bundle                             |

React and Vue runtimes are not included; sizes may vary slightly between releases.
