# OpenCaptcha

[简体中文](./README.md) | [English](./README.en.md)

面向 React 的开源自托管行为验证码，同时支持 Vue 3 与原生 HTML。正常访问无感通过，可疑访问会自动进入滑块、点选或图形挑战。

[文档](https://oc.fastllm.cc/docs/) · [在线演示](https://oc.fastllm.cc/demo/) · [图库](https://oc.fastllm.cc/gallery/) · [GitHub](https://github.com/smfengLabs/opencaptcha) · [Gitee](https://gitee.com/smfengLabs/opencaptcha)

> 当前版本 `0.3.x`。React 18/19 为首选接入方式，Vue 3 与原生 HTML 完整支持；`1.0.0` 之前 API 可能调整。

## 特性

- **智能验证**：由你的后端决定直接放行，还是发起一次挑战。
- **七种验证方式**：滑动拼图、文字点选、图标点选、语序点选、旋转校准、滑动还原与自动校验。
- **多框架支持**：React 18/19 开箱即用，Vue 3 与原生 HTML 可直接接入。
- **多种接入方式**：智能按钮、经典复选框、内嵌卡片、受控弹窗与无感 `execute()` 编程式接入。
- **完全自托管**：不依赖第三方验证码服务，题面、答案与验证票据都由你的后端掌握。
- **可定制外观与文案**：支持亮色 / 暗色主题、自定义品牌色与多语言。
- **轻量**：React 组件约 19.6 kB gzip，Vue 3 约 16.1 kB，原生 HTML 约 18.4 kB（不含框架本身）。
- **MIT 许可**：代码开源，素材包单独说明授权。

## 效果展示

智能验证通过：

![智能验证通过](assets/screenshots/smart.png)

滑动拼图与文字点选：

| 滑动拼图                                  | 文字点选                                  |
| ----------------------------------------- | ----------------------------------------- |
| ![滑动拼图](assets/screenshots/slide.png) | ![文字点选](assets/screenshots/words.png) |

失败时会给出红色状态条，并抖动整个弹窗：

![验证失败](assets/screenshots/failure.png)

## 支持的题型

| 类型       | 交互                   | 说明                       |
| ---------- | ---------------------- | -------------------------- |
| `slide`    | 拖动拼图块到缺口       | 经典滑动拼图，支持轨迹校验 |
| `words`    | 按顺序点击目标文字     | 快速文字点选               |
| `icon`     | 按顺序点击目标图标     | 图标点选                   |
| `sentence` | 按语序点击组成短语的字 | 语序点选                   |
| `rotate`   | 拖动旋转图片至正位     | 旋转校准                   |
| `concat`   | 左右拖动对齐图片接缝   | 滑动还原                   |
| `pow`      | 无交互，自动完成       | 无需图片素材的自动校验     |

## 快速开始

### React（推荐）

```bash
pnpm add @opencaptcha/react
```

```tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaSuccessPayload } from '@opencaptcha/react'

export function LoginCaptcha() {
  function onSuccess(payload: CaptchaSuccessPayload) {
    // 把 payload.verification 交给登录 / 注册接口，由服务端一次性消费
    console.log(payload.verification)
  }

  return <OpenCaptchaTrigger onSuccess={onSuccess} />
}
```

需要内嵌卡片或主动弹窗时，使用 `<OpenCaptcha>`：

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type OpenCaptchaHandle } from '@opencaptcha/react'

export function InlineCaptcha() {
  const captcha = useRef<OpenCaptchaHandle>(null)

  return (
    <>
      <button type="button" onClick={() => captcha.current?.show()}>
        验证
      </button>
      <OpenCaptcha ref={captcha} mode="popup" type="slide" />
    </>
  )
}
```

完整属性、事件与 SSR 说明见 [React 文档](https://oc.fastllm.cc/guide/react)。

### Vue 3

```bash
pnpm add @opencaptcha/vue
```

```vue
<script setup lang="ts">
import '@opencaptcha/vue/style.css'
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

function onSuccess(payload: CaptchaSuccessPayload) {
  console.log(payload.verification)
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

完整用法见 [Vue 3 文档](https://oc.fastllm.cc/guide/vue)。

### 原生 HTML / JavaScript

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.4.0/dist/opencaptcha-elements.min.js"></script>

<oc-captcha type="slide" width="360" height="300" locale="zh-CN"></oc-captcha>
<oc-captcha-trigger></oc-captcha-trigger>
```

也可以通过 npm 安装 `@opencaptcha/elements`，或使用官方镜像 `https://oc.fastllm.cc/cdn/opencaptcha-elements.min.js`。完整说明见 [原生 HTML 文档](https://oc.fastllm.cc/guide/html)。

## 后端接入

前端组件负责交互，验证题面、答案校验与票据签发由你的后端完成。默认请求同源 `/captcha/*` 接口：

| 接口                 | 作用                                 |
| -------------------- | ------------------------------------ |
| `/captcha/assess`    | 智能检测，直接通过或下发挑战         |
| `/captcha/challenge` | 取题，返回图片 / 文字 / 自动校验数据 |
| `/captcha/answer`    | 提交答案，校验通过后签发一次性票据   |
| `/captcha/verify`    | 业务接口消费票据，确认本次验证有效   |

后端实现请参考 [后端协议文档](https://oc.fastllm.cc/guide/backend) 与 `examples/php`。

生产环境请注意：

- 答案只保存在服务端，不要随挑战响应返回，也不要写入日志。
- 挑战与验证票据应短时效、一次性使用，并在业务接口中原子消费。
- 对智能检测、取题、提交答案与业务验证分别限流。
- 校验拖动轨迹，拒绝明显非人类的操作特征。

## 主题与多语言

通过 CSS 变量定制颜色、圆角与暗色模式，无需额外 CSS 框架：

```css
.oc-captcha-theme {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

内置 `zh-CN`、`zh-TW`、`en-US`，也可以注册自定义语言。详见 [主题文档](https://oc.fastllm.cc/guide/vue/theming) 与 [多语言文档](https://oc.fastllm.cc/guide/vue/i18n)。

## 素材包

默认背景图与图标素材独立发布，核心包不会把图片打进前端：

```bash
pnpm add @opencaptcha/assets
```

```ts
import { randomBackground, randomIcons } from '@opencaptcha/assets'

const background = randomBackground()
const icons = randomIcons(4)
```

素材列表也提供 `@opencaptcha/assets/manifest.json` 供后端读取，在线预览见 [图库](https://oc.fastllm.cc/gallery/)。

## 包列表

| 包                      | 说明                                             |
| ----------------------- | ------------------------------------------------ |
| `@opencaptcha/react`    | React 18/19 组件，首选接入方式                   |
| `@opencaptcha/vue`      | Vue 3 组件与样式                                 |
| `@opencaptcha/elements` | 原生 Web Components，可直接用标签或 script 引入  |
| `@opencaptcha/assets`   | 背景图与图标素材库，独立安装，供后端生成挑战使用 |
| `@opencaptcha/core`     | 与框架无关的基础运行时，由各框架包自动安装       |

## 文档

- [文档首页](https://oc.fastllm.cc/docs/)
- [React 快速开始](https://oc.fastllm.cc/guide/react)
- [Vue 3 快速开始](https://oc.fastllm.cc/guide/vue)
- [原生 HTML](https://oc.fastllm.cc/guide/html)
- [七种题型](https://oc.fastllm.cc/guide/challenges)
- [后端协议](https://oc.fastllm.cc/guide/backend)
- [安全建议](https://oc.fastllm.cc/guide/security)
- [部署](https://oc.fastllm.cc/guide/deploy)
- [自定义与扩展](https://oc.fastllm.cc/extend/)

## 示例

- `examples/php`：可直接运行的 PHP 参考后端。
- `examples/html`：可直接复制的纯 HTML 示例。

## 安全

浏览器验证码用于提高滥用成本，不能替代服务端鉴权与风控。请务必在服务端完成答案校验、票据一次性消费与限流。漏洞反馈方式见 [SECURITY.md](./SECURITY.md)，推荐的安全实践见 [安全建议](https://oc.fastllm.cc/guide/security)。

## 参与贡献

欢迎提交 Issue 与 Pull Request。参与前请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)。

## 许可证

代码使用 [MIT License](./LICENSE)。素材包中的背景照片来自 Unsplash（Unsplash License），图标来自 Lucide（ISC），字体等第三方组件授权见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
