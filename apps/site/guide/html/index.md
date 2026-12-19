---
description: 使用 @opencaptcha/elements 的原生 Web Components，在 JavaScript、Angular、Svelte、Solid、UniApp 中接入 OpenCaptcha。
---

<script setup>
import ElementsDemo from '../../components/ElementsDemo.vue'
</script>

# Web Components

`@opencaptcha/elements` 是框架无关的原生自定义元素，包含七种题型和智能触发按钮。Angular、Svelte、Solid、UniApp 可以直接消费，不需要额外的适配包。

## 在线演示

下面这个组件就是 `@opencaptcha/elements` 本身渲染的，切换题型、拖动或点击都可以直接互动。

<ElementsDemo lang="zh" />

## 安装

```bash
pnpm add @opencaptcha/elements
```

在浏览器入口引入一次，会注册 `<oc-captcha>` 与 `<oc-captcha-trigger>`：

```ts
import '@opencaptcha/elements'
```

## 普通 HTML（无构建工具）

如果页面没有 Vite / Webpack，直接引入浏览器构建产物。它会自动注册两个标签，并把 core 工具挂到 `window.OpenCaptcha`。

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"></script>

<oc-captcha type="slide" width="360" height="300" locale="zh-CN"></oc-captcha>
```

::: tip 在线体验
不想复制代码？直接打开 [纯 HTML 演示](/plain-demo.html)，它使用同一份浏览器构建产物。
:::

完整示例：自定义后端地址、弹出验证并处理结果。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>登录</title>
  </head>
  <body>
    <button id="login" type="button">登录</button>

    <script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"></script>
    <script>
      const provider = OpenCaptcha.createHttpProvider({
        baseURL: 'https://api.example.com',
      })

      const captcha = document.createElement('oc-captcha')
      captcha.setAttribute('type', 'smart')
      captcha.setAttribute('mode', 'popup')
      captcha.setAttribute('width', '360')
      captcha.setAttribute('locale', 'zh-CN')
      captcha.provider = provider

      captcha.addEventListener('success', (event) => {
        // 交给登录接口，由服务端一次性消费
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

说明：

- 后端与页面同域时可以省略 `provider`，默认请求同源 `/captcha/*`。
- `mode="popup"` 需要自己调用 `show()`；内嵌卡片直接写标签即可，不需要这一步。
- CDN 地址请固定版本号。如果当前网络访问 `cdn.jsdelivr.net` 较慢，可以改用 `https://fastly.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js`、`https://unpkg.com/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js`，或官方镜像 `https://oc.fastllm.cc/cdn/opencaptcha-elements.min.js`（跟随站点版本更新）。
- 这条路径只加载自定义元素，不包含 Vue / React。

### SRI（可选）

生产环境可以固定版本并加 `integrity`。校验值已随 npm 包发布，可直接读取：

```bash
cat node_modules/@opencaptcha/elements/dist/opencaptcha-elements.min.js.integrity
```

```html
<script
  src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"
  integrity="sha384-…"
  crossorigin="anonymous"
></script>
```

`crossorigin="anonymous"` 必须保留，否则浏览器不会校验跨域脚本。

## 内嵌验证码

```html
<oc-captcha type="slide" width="360" height="300" bar-height="48" locale="zh-CN"></oc-captcha>
```

`type` 支持 `smart`、`slide`、`words`、`icon`、`sentence`、`rotate`、`concat`、`pow`。

## 智能触发按钮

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
  // 交给登录 / 注册接口消费
})
```

经典复选框样式：

```html
<oc-captcha-trigger variant="checkbox"></oc-captcha-trigger>
```

## 无感模式

`mode="invisible"` 不显示任何 UI，提交前调用 `execute()`，低风险直接返回凭证，高风险时自动弹出挑战：

```html
<oc-captcha mode="invisible" type="smart"></oc-captcha>
```

```ts
const captcha = document.querySelector('oc-captcha[mode="invisible"]')
const { verification } = await captcha.execute()
```

## 属性

| 属性         | 值                                                                              | 默认              |
| ------------ | ------------------------------------------------------------------------------- | ----------------- |
| `type`       | `smart` / `slide` / `words` / `icon` / `sentence` / `rotate` / `concat` / `pow` | `smart`           |
| `mode`       | `inline` / `popup` / `invisible`                                                | `inline`          |
| `width`      | number                                                                          | `360`             |
| `height`     | number                                                                          | `300`             |
| `bar-height` | number                                                                          | `48`              |
| `square`     | boolean attribute                                                               | `false`           |
| `title`      | string                                                                          | `''`              |
| `locale`     | `zh-CN` / `zh-TW` / `en-US` 或注册过的语言                                      | 全局默认          |
| `theme`      | `dark`                                                                          | 跟随 `.dark` 祖先 |

`<oc-captcha-trigger>` 额外支持 `variant`：`button`（默认）或 `checkbox`，以及 `width`、`height`、`bar-height`、`square`、`locale`。

## 属性（JS）

| 属性       | 类型              | 说明                  |
| ---------- | ----------------- | --------------------- |
| `provider` | `CaptchaProvider` | 自定义取题 / 提交传输 |
| `assessor` | `CaptchaAssessor` | 自定义智能检测        |
| `i18n`     | `CaptchaI18n`     | 显式国际化实例        |

对象属性只能通过 JS 设置，不能写成 HTML attribute。

## 事件与方法

事件：`success`、`error`、`ready`、`close`。事件会冒泡并穿透 shadow DOM。

```ts
captcha.addEventListener('success', (event) => {
  const { verification, trackPoints } = event.detail
})
```

方法：`show()`、`execute()`、`close()`、`refresh()`、`reset()`。

## 在 Angular / Svelte / Solid 中使用

引入一次后，直接使用标签即可：

```html
<oc-captcha type="words" width="360"></oc-captcha> <oc-captcha-trigger></oc-captcha-trigger>
```

需要传对象时，通过模板引用拿到底层元素：

```ts
const el = document.querySelector('oc-captcha-trigger')
el.provider = provider
el.assessor = assessor
```

Angular 需要在 `schemas` 里允许自定义元素，或直接把标签放进模板并在入口引入 `@opencaptcha/elements`。Svelte / Solid 直接使用标签，JS 属性通过 `bind:this` / `ref` 设置。

## 主题

与 Vue 适配器使用同一套 `--oc-*` 变量：

```css
oc-captcha {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

暗色模式使用 `theme="dark"` 或放在 `.dark` 祖先下。

## 注意

- 这是浏览器端包，依赖 `HTMLElement` / `customElements`，请在客户端入口引入，不要放进 SSR 服务端模块。
- React 可以直接使用 Web Components，也可以安装 `@opencaptcha/react` 获得类型化 props、事件与 ref 方法。
- 后端仍然需要实现协议并校验答案，Web Components 不是安全边界。
