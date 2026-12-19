---
description: 'Install and integrate OpenCaptcha in a Vue 3 app.'
---

# Quick start

OpenCaptcha is a self-hosted behavioral captcha for React, Vue 3 and plain HTML. This page uses Vue 3 as the example. It runs smart assessment first: normal visitors pass silently, while suspicious traffic gets a slide, click, rotation, alignment or automatic check.

## Install

```bash
pnpm add @opencaptcha/vue
```

```ts
// main.ts
import '@opencaptcha/vue/style.css' // before your own app CSS
import './style.css'
```

Import the component styles before your own app CSS so host project styles keep priority.

## Smart trigger

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

const verification = ref('')

function onSuccess(payload: CaptchaSuccessPayload) {
  // Send this to your login / register endpoint and consume it server-side.
  verification.value = payload.verification
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

Clicking the button calls `/captcha/assess`. A `pass` response returns a `verification` immediately; a `challenge` response opens the popup.

Use the classic checkbox widget style with `variant="checkbox"`:

```vue
<OpenCaptchaTrigger variant="checkbox" @success="onSuccess" />
```

## Inline, popup and invisible

```vue
<OpenCaptcha mode="inline" captcha-type="words" @success="onSuccess" />
```

```vue
<OpenCaptcha ref="captcha" mode="popup" captcha-type="slide" @success="onSuccess" />
```

`mode="fixed"` and `mode="pop"` remain supported as legacy aliases.

Invisible mode renders no UI. Call `execute()` before submitting; low-risk visitors get a token directly and risky visitors see a popup challenge automatically:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptcha, type CaptchaSuccessPayload } from '@opencaptcha/vue'

const captcha = ref<InstanceType<typeof OpenCaptcha> | null>(null)

async function submit() {
  const payload: CaptchaSuccessPayload | undefined = await captcha.value?.execute()
  // Send payload.verification to your login / register endpoint
}
</script>

<template>
  <OpenCaptcha ref="captcha" mode="invisible" />
</template>
```

Exposed methods: `show()`, `execute()`, `close()`, `refresh()`, `reset()`. Events: `success`, `error`, `ready`, `close`.

## Custom backend

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/vue'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

```vue
<OpenCaptchaTrigger :provider="provider" :assessor="assessor" />
```

`provider` and `assessor` can also be WebSocket, RPC or signed request wrappers, as long as they return the same data structures.

## Next

- [Backend protocol](/en/guide/backend)
- [Security guidance](/en/guide/security)
- [Customize and extend](/en/extend/)
