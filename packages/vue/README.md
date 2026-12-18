# @opencaptcha/vue

Vue 3 self-hosted behavioral captcha for
[OpenCaptcha](https://github.com/smfengLabs/opencaptcha). Smart verification
runs first; suspicious visitors get a slider, word/icon click, sentence,
rotation, alignment or proof-of-work challenge.

```bash
pnpm add @opencaptcha/vue
```

```ts
import '@opencaptcha/vue/style.css' // before your own app CSS
import './style.css'
```

The package uses isolated `oc-*` cascade layers. Import it before your app
styles so your Tailwind or global styles keep priority.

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

The package ships compiled CSS, themeable through `--oc-*` CSS variables. No
Tailwind setup is required. Protocol, backend and security notes live in the
[repository README](https://github.com/smfengLabs/opencaptcha#readme).

## Extending

Challenge types, locales and framework adapters are pluggable:

```ts
import { registerChallenge, registerCaptchaLocale, registerCaptchaRenderer } from '@opencaptcha/vue'

registerChallenge({
  type: 'text',
  board: 'text',
  needsTrack: false,
  interactive: true,
  answerSchema: 'text',
  titleKey: 'captcha.textTitle',
})

registerCaptchaRenderer('text', TextRenderer)
registerCaptchaLocale('ja-JP', { 'captcha.textTitle': 'テキスト認証' })
```

`@opencaptcha/core` also exposes `createCaptchaSession` and
`createCaptchaI18n` for building adapters for other frameworks.

MIT
