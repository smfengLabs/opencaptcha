# @opencaptcha/elements

Framework-agnostic Web Components for
[OpenCaptcha](https://github.com/smfengLabs/opencaptcha). It ships one custom
element with all seven challenge types, plus a smart trigger, with the core
session, protocol and i18n shared with the other adapters.

```bash
pnpm add @opencaptcha/elements
```

Import once on the client. It registers `<oc-captcha>` and
`<oc-captcha-trigger>` automatically:

```ts
import '@opencaptcha/elements'
```

## Plain HTML / CDN

No bundler needed. Load the browser bundle; it registers both elements and exposes the core helpers on `window.OpenCaptcha`:

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.0/dist/browser.js"></script>

<oc-captcha type="slide" width="360" height="300" locale="zh-CN"></oc-captcha>
```

```html
<script>
  const trigger = document.querySelector('oc-captcha-trigger')
  trigger.provider = OpenCaptcha.createHttpProvider({ baseURL: 'https://api.example.com' })
  trigger.assessor = OpenCaptcha.createHttpAssessor({ baseURL: 'https://api.example.com' })
  trigger.addEventListener('success', (event) => console.log(event.detail.verification))
</script>
```

The default provider already targets same-origin `/captcha/*`, so a same-domain backend needs no configuration. Pin the CDN version in production; `unpkg.com` works as an alternative host.

For a no-backend demo, load the mock bundle after the elements bundle and set `provider = OpenCaptchaMock.createMockCaptchaProvider()`. It is demo-only; remove it in production. See `examples/html/demo.html` in the repository.

## Inline challenge

```html
<oc-captcha type="slide" width="360" height="300" bar-height="48" locale="zh-CN"></oc-captcha>
```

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
  console.log(event.detail.verification)
})
```

`createHttpProvider` and `createHttpAssessor` are re-exported from
`@opencaptcha/core`.

## Attributes

| Attribute    | Values                                                                   | Default                   |
| ------------ | ------------------------------------------------------------------------ | ------------------------- |
| `type`       | `smart`, `slide`, `words`, `icon`, `sentence`, `rotate`, `concat`, `pow` | `smart`                   |
| `mode`       | `inline`, `popup`                                                        | `inline`                  |
| `width`      | number                                                                   | `360`                     |
| `height`     | number                                                                   | `300`                     |
| `bar-height` | number                                                                   | `48`                      |
| `square`     | boolean attribute                                                        | `false`                   |
| `title`      | string                                                                   | `''`                      |
| `locale`     | `zh-CN`, `zh-TW`, `en-US`, or any registered locale                      | shared default            |
| `theme`      | `dark`                                                                   | system / `.dark` ancestor |

## Properties

| Property   | Type              | Description                         |
| ---------- | ----------------- | ----------------------------------- |
| `provider` | `CaptchaProvider` | Custom challenge / answer transport |
| `assessor` | `CaptchaAssessor` | Custom smart assessment             |
| `i18n`     | `CaptchaI18n`     | Explicit i18n instance              |

## Events

`success`, `error`, `ready`, `close`. Events bubble and are composed, so they
cross the shadow boundary. `success` detail is
`{ verification, trackPoints }`; `error` detail is `{ message }`.

## Methods

`show()`, `close()`, `refresh()` — mainly useful for `mode="popup"`.

## Theming

All colors and radius use the same `--oc-*` variables as the Vue adapter:

```css
oc-captcha {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

For dark mode, add `theme="dark"` or put the element inside a `.dark` ancestor.

## Other frameworks

Any framework that can render custom elements can use `@opencaptcha/elements` directly. For first-class bindings, use `@opencaptcha/react` or `@opencaptcha/vue`. The element is client-only (it uses `HTMLElement` / `customElements`), so import it in a browser-only module.

The runtime injects its styles into a shadow root. If your page uses a strict `Content-Security-Policy`, allow the injected style or use the Vue package, which ships a regular `style.css`.

## License

MIT. Bundled icon paths are derived from [Lucide](https://lucide.dev) under the ISC license; see `THIRD_PARTY_NOTICES.md`.
