---
description: Use @opencaptcha/elements Web Components with JavaScript, Angular, Svelte, Solid and UniApp.
---

<script setup>
import ElementsDemo from '../../../components/ElementsDemo.vue'
</script>

# Web Components

`@opencaptcha/elements` is a framework-agnostic custom element package with all seven challenge types and a smart trigger. Angular, Svelte, Solid and UniApp can consume it directly.

## Live demo

This component is rendered by `@opencaptcha/elements` itself. Switch the challenge type, drag or click — it is fully interactive.

<ElementsDemo lang="en" />

## Install

```bash
pnpm add @opencaptcha/elements
```

Import once in the browser entry; it registers `<oc-captcha>` and `<oc-captcha-trigger>`:

```ts
import '@opencaptcha/elements'
```

## Plain HTML (no bundler)

If your page has no Vite / Webpack, load the browser bundle directly. It registers both tags and exposes the core helpers on `window.OpenCaptcha`.

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.0/dist/browser.js"></script>

<oc-captcha type="slide" width="360" height="300" locale="en-US"></oc-captcha>
```

::: tip Live demo
Prefer clicking to copying? Open the [plain HTML demo](/plain-demo.html). It is rendered by the same CDN scripts (UI copy is Chinese).
:::

Full example: custom backend URL, popup challenge and result handling.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Sign in</title>
  </head>
  <body>
    <button id="login" type="button">Sign in</button>

    <script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.0/dist/browser.js"></script>
    <script>
      const provider = OpenCaptcha.createHttpProvider({
        baseURL: 'https://api.example.com',
      })

      const captcha = document.createElement('oc-captcha')
      captcha.setAttribute('type', 'smart')
      captcha.setAttribute('mode', 'popup')
      captcha.setAttribute('width', '360')
      captcha.setAttribute('locale', 'en-US')
      captcha.provider = provider

      captcha.addEventListener('success', (event) => {
        // Send it to your login endpoint; consume it once server-side
        console.log(event.detail.verification)
      })
      captcha.addEventListener('error', (event) => {
        console.error(event.detail.message)
      })

      document.body.append(captcha)
      document.querySelector('#login').addEventListener('click', () => captcha.show())
    </script>
  </body>
</html>
```

Notes:

- If the backend is on the same origin you can omit `provider`; it defaults to same-origin `/captcha/*`.
- `mode="popup"` needs an explicit `show()`; inline cards need no extra call.
- Pin the CDN version, or use `https://unpkg.com/@opencaptcha/elements@0.3.0/dist/browser.js`.
- This path loads only the custom elements, no Vue or React.

### Try it without a backend

Add the mock bundle (demo only) to see all seven challenge types without any server:

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.0/dist/browser.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/mock@0.3.0/dist/browser.js"></script>
<script>
  const captcha = document.createElement('oc-captcha')
  captcha.setAttribute('type', 'slide')
  captcha.setAttribute('width', '360')
  captcha.provider = OpenCaptchaMock.createMockCaptchaProvider()
  document.body.append(captcha)
</script>
```

Notes:

- The mock generates fake images and fake `verification` values. Demo only; remove it in production.
- Load elements before mock.
- `examples/html/index.html` (production) and `examples/html/demo.html` (no backend) are complete copyable examples in the repository.

### SRI (optional)

Pin the version and add `integrity` in production. Release notes include the hash for each version; if the package is installed you can also read it locally:

```bash
cat node_modules/@opencaptcha/elements/dist/browser.js.integrity
```

```html
<script
  src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.0/dist/browser.js"
  integrity="sha384-…"
  crossorigin="anonymous"
></script>
```

`crossorigin="anonymous"` is required, otherwise browsers skip the cross-origin integrity check.

## Inline challenge

```html
<oc-captcha type="slide" width="360" height="300" bar-height="48" locale="en-US"></oc-captcha>
```

`type` supports `smart`, `slide`, `words`, `icon`, `sentence`, `rotate`, `concat` and `pow`.

## Smart trigger

```html
<oc-captcha-trigger></oc-captcha-trigger>
```

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/elements'

const trigger = document.querySelector('oc-captcha-trigger')
trigger.provider = createHttpProvider({ baseURL: 'https://api.example.com' })
trigger.assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })

trigger.addEventListener('success', (event) => {
  const { verification } = event.detail
  // Send it to your login / register endpoint
})
```

## Attributes

| Attribute    | Values                                                                          | Default                  |
| ------------ | ------------------------------------------------------------------------------- | ------------------------ |
| `type`       | `smart` / `slide` / `words` / `icon` / `sentence` / `rotate` / `concat` / `pow` | `smart`                  |
| `mode`       | `inline` / `popup`                                                              | `inline`                 |
| `width`      | number                                                                          | `360`                    |
| `height`     | number                                                                          | `300`                    |
| `bar-height` | number                                                                          | `48`                     |
| `square`     | boolean attribute                                                               | `false`                  |
| `title`      | string                                                                          | `''`                     |
| `locale`     | `zh-CN` / `zh-TW` / `en-US` or a registered locale                              | global default           |
| `theme`      | `dark`                                                                          | follows `.dark` ancestor |

## Properties

| Property   | Type              | Description                         |
| ---------- | ----------------- | ----------------------------------- |
| `provider` | `CaptchaProvider` | Custom challenge / answer transport |
| `assessor` | `CaptchaAssessor` | Custom smart assessment             |
| `i18n`     | `CaptchaI18n`     | Explicit i18n instance              |

Object properties must be set from JavaScript, not as HTML attributes.

## Events and methods

Events: `success`, `error`, `ready`, `close`. Events bubble and cross the shadow boundary.

```ts
captcha.addEventListener('success', (event) => {
  const { verification, trackPoints } = event.detail
})
```

Methods: `show()`, `close()`, `refresh()`.

## Angular / Svelte / Solid

After importing the package once, use the tags directly:

```html
<oc-captcha type="words" width="360"></oc-captcha> <oc-captcha-trigger></oc-captcha-trigger>
```

Set object properties through a template ref:

```ts
const el = document.querySelector('oc-captcha-trigger')
el.provider = provider
el.assessor = assessor
```

Angular needs the custom element schema (or use the tag in a template with the browser entry import). Svelte and Solid can use the tags directly and set JS properties via `bind:this` / `ref`.

## Theming

The same `--oc-*` variables as the Vue adapter:

```css
oc-captcha {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

Use `theme="dark"` or place it under a `.dark` ancestor for dark mode.

## Notes

- This is a browser package. It needs `HTMLElement` / `customElements`; import it in a client entry, not in an SSR server module.
- React can consume the Web Components directly, or install `@opencaptcha/react` for typed props, events and refs.
- The backend still owns challenge storage and answer validation. Web Components are not a security boundary.
