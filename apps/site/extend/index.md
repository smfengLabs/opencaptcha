---
description: '自定义 OpenCaptcha：后端地址、主题、多语言与其他框架接入。'
---

# 自定义与扩展

OpenCaptcha 提供稳定的组件接口与配置方式，可以接入自己的后端、品牌样式、语言文案与其他前端框架。

## 自定义后端地址

后端与页面同源时无需额外配置。后端部署在其他域名时，传入 `provider` 与 `assessor`：

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/react'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

```tsx
<OpenCaptchaTrigger provider={provider} assessor={assessor} onSuccess={onSuccess} />
```

Vue 3 与原生 HTML 提供同名导出，配置方式一致。

## 自定义主题

通过 CSS 变量覆盖颜色、圆角与暗色模式，支持局部作用域：

```css
.oc-captcha-theme {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

```tsx
<OpenCaptcha className="oc-captcha-theme" type="words" />
```

完整的变量列表与暗色模式说明见 [主题](/guide/vue/theming)。

## 多语言

内置 `zh-CN`、`zh-TW`、`en-US`，可以设置全局默认语言或为单个实例指定语言：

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

未提供的文案会自动回退，完整说明见 [多语言](/guide/vue/i18n)。

## 在其他框架中使用

React 与 Vue 3 之外的项目可以直接使用 `@opencaptcha/elements` 提供的标准 Web Components：

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.2/dist/opencaptcha-elements.min.js"></script>

<oc-captcha type="slide" width="360" height="300"></oc-captcha>
<oc-captcha-trigger></oc-captcha-trigger>
```

组件通过标准 DOM 事件返回结果：

```ts
const trigger = document.querySelector('oc-captcha-trigger')

trigger.addEventListener('success', (event) => {
  console.log(event.detail.verification)
})
```

这套标签可以用于原生页面，也可以包装进 Angular、Svelte、Solid 或其他框架。完整属性与事件见 [原生 HTML](/guide/html/)。
