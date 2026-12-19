---
description: 'Customize OpenCaptcha: backend URL, theme, locales and other frameworks.'
---

# Customize and extend

OpenCaptcha provides stable component APIs and configuration options for your own backend, brand styles, copy and other frontend frameworks.

## Use your own backend URL

No extra setup is needed when the backend is on the same origin. When it lives on another domain, pass `provider` and `assessor`:

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/react'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

```tsx
<OpenCaptchaTrigger provider={provider} assessor={assessor} onSuccess={onSuccess} />
```

Vue 3 and plain HTML expose the same names with the same options.

## Customize the theme

Override colors, radius and dark mode with CSS variables, scoped to a container if needed:

```css
.oc-captcha-theme {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

```tsx
<OpenCaptcha className="oc-captcha-theme" type="words" />
```

See [theming](/en/guide/vue/theming) for the full variable list and dark mode.

## Localization

Built-in locales include `zh-CN`, `zh-TW` and `en-US`. Set a global default or choose a locale per instance:

```ts
import { registerCaptchaLocale, setCaptchaLocale } from '@opencaptcha/vue'

setCaptchaLocale('ja-JP')

registerCaptchaLocale('ja-JP', {
  'captcha.trigger': '認証を開始',
  'captcha.success': '認証済み',
})
```

```vue
<OpenCaptcha locale="ja-JP" />
```

Missing keys fall back automatically. See [i18n](/en/guide/vue/i18n) for details.

## Use with other frameworks

Outside React and Vue 3, use the standard Web Components shipped by `@opencaptcha/elements`:

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"></script>

<oc-captcha type="slide" width="360" height="300"></oc-captcha>
<oc-captcha-trigger></oc-captcha-trigger>
```

Results are delivered through standard DOM events:

```ts
const trigger = document.querySelector('oc-captcha-trigger')

trigger.addEventListener('success', (event) => {
  console.log(event.detail.verification)
})
```

These tags work in plain pages and can be wrapped for Angular, Svelte, Solid or any other framework. See the [plain HTML guide](/en/guide/html/) for attributes and events.
