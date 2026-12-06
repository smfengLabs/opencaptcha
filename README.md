# OpenCaptcha

面向 Vue 3 的自托管行为验证码。默认先做智能检测：环境与访问行为正常的用户无感通过，可疑访问才进入滑动拼图或文字点选。

- **智能优先**：由后端 `/captcha/assess` 决定直接发放一次性 `verification`，还是下发挑战。
- **两种挑战**：`slide`（滑动拼图）与 `words`（文字点选）。
- **答案只存在服务端**：图片、challengeId、TTL、一次性票据全部由后端生成与校验，浏览器只负责上报用户行为。
- **自有协议**：请求 / 响应字段、错误码与流程均由 OpenCaptcha 定义，后端语言无关。
- **完全自研**：Vue 组件、协议、Mock 与 PHP 示例均为本项目实现，MIT 许可。
- **开箱即用的样式**：包内直接发布编译后的 CSS，使用 `--oc-*` CSS 变量定制主题，使用方不需要安装 Tailwind。

> 状态：`0.1.x`，当前仅支持 Vue 3。`1.0.0` 之前 API 可能调整。

## 效果展示

智能验证通过：

![智能验证通过](assets/screenshots/smart.png)

滑动拼图与文字点选：

| 滑动拼图                                  | 文字点选                                  |
| ----------------------------------------- | ----------------------------------------- |
| ![滑动拼图](assets/screenshots/slide.png) | ![文字点选](assets/screenshots/words.png) |

失败时会给出红色状态条，并抖动整个弹窗：

![验证失败](assets/screenshots/failure.png)

## 包结构

| 包                  | 说明                                                   |
| ------------------- | ------------------------------------------------------ |
| `@opencaptcha/vue`  | Vue 3 组件与样式，日常安装这个包即可                   |
| `@opencaptcha/core` | 与框架无关的类型、HTTP provider、assessor              |
| `@opencaptcha/mock` | 仅开发环境使用的 Mock provider / assessor 与程序化背景 |
| `apps/playground`   | 本地开发用的 Vite 演示站，不发布                       |
| `examples/php`      | 最小 PHP 参考后端，不发布                              |

后续会基于 `@opencaptcha/core` 增加 React 适配包。

安装时只会下载对应适配器及其依赖，不会把其他框架的代码带进来：

| 使用场景       | 安装                             | 不会下载                   |
| -------------- | -------------------------------- | -------------------------- |
| Vue 3          | `@opencaptcha/vue`               | React、Mock、PHP/Go/Python |
| React（计划）  | `@opencaptcha/react`             | Vue、Mock                  |
| 本地 Mock 演示 | `pnpm add -D @opencaptcha/mock`  | 生产包中不会包含 Mock      |
| 其他语言       | 各自生态（Composer / Go / PyPI） | npm 包                     |

`@opencaptcha/core` 是唯一共享的运行时依赖，只包含协议类型、HTTP provider 和 assessor；Vue / React 在各自的包里通过 `peerDependencies` 声明框架，互不依赖。仓库里的 PHP 示例只用于演示，不会进入 npm 依赖树。

## 快速开始

```bash
pnpm add @opencaptcha/vue
```

```ts
// main.ts
import '@opencaptcha/vue/style.css' // 先于应用自己的 CSS
import './style.css'
```

包内 CSS 使用独立的 `oc-*` cascade layer；请先导入它，再导入应用自己的 CSS，这样宿主的 Tailwind / 组件样式不会被覆盖。

### 智能验证按钮（推荐）

`OpenCaptchaTrigger` 渲染一个按钮。点击时请求 `/captcha/assess`：返回 `pass` 就直接拿到 `verification`，返回 `challenge` 才打开弹窗。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

const verification = ref('')

function onSuccess(payload: CaptchaSuccessPayload) {
  // 交给登录 / 注册接口，由服务端校验并消费。
  verification.value = payload.verification
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

### 主动弹窗验证

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptcha } from '@opencaptcha/vue'

const captcha = ref<InstanceType<typeof OpenCaptcha> | null>(null)

function open() {
  captcha.value?.show()
}
</script>

<template>
  <button type="button" @click="open">验证</button>

  <OpenCaptcha ref="captcha" mode="pop" captcha-type="slide" @success="onSuccess" />
</template>
```

### 内嵌验证

```vue
<OpenCaptcha mode="fixed" captcha-type="words" @success="onSuccess" />
```

### 组件 API

`<OpenCaptcha>` Props：

| 属性          | 类型                            | 默认值        | 说明                                |
| ------------- | ------------------------------- | ------------- | ----------------------------------- |
| `captchaType` | `'smart' \| 'slide' \| 'words'` | `'smart'`     | `smart` 会自动决定是否下发挑战      |
| `mode`        | `'pop' \| 'fixed'`              | `'pop'`       | 弹窗（Teleport）或内嵌卡片          |
| `width`       | `number`                        | `380`         | 图片宽度（CSS 像素）                |
| `height`      | `number`                        | `190`         | 图片高度，`square` 为 `true` 时忽略 |
| `barHeight`   | `number`                        | `48`          | 滑块条 / 提示条高度                 |
| `square`      | `boolean`                       | `false`       | 是否保持图片区域为正方形            |
| `title`       | `string`                        | `''`          | 覆盖弹窗标题                        |
| `locale`      | `'zh-CN' \| 'zh-TW' \| 'en-US'` | `'zh-CN'`     | 组件语言                            |
| `provider`    | `CaptchaProvider`               | HTTP provider | 自定义取题 / 提交传输               |
| `assessor`    | `CaptchaAssessor`               | HTTP assessor | 自定义智能检测                      |

暴露方法：`show()`、`close()`、`refresh()`。事件：`success`、`error`、`ready`、`close`。

`<OpenCaptchaTrigger>` Props：`provider`、`assessor`、`locale`。事件：`success`、`error`。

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

`words` 请求：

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

```ts
import { setCaptchaLocale } from '@opencaptcha/vue'

setCaptchaLocale('en-US')
```

也可以给组件传 `locale`。内置 `zh-CN`、`zh-TW` 与 `en-US`，模块级语言状态由所有实例共享。

## 本地开发

要求：Node 20+、pnpm 11。

```bash
pnpm install
pnpm dev          # 启动 playground：http://localhost:5173
pnpm build        # 依次构建 core、mock、Vue 包和 playground
pnpm typecheck    # 先构建包，再检查所有 workspace
pnpm format       # prettier
pnpm sync         # 同时推送到 GitHub 与 Gitee
pnpm release      # 校验、构建、推送双远程、发布 npm 并验证
pnpm release:verify
```

`pnpm sync` 需要本机已经配置好两个远程仓库的 Git 凭据：`origin` 指向 GitHub，`gitee` 指向 Gitee。

### 发布与同步

1. 修改 `packages/vue/package.json` 的 `version`（core / mock 有改动时同理）
2. 提交所有改动，保证工作区干净
3. 运行 `pnpm release`

`pnpm release` 会依次执行：

```text
format:check → build → typecheck
→ git push GitHub + Gitee
→ npm publish（自动把 workspace:* 替换成版本号）
→ 验证 npm latest、tarball、GitHub main、Gitee main 完全一致
```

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
packages/mock     Mock provider / assessor、Canvas 程序化背景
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

演示背景全部由 Canvas 程序化生成，不包含外部照片，也不依赖在线图库；新增素材使用 CC0 / 公有领域或自有内容，并记录来源与许可证。

## 协议与实现

OpenCaptcha 的协议、字段、错误码、Vue 组件、Mock 与 PHP 示例均由本项目定义和维护。前端与后端只需要遵守上面的[后端协议](#后端协议)，不依赖额外的验证码 SDK 或托管服务。
