# OpenCaptcha

[简体中文](./README.md) | [English](./README.en.md)

面向 React 的开源自托管行为验证码，同时支持 Vue 3 与原生 HTML。默认先做智能检测：环境与访问行为正常的用户无感通过，可疑访问才进入滑动拼图或文字点选。

如果这个项目对你有帮助，欢迎在 [GitHub 点一个 Star](https://github.com/smfengLabs/opencaptcha) ⭐

- **智能优先**：由后端 `/captcha/assess` 决定直接发放一次性 `verification`，还是下发挑战。
- **七种挑战**：`slide`（滑动拼图）、`words`（文字点选）、`icon`（图标点选）、`sentence`（语序点选）、`rotate`（旋转校准）、`concat`（滑动还原）、`pow`（无感工作量证明）。
- **可扩展**：题型、语言与框架适配都通过注册表接入，状态机与 UI 解耦，新增能力不需要改核心流程。
- **答案只存在服务端**：图片、challengeId、TTL、一次性票据全部由后端生成与校验，浏览器只负责上报用户行为。
- **自有协议**：请求 / 响应字段、错误码与流程均由 OpenCaptcha 定义，后端语言无关。
- **完全自研**：React / Vue 组件、协议、Mock 与 PHP 示例均为本项目实现，MIT 许可。
- **开箱即用的样式**：包内直接发布编译后的 CSS，使用 `--oc-*` CSS 变量定制主题，使用方不需要安装 Tailwind。

> 状态：`0.3.x`，当前支持 React、Vue 3 与原生 HTML。`1.0.0` 之前 API 可能调整。

## 效果展示

智能验证通过：

![智能验证通过](assets/screenshots/smart.png)

滑动拼图与文字点选：

| 滑动拼图                                  | 文字点选                                  |
| ----------------------------------------- | ----------------------------------------- |
| ![滑动拼图](assets/screenshots/slide.png) | ![文字点选](assets/screenshots/words.png) |

失败时会给出红色状态条，并抖动整个弹窗：

![验证失败](assets/screenshots/failure.png)

## 题型

| 类型       | 交互                   | 答案字段       | 说明                                 |
| ---------- | ---------------------- | -------------- | ------------------------------------ |
| `slide`    | 拖动拼图块到缺口       | `{ x, y }`     | 经典滑动拼图，带轨迹校验             |
| `words`    | 按顺序点击目标文字     | `{ points }`   | 文字点选                             |
| `icon`     | 按顺序点击目标图标     | `{ points }`   | 与文字点选同构，服务端换成图标与提示 |
| `sentence` | 按语序点击组成短语的字 | `{ points }`   | 与文字点选同构，提示改为短语         |
| `rotate`   | 拖动旋转图片至正位     | `{ angle }`    | 角度先烘焙进图片，客户端拿不到答案   |
| `concat`   | 左右拖动对齐图片接缝   | `{ offset }`   | 接缝偏移烘焙进图片，按自然像素判分   |
| `pow`      | 无交互，自动完成       | `{ solution }` | SHA-256 工作量证明，作为无感校验补充 |

`icon` / `sentence` 复用文字点选的渲染器与答案结构，服务端只需返回不同的 `words` 与背景图；`rotate` / `concat` / `pow` 需要各自的服务端生成与校验逻辑。

## 包结构

| 包                      | 说明                                                               |
| ----------------------- | ------------------------------------------------------------------ |
| `@opencaptcha/react`    | React 18/19 组件，首选适配器：类型化 props、事件与 ref 方法        |
| `@opencaptcha/vue`      | Vue 3 组件与样式                                                   |
| `@opencaptcha/elements` | 原生 Web Components，可直接用标签接入                              |
| `@opencaptcha/assets`   | 默认背景图与图标素材库，独立安装，供后端生成挑战使用               |
| `@opencaptcha/core`     | 与框架无关的类型、headless 状态机、i18n、题型注册表、HTTP provider |
| `@opencaptcha/mock`     | 仅开发环境使用的 Mock provider / assessor 与程序化背景             |
| `apps/playground`       | 本地开发用的 Vite 演示站，不发布                                   |
| `apps/site`             | 形象展示站与文档站（VitePress），不发布                            |
| `examples/php`          | 最小 PHP 参考后端，不发布                                          |

React 为首选，同时提供 Vue 3 与原生 HTML 适配。

安装时只会下载对应适配器及其依赖，不会把其他框架的代码带进来：

| 使用场景       | 安装                             | 不会下载                   |
| -------------- | -------------------------------- | -------------------------- |
| React 18/19    | `@opencaptcha/react`             | Vue、Mock                  |
| Vue 3          | `@opencaptcha/vue`               | React、Mock、PHP/Go/Python |
| Web Components | `@opencaptcha/elements`          | Vue、React、Mock           |
| 本地 Mock 演示 | `pnpm add -D @opencaptcha/mock`  | 生产包中不会包含 Mock      |
| 其他语言       | 各自生态（Composer / Go / PyPI） | npm 包                     |

`@opencaptcha/core` 是唯一共享的运行时依赖，包含协议类型、headless 状态机、i18n、题型注册表、HTTP provider 与 assessor；React、Vue、Elements 都只依赖 core，互不依赖。React 包额外依赖 `@opencaptcha/elements`，复用同一套渲染层。仓库里的 PHP 示例只用于演示，不会进入 npm 依赖树。

## 选择接入方式

| 项目           | 安装                          | 指南                                              |
| -------------- | ----------------------------- | ------------------------------------------------- |
| React 18/19    | `pnpm add @opencaptcha/react` | [React 接入](https://opencaptcha.dev/guide/react) |
| Vue 3          | `pnpm add @opencaptcha/vue`   | [Vue 3 接入](https://opencaptcha.dev/guide/vue)   |
| 原生 HTML / JS | 直接引入 CDN 或 `elements` 包 | [普通 HTML](https://opencaptcha.dev/guide/html)   |

体积（gzip）：React 18.7 kB，Vue 15.7 kB，原生 HTML 17.5 kB；不含框架本身，运行 `pnpm size` 可复核。

## 快速开始（React 示例）

```bash
pnpm add @opencaptcha/react
```

React 18 与 19 均可，`react` 作为 peer dependency 由应用提供。Vue 3 与原生 HTML 的用法见对应文档。

### 智能验证按钮（推荐）

`OpenCaptchaTrigger` 渲染一个按钮。点击时请求 `/captcha/assess`：返回 `pass` 就直接拿到 `verification`，返回 `challenge` 才打开弹窗。

```tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaSuccessPayload } from '@opencaptcha/react'

export function LoginCaptcha() {
  function onSuccess(payload: CaptchaSuccessPayload) {
    // 交给登录 / 注册接口，由服务端一次性消费。
    console.log(payload.verification)
  }

  return <OpenCaptchaTrigger onSuccess={onSuccess} />
}
```

默认使用同源 HTTP provider / assessor；需要自定义时传入 `provider`、`assessor`：

```tsx
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/react'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })

<OpenCaptchaTrigger provider={provider} assessor={assessor} onSuccess={onSuccess} />
```

### 主动弹窗验证

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type CaptchaSuccessPayload, type OpenCaptchaHandle } from '@opencaptcha/react'

export function LoginCaptcha() {
  const captcha = useRef<OpenCaptchaHandle>(null)

  function onSuccess(payload: CaptchaSuccessPayload) {
    console.log(payload.verification)
  }

  return (
    <>
      <button type="button" onClick={() => captcha.current?.show()}>
        验证
      </button>

      <OpenCaptcha ref={captcha} mode="popup" type="slide" onSuccess={onSuccess} />
    </>
  )
}
```

### 内嵌验证

```tsx
<OpenCaptcha mode="inline" type="words" onSuccess={onSuccess} />
```

### 组件 API

`<OpenCaptcha>` Props：

| 属性        | 类型                                                                                     | 默认值        | 说明                                  |
| ----------- | ---------------------------------------------------------------------------------------- | ------------- | ------------------------------------- |
| `type`      | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`     | `smart` 会自动决定是否下发挑战        |
| `mode`      | `'inline' \| 'popup'`                                                                    | `'inline'`    | 内嵌卡片或视口弹窗                    |
| `width`     | `number`                                                                                 | `360`         | 图片宽度（CSS 像素）                  |
| `height`    | `number`                                                                                 | `300`         | 图片高度，`square` 为 `true` 时忽略   |
| `barHeight` | `number`                                                                                 | `48`          | 滑块条 / 提示条高度                   |
| `square`    | `boolean`                                                                                | `false`       | 是否保持图片区域为正方形              |
| `title`     | `string`                                                                                 | `''`          | 覆盖弹窗标题                          |
| `locale`    | `string`                                                                                 | 全局默认      | 本实例语言，互不影响，可自定义 locale |
| `i18n`      | `CaptchaI18n`                                                                            | `undefined`   | 显式注入国际化实例，优先于 `locale`   |
| `provider`  | `CaptchaProvider`                                                                        | HTTP provider | 自定义取题 / 提交传输                 |
| `assessor`  | `CaptchaAssessor`                                                                        | HTTP assessor | 自定义智能检测                        |

Ref 暴露 `show()`、`close()`、`refresh()`、`element()`。回调：`onSuccess`、`onError`、`onReady`、`onClose`。

`<OpenCaptchaTrigger>` Props：`provider`、`assessor`、`locale`、`i18n`、`onSuccess`、`onError`。

## Web Components

任意原生页面，或非 React / Vue 技术栈，可以直接使用 `@opencaptcha/elements`：

```bash
pnpm add @opencaptcha/elements
```

```ts
// 浏览器入口，引入一次即可注册 <oc-captcha> 与 <oc-captcha-trigger>
import '@opencaptcha/elements'
```

```html
<oc-captcha type="slide" width="360" height="300" locale="zh-CN"></oc-captcha>

<oc-captcha-trigger></oc-captcha-trigger>
```

```ts
const trigger = document.querySelector('oc-captcha-trigger')
trigger.provider = createHttpProvider({ baseURL: 'https://api.example.com' })
trigger.assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
trigger.addEventListener('success', (event) => {
  console.log(event.detail.verification)
})
```

属性：`type`、`mode`（`inline` / `popup`）、`width`、`height`、`bar-height`、`square`、`title`、`locale`、`theme`。JS 属性：`provider`、`assessor`、`i18n`。方法：`show()`、`close()`、`refresh()`。

这个包只运行在浏览器，不要放进 SSR 服务端入口。没有构建工具的普通 HTML 页面可以直接引入浏览器包：

```html
<script src="https://cdn.jsdelivr.net/npm/@opencaptcha/elements@0.3.0/dist/browser.js"></script>

<oc-captcha type="slide" width="360" height="300" locale="zh-CN"></oc-captcha>
```

引入后 `window.OpenCaptcha` 暴露 `createHttpProvider` 等 core 工具。完整说明见 [文档](https://opencaptcha.dev/guide/html)，仓库 `examples/html/` 里还有生产用法与免后端演示两个可直接打开的纯 HTML 示例。

## React

React 18/19 可以直接使用 `@opencaptcha/react`，它复用同一套 Web Components：

```bash
pnpm add @opencaptcha/react
```

```tsx
import { useRef } from 'react'
import { OpenCaptcha, OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaSuccessPayload, OpenCaptchaHandle } from '@opencaptcha/react'

function onSuccess(payload: CaptchaSuccessPayload) {
  console.log(payload.verification)
}

export function LoginCaptcha() {
  const captcha = useRef<OpenCaptchaHandle>(null)

  return (
    <>
      <OpenCaptchaTrigger onSuccess={onSuccess} />
      <OpenCaptcha
        ref={captcha}
        type="slide"
        mode="inline"
        width={360}
        locale="zh-CN"
        onSuccess={onSuccess}
      />
    </>
  )
}
```

`ref` 暴露 `show()`、`close()`、`refresh()`；`mode="popup"` 时用 `show()` 打开弹窗。组件已标记 `'use client'`，在 Next.js App Router 中可直接使用，且不会在 SSR 时访问 `HTMLElement`。完整说明见 [React 文档](https://opencaptcha.dev/guide/react)。

## 图库（独立安装）

默认背景与图标素材单独发布，核心包不会把图片打进前端：

```bash
pnpm add @opencaptcha/assets
```

```ts
import { randomBackground, randomIcons } from '@opencaptcha/assets'
import { backgroundPath, iconPath } from '@opencaptcha/assets/node'

const background = randomBackground() // 40 张 620×517 WebP
const icons = randomIcons(4) // 40 个 Lucide 图标
const file = backgroundPath(background.id)
const icon = iconPath(icons[0].id)
```

素材列表也可通过 `@opencaptcha/assets/manifest.json` 供 Go / PHP / Python 后端读取。浏览器里用 `backgroundUrl(id, '/gallery')` / `iconUrl(id, '/gallery')` 直接取 URL。在线预览见 [图库](https://opencaptcha.dev/gallery/)。

本地 Mock 也复用这套素材，演示与图库保持一致：

```ts
const provider = createMockCaptchaProvider({ assetsBaseUrl: '/gallery' })
```

## 后端协议

默认 provider 向同源地址发送 JSON，所有接口均为 `POST`。

### 信封

成功：

```json
{ "ok": true, "data": { "verification": "v_..." } }
```

失败：

```json
{ "ok": false, "error": { "code": "captcha.invalid", "message": "..." } }
```

### 1. 智能检测 `/captcha/assess`

请求：

```json
{ "clientId": "c4f7...", "ts": 1730000000000 }
```

直接通过：

```json
{
  "ok": true,
  "data": { "action": "pass", "verification": "v_9f2c..." }
}
```

需要挑战：

```json
{
  "ok": true,
  "data": { "action": "challenge", "type": "slide" }
}
```

`type` 可以是 `slide` / `words`，省略时由前端随机选择。`verification` 必须是一次性随机值，绑定 `clientId`，建议 TTL 180 秒。

### 2. 取题 `/captcha/challenge`

请求：

```json
{ "type": "slide", "clientId": "c4f7...", "ts": 1730000000000 }
```

`slide` 响应：

```json
{
  "ok": true,
  "data": {
    "type": "slide",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "pieceImage": "iVBORw0KGgo...",
    "pieceY": 96,
    "expiresIn": 120
  }
}
```

`words` 响应：

```json
{
  "ok": true,
  "data": {
    "type": "words",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "words": ["水", "光", "夏"],
    "expiresIn": 120
  }
}
```

- `backgroundImage`：Base64 图片字节，或完整 `data:` URL。
- `pieceImage`：Base64 PNG，带透明通道；高度与背景一致。
- `pieceY`：真实缺口的 Y 坐标；省略时前端提交 `y = 5`。
- `challengeId` 必须是不含答案的随机值；不要返回真实 X 坐标或目标文字坐标。

`icon` / `sentence` 响应与 `words` 完全同构，只是 `type` 不同，`words` 分别放图标字符或短语字符：

```json
{
  "ok": true,
  "data": {
    "type": "icon",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "words": ["🔒", "⚙", "🔔"],
    "expiresIn": 120
  }
}
```

`rotate` 响应（真实角度已烘焙进图片，不要把它放进响应）：

```json
{
  "ok": true,
  "data": {
    "type": "rotate",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "tolerance": 10,
    "expiresIn": 120
  }
}
```

`concat` 响应（接缝偏移已烘焙进图片；`seam` 只是分割位置提示）：

```json
{
  "ok": true,
  "data": {
    "type": "concat",
    "challengeId": "c_7d1b...",
    "backgroundImage": "/9j/4AAQ...",
    "imageMimeType": "image/jpeg",
    "seam": 0.5,
    "expiresIn": 120
  }
}
```

`pow` 响应（无图片，纯计算挑战）：

```json
{
  "ok": true,
  "data": {
    "type": "pow",
    "challengeId": "c_7d1b...",
    "algorithm": "SHA-256",
    "salt": "9f2c1a...",
    "difficulty": 3,
    "expiresIn": 120
  }
}
```

- `rotate` / `concat` 的正确答案必须只存在服务端；图片由服务端预先旋转或错位后下发。
- `pow` 的 `difficulty` 表示摘要前导 0 的十六进制位数，建议 3–4，并在服务端限制提交次数。

### 3. 提交答案 `/captcha/answer`

`slide` 请求：

```json
{
  "type": "slide",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "x": 312, "y": 96 },
  "track": [
    { "x": 0, "y": 23, "t": 0 },
    { "x": 8, "y": 24, "t": 32 }
  ],
  "ts": 1730000000000
}
```

`words` / `icon` / `sentence` 请求：

```json
{
  "type": "words",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "points": [{ "x": 120, "y": 80 }] },
  "track": [],
  "ts": 1730000000000
}
```

`rotate` 请求（`angle` 为用户施加的绝对旋转角，0–360）：

```json
{
  "type": "rotate",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "angle": 312.5 },
  "track": [],
  "ts": 1730000000000
}
```

`concat` 请求（`offset` 为接缝移动的自然像素）：

```json
{
  "type": "concat",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "offset": 86 },
  "track": [
    { "x": 0, "y": 23, "t": 0 },
    { "x": 14, "y": 24, "t": 40 }
  ],
  "ts": 1730000000000
}
```

`pow` 请求（`solution` 为满足难度的十进制 nonce）：

```json
{
  "type": "pow",
  "challengeId": "c_7d1b...",
  "clientId": "c4f7...",
  "answer": { "solution": "18342" },
  "track": [],
  "ts": 1730000000000
}
```

成功响应：

```json
{
  "ok": true,
  "data": { "verification": "v_a81f..." }
}
```

- `track` 元素为 `{ x, y, t }`：`x` 为原图像素坐标，`y` 为相对滑块条的坐标，`t` 为拖动开始后的毫秒数。
- 服务端必须校验 challenge 存在、未过期、未使用、`clientId` 一致、坐标在容差内、轨迹合理，然后原子标记已使用并签发 `verification`。
- 建议坐标容差：X ±8px、Y ±2px（按图片宽度调整）。
- 建议轨迹校验：至少 6 个点、时长 200ms–30s、时间单调、无瞬移、末点与 `answer.x` 接近。
- `rotate` 建议角度容差 ±10°，并按环形距离比较（`|a-b|` 与 `360-|a-b|` 取小）。
- `concat` 建议自然像素容差 ±6px，并校验轨迹末点与 `answer.offset` 接近。
- `pow` 必须用服务端保存的 `salt` 与 `difficulty` 重算摘要，并限制单个 challenge 的提交次数与总计算次数。

### 4. 业务消费 `/captcha/verify`

```json
{ "verification": "v_a81f..." }
```

业务接口应在登录 / 注册流程中消费它：确认未过期、未使用，原子删除或标记已消费，再执行账号密码 / 短信等校验。`examples/php` 提供了可运行的参考实现。

### 错误码

| code                      | 含义                           |
| ------------------------- | ------------------------------ |
| `captcha.expired`         | challenge 或 verification 过期 |
| `captcha.invalid`         | 参数错误、答案不匹配、轨迹异常 |
| `captcha.client_mismatch` | `clientId` 不匹配              |
| `captcha.rate_limited`    | 频率限制                       |
| `captcha.misconfigured`   | 服务端不支持该挑战类型         |
| `captcha.unavailable`     | 服务端异常                     |
| `captcha.not_found`       | 接口不存在                     |

### 自定义传输

后端不在同源时：

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/vue'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

```vue
<OpenCaptchaTrigger :provider="provider" :assessor="assessor" />
```

`provider` / `assessor` 也可以替换成 WebSocket、RPC、带签名的请求封装等，只要返回同样的数据结构即可。

## 主题

只需要引入一次 `@opencaptcha/vue/style.css`。在 `:root`、外层容器或 `.oc-root` 上覆盖变量：

| 变量                      | 默认值    | 用途            |
| ------------------------- | --------- | --------------- |
| `--oc-background`         | `#ffffff` | 页面 / 图片底色 |
| `--oc-foreground`         | `#0f172a` | 主文字          |
| `--oc-card`               | `#ffffff` | 卡片与底栏      |
| `--oc-card-foreground`    | `#0f172a` | 卡片文字        |
| `--oc-primary`            | `#2563eb` | 主色、激活态    |
| `--oc-primary-foreground` | `#ffffff` | 主色上的文字    |
| `--oc-muted`              | `#f1f5f9` | 图片占位        |
| `--oc-muted-foreground`   | `#64748b` | 次要文字        |
| `--oc-border`             | `#e2e8f0` | 边框            |
| `--oc-input`              | `#e2e8f0` | 输入框边框      |
| `--oc-ring`               | `#2563eb` | 焦点环          |
| `--oc-destructive`        | `#dc2626` | 失败态          |
| `--oc-radius`             | `0.5rem`  | 圆角            |

暗色模式使用标准的 `.dark` 类：

```css
.dark {
  --oc-background: #0b1120;
  --oc-foreground: #e2e8f0;
  --oc-card: #111827;
  --oc-card-foreground: #e2e8f0;
  --oc-muted: #1f2937;
  --oc-muted-foreground: #94a3b8;
  --oc-border: #1f2937;
  --oc-input: #1f2937;
}
```

组件样式全部限制在 `.oc-root` 下，并且刻意没有引入 Tailwind 的全局 preflight，不会重置宿主页面。

## 多语言

全局默认语言：

```ts
import { setCaptchaLocale } from '@opencaptcha/vue'

setCaptchaLocale('en-US')
```

注册自定义语言（未提供的 key 会按 fallback 链回退）：

```ts
import { registerCaptchaLocale } from '@opencaptcha/vue'

registerCaptchaLocale('ja-JP', {
  'captcha.trigger': '認証を開始',
  'captcha.success': '認証済み',
  'captcha.rotateHint': '画像をドラッグして正位置に回転',
})
```

给单个实例设置语言，不影响同页其他实例：

```vue
<OpenCaptcha locale="ja-JP" />
<OpenCaptcha :i18n="myI18n" />
```

内置 `zh-CN`、`zh-TW`、`en-US`。语言查找顺序是 `locale → fallback → zh-CN → key`；子渲染器通过 Vue 的 `provide/inject` 自动继承当前实例。

## 扩展

### 新增题型

题型 = 描述符 + 渲染器 + 服务端实现，不需要改状态机。

1. 定义协议类型（推荐，享受完整类型检查）：

```ts
import type { CaptchaChallengeBase } from '@opencaptcha/core'

export interface TextChallenge extends CaptchaChallengeBase {
  type: 'text'
  question: string
}

declare module '@opencaptcha/core' {
  interface CaptchaChallengeMap {
    text: TextChallenge
  }
  interface CaptchaAnswerMap {
    text: { answer: string }
  }
}
```

2. 注册描述符：

```ts
import { registerChallenge } from '@opencaptcha/core'

registerChallenge({
  type: 'text',
  board: 'text',
  needsTrack: false,
  interactive: true,
  answerSchema: 'text',
  titleKey: 'captcha.textTitle',
  promptKey: 'captcha.textPrompt',
})
```

3. 注册渲染器：

```ts
import { registerCaptchaRenderer } from '@opencaptcha/vue'
import TextRenderer from './TextRenderer.vue'

registerCaptchaRenderer('text', TextRenderer)
```

4. 服务端实现 `/captcha/challenge` 与 `/captcha/answer`，并用 `registerCaptchaLocale` 补文案。

`OpenCaptcha` 会根据 `challenge.type` 从注册表取渲染器；状态机、重试、弹窗、错误处理都不需要改。Web Components 与 React 共用 `registerElementRenderer`，Vue 使用 `registerCaptchaRenderer`。

### 渲染器契约

所有渲染器统一接收：

`challenge`、`width`、`height`、`barHeight`、`status`、`disabled`

并触发：

`ready`、`submit(CaptchaSubmit)`、`error(message)`

实现这套契约即可接入任意题型。

### 新增框架适配

优先复用 `@opencaptcha/elements`：Angular / Svelte / Solid / UniApp 包装自定义元素即可，无需重写题型。只有在需要完全自定义 DOM 时，才直接从 core 接入：

`@opencaptcha/core` 不依赖任何框架：

1. `createCaptchaSession` 管理 assess / challenge / answer / 重试 / 自动关闭。
2. 订阅 `session.subscribe` 渲染 UI，转发 `success` / `error` / `ready` / `close`。
3. 用 `getChallengeDescriptor(type)` 取标题与题型元数据。
4. 为每种题型实现该框架的渲染器并注册。
5. 复用 `createCaptchaI18n` / `registerCaptchaLocale`。

```ts
import { createCaptchaSession } from '@opencaptcha/core'

const session = createCaptchaSession({
  getProvider: () => provider,
  getAssessor: () => assessor,
  getMode: () => 'smart',
  clientId,
  t: (key, params) => i18n.t(key, params),
  autoCloseMs: () => 900,
  retryDelayMs: 1000,
})

session.on('success', ({ verification }) => {
  // 交给业务接口消费
})

await session.refresh()
```

直接用 core 时，可以用 `useSyncExternalStore(session.subscribe, session.getState)` 绑定状态；Vue 已经封装为 `useCaptchaSessionState`。

### 扩展点一览

| 扩展点       | API                                                                        |
| ------------ | -------------------------------------------------------------------------- |
| 题型描述符   | `registerChallenge` / `getChallengeDescriptor` / `listChallengeTypes`      |
| 协议类型     | `declare module '@opencaptcha/core' { interface CaptchaChallengeMap ... }` |
| Vue 渲染器   | `registerCaptchaRenderer` / `getCaptchaRenderer`                           |
| 语言         | `registerCaptchaLocale` / `createCaptchaI18n`                              |
| 全局默认语言 | `setCaptchaLocale`                                                         |
| 状态机       | `createCaptchaSession`                                                     |
| Vue 状态绑定 | `useCaptchaSessionState`                                                   |
| 实例级 i18n  | `locale` prop / `i18n` prop / `provideCaptchaI18n`                         |

## 本地开发

要求：Node 20+、pnpm 11。

```bash
pnpm install
pnpm dev          # 启动 playground：http://localhost:5173
pnpm dev:site     # 启动展示站（VitePress）
pnpm build        # 依次构建 core、mock、elements、react、vue 与 playground
pnpm build:cdn    # 生成 CDN 包的 SRI 清单（sha384）
pnpm build:site   # 构建展示站到 apps/site/.vitepress/dist
pnpm typecheck    # 先构建包，再检查所有 workspace 与展示站
pnpm test         # 构建 core 后运行协议 / 状态机 / i18n 测试
pnpm format       # prettier
pnpm sync         # 同时推送到 GitHub 与 Gitee
pnpm release      # 校验、构建、推送双远程、发布 npm 并验证
pnpm release:verify
```

`pnpm sync` 需要本机已经配置好两个远程仓库的 Git 凭据：`origin` 指向 GitHub，`gitee` 指向 Gitee。

### 展示站

`apps/site` 是 VitePress 形象展示站，包含首页、七种题型在线演示、文档首页、组件 API、主题、多语言、协议、安全、部署与扩展，中英双语、暗色模式、本地搜索与多框架文档入口。

```bash
pnpm dev:site
pnpm build:site
```

演示使用 `@opencaptcha/mock` 在浏览器本地生成，不依赖后端。Cloudflare Pages 的构建参数、`_headers`、`wrangler.toml` 与 GitHub Actions 见 [apps/site/README.md](apps/site/README.md)。

### 发布与同步

1. 修改 `packages/vue/package.json` 的 `version`（core / mock 有改动时同理）
2. 提交所有改动，保证工作区干净
3. 运行 `pnpm release`

`pnpm release` 会依次执行：

```text
format:check → build → cdn-manifest（生成 SRI 清单）
→ typecheck → test
→ git push GitHub + Gitee
→ npm publish（自动把 workspace:* 替换成版本号）
→ 验证 npm latest、tarball、CDN browser bundle 的 SRI、GitHub main、Gitee main
```

发布前会生成 `.release/cdn-assets.md`，包含 `@opencaptcha/elements` 与 `@opencaptcha/mock` 浏览器包的 jsDelivr 地址和 `sha384`，可以直接粘贴到 GitHub Release 说明里。

如果只想重新检查同步状态：

```bash
pnpm release:verify
```

playground 默认使用 `@opencaptcha/mock`，不需要后端即可运行。联调真实后端时传入
`VITE_CAPTCHA_API_BASE`（Windows PowerShell 用 `$env:VITE_CAPTCHA_API_BASE='...'`）：

```bash
VITE_CAPTCHA_API_BASE=http://127.0.0.1:8080 pnpm dev
```

没有配置伪静态的站点可以用 `/examples/php/public/index.php` 作为 baseURL，详见
[examples/php/README.md](examples/php/README.md)。

```
packages/core     协议类型、HTTP provider、assessor、clientId
packages/vue      OpenCaptcha、OpenCaptchaTrigger、渲染器、i18n、样式
packages/assets    默认背景、图标与 manifest（独立安装）
packages/mock      Mock provider / assessor（复用素材，失败回退 Canvas）
apps/playground   演示站
examples/php      参考后端
```

## 安全边界

浏览器验证码只能提高攻击成本，不能作为安全边界。有能力的脚本可以直接识别图片或重放请求，因此：

- `challengeId` 与 `verification` 必须短时效、一次性；
- challenge 绑定 `clientId`、挑战类型和答案；
- `verification` 在登录 / 注册接口中只能消费一次；
- 对 `/captcha/challenge`、`/captcha/answer`、`/captcha/assess` 按 IP 与账号限流；
- 服务端校验拖动轨迹，拒绝瞬移、匀速等机器特征；
- 不要把答案放进 `/captcha/challenge` 的响应或日志。

生产实现至少还要做到：

- challenge 与 verification 放在共享存储（Redis / 数据库），不能只存在单机内存；
- 「读取 → 判断 → 删除」必须原子，防止并发重复消费；
- challenge 与 verification 的 TTL 分别建议 120 秒、180 秒；
- 对取题、提交答案、智能检测和业务验证分别限流；
- 日志与监控标签中不出现答案或完整 challengeId。

## 素材

演示默认使用 `@opencaptcha/assets` 的 40 张实拍背景与 40 个线性图标；Mock 通过 `assetsBaseUrl` 复用同一套素材，加载失败时回退到 Canvas 程序化背景。实拍背景来自 Unsplash（Unsplash License），图标来自 Lucide（ISC），逐张来源见 `packages/assets/resources/PHOTOS.md`。

## 协议与实现

OpenCaptcha 的协议、字段、错误码、React / Vue 组件、Mock 与 PHP 示例均由本项目定义和维护。前端与后端只需要遵守上面的[后端协议](#后端协议)，不依赖额外的验证码 SDK 或托管服务。
