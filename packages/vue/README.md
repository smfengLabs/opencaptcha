# @opencaptcha/vue

Vue 3 self-hosted behavioral captcha for
[OpenCaptcha](https://github.com/smfengLabs/opencaptcha). Normal visitors pass
automatically; suspicious visitors receive a slide, word/icon click, sentence,
rotation, alignment or automatic proof-of-work challenge.

```bash
pnpm add @opencaptcha/vue
```

```ts
import '@opencaptcha/vue/style.css' // before your own app CSS
import './style.css'
```

Import the component styles before your app styles so host project styles keep priority.

```vue
<script setup lang="ts">
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

function onSuccess(payload: CaptchaSuccessPayload) {
  // Send payload.verification to your login / register endpoint.
  console.log(payload.verification)
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

Use `OpenCaptchaTrigger` with `variant="checkbox"` for a classic checkbox widget,
`<OpenCaptcha mode="inline">` for an embedded challenge, `<OpenCaptcha mode="popup">`
with `show()` for a controlled modal, or `<OpenCaptcha mode="invisible">` with
`execute()` for an invisible programmatic flow. `mode="fixed"` and `mode="pop"`
remain supported as legacy aliases.

The package ships compiled CSS, themeable through `--oc-*` CSS variables. No
Tailwind setup is required. Props, events, theming, localization and backend
integration are documented at [oc.fastllm.cc](https://oc.fastllm.cc/guide/vue).

MIT
