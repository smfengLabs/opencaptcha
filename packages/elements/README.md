# @opencaptcha/elements

Framework-agnostic Web Components for [OpenCaptcha](https://github.com/smfengLabs/opencaptcha), with all seven challenge types and a smart trigger.

```bash
pnpm add @opencaptcha/elements
```

Import once on the client. It registers `<oc-captcha>` and
`<oc-captcha-trigger>` automatically:

```ts
import '@opencaptcha/elements'
```

## Plain HTML / CDN

No bundler needed. Load the browser bundle; it registers both elements and exposes helper functions on `window.OpenCaptcha`:

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"></script>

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

The default provider already targets same-origin `/captcha/*`, so a same-domain backend needs no configuration. Pin the CDN version in production; `fastly.jsdelivr.net`, `unpkg.com` and the official mirror (`https://oc.fastllm.cc/cdn/opencaptcha-elements.min.js`) are available as alternatives.

## Modes

```html
<!-- Inline challenge -->
<oc-captcha type="slide" width="360" height="300" bar-height="48" locale="zh-CN"></oc-captcha>

<!-- Smart trigger + popup -->
<oc-captcha-trigger></oc-captcha-trigger>

<!-- Classic checkbox widget -->
<oc-captcha-trigger variant="checkbox"></oc-captcha-trigger>

<!-- Invisible / programmatic -->
<oc-captcha mode="invisible" type="smart"></oc-captcha>
```

```ts
const captcha = document.querySelector('oc-captcha[mode="invisible"]')
const { verification } = await captcha.execute()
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

## Attributes

| Attribute    | Values                                                                   | Default                   |
| ------------ | ------------------------------------------------------------------------ | ------------------------- |
| `type`       | `smart`, `slide`, `words`, `icon`, `sentence`, `rotate`, `concat`, `pow` | `smart`                   |
| `mode`       | `inline`, `popup`, `invisible`                                           | `inline`                  |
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

`show()`, `execute()`, `close()`, `refresh()`, `reset()` — `show()` is mainly useful for `mode="popup"`; `execute()` returns a `Promise` with `{ verification, trackPoints }` for `mode="invisible"` or programmatic flows. `oc-captcha-trigger` also supports `variant="button"` (default) or `variant="checkbox"`.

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

Any framework that can render custom elements can use `@opencaptcha/elements` directly. For React and Vue 3, use `@opencaptcha/react` or `@opencaptcha/vue`. The element is client-only, so import it in a browser-only module.

For strict Content-Security-Policy setups, see the documentation at [oc.fastllm.cc](https://oc.fastllm.cc/guide/html).

## License

MIT. Bundled icon paths are derived from [Lucide](https://lucide.dev) under the ISC license; see `THIRD_PARTY_NOTICES.md`.
