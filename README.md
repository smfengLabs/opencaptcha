# OpenCaptcha

面向 Vue 3 的自托管行为验证码。默认先做智能检测：环境与访问行为正常的用户无感通过，可疑访问才进入滑动拼图或文字点选。

- **智能优先**：由后端 `/captcha/assess` 决定直接发放一次性 `verification`，还是下发挑战。
- **两种挑战**：`slide`（滑动拼图）与 `words`（文字点选）。
- **答案只存在服务端**：图片、challengeId、TTL、一次性票据全部由后端生成与校验，浏览器只负责上报用户行为。
- **自有协议**：不使用任何第三方验证码服务的字段名或信封；后端语言无关。
- **完全自有实现**：不包含任何第三方验证码源码或品牌，MIT 许可。
- **开箱即用的样式**：包内直接发布编译后的 CSS，使用 `--oc-*` CSS 变量定制主题，使用方不需要安装 Tailwind。

> 状态：`0.1.0`，当前仅支持 Vue 3。`1.0.0` 之前 API 可能调整。

## 包结构

| 包                  | 说明                                                   |
| ------------------- | ------------------------------------------------------ |
| `opencaptcha`       | Vue 3 组件与样式，日常安装这个包即可                   |
| `@opencaptcha/core` | 与框架无关的类型、HTTP provider、assessor              |
| `@opencaptcha/mock` | 仅开发环境使用的 Mock provider / assessor 与程序化背景 |
| `apps/playground`   | 本地开发用的 Vite 演示站，不发布                       |
| `examples/php`      | 最小 PHP 参考后端，不发布                              |

后续会基于 `@opencaptcha/core` 增加 React 适配包。

## 快速开始

```bash
pnpm add opencaptcha
```

```ts
// main.ts
import 'opencaptcha/style.css'
```

### 智能验证按钮（推荐）

`OpenCaptchaTrigger` 渲染一个按钮。点击时请求 `/captcha/assess`：返回 `pass` 就直接拿到 `verification`，返回 `challenge` 才打开弹窗。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from 'opencaptcha'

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
import { OpenCaptcha } from 'opencaptcha'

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
| `locale`      | `'zh-CN' \| 'en-US'`            | `'zh-CN'`     | 组件语言                            |
| `provider`    | `CaptchaProvider`               | HTTP provider | 自定义取题 / 提交传输               |
| `assessor`    | `CaptchaAssessor`               | HTTP assessor | 自定义智能检测                      |

暴露方法：`show()`、`close()`、`refresh()`。事件：`success`、`error`、`ready`、`close`。

`<OpenCaptchaTrigger>` Props：`provider`、`assessor`、`locale`。事件：`success`、`error`。

## 后端协议

默认 provider 会向同源地址发送 JSON 请求。最小接口约定：

| 接口                      | 作用                                    |
| ------------------------- | --------------------------------------- |
| `POST /captcha/assess`    | 返回 `pass` + verification，或挑战类型  |
| `POST /captcha/challenge` | 下发图片、challengeId 与 TTL            |
| `POST /captcha/answer`    | 校验答案与轨迹，签发一次性 verification |
| `POST /captcha/verify`    | 业务接口消费 verification（示例）       |

成功信封：

```json
{ "ok": true, "data": { "verification": "v_..." } }
```

失败信封：

```json
{ "ok": false, "error": { "code": "captcha.invalid", "message": "..." } }
```

完整的请求 / 响应字段见 [docs/protocol.md](docs/protocol.md)，实现清单见 [docs/backend.md](docs/backend.md)。可运行的 PHP 示例在 [examples/php](examples/php/README.md)。

后端不在同源时：

```ts
import { createHttpAssessor, createHttpProvider } from 'opencaptcha'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

```vue
<OpenCaptchaTrigger :provider="provider" :assessor="assessor" />
```

`provider` / `assessor` 也可以替换成 WebSocket、RPC、带签名的请求封装等，只要返回同样的数据结构即可。

## 主题

只需要引入一次 `opencaptcha/style.css`。在 `:root`、外层容器或 `.oc-root` 上覆盖变量：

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
import { setCaptchaLocale } from 'opencaptcha'

setCaptchaLocale('en-US')
```

也可以给组件传 `locale`。内置 `zh-CN` 与 `en-US`，模块级语言状态由所有实例共享。

## 本地开发

要求：Node 20+、pnpm 11。

```bash
pnpm install
pnpm dev          # 启动 playground：http://localhost:5173
pnpm build        # 依次构建 core、mock、Vue 包和 playground
pnpm typecheck    # 先构建包，再检查所有 workspace
pnpm format       # prettier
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
docs              协议、后端、安全、素材说明
```

## 安全边界

浏览器验证码只能提高攻击成本，不能作为安全边界。有能力的脚本可以直接识别图片或重放请求，因此：

- `challengeId` 与 `verification` 必须短时效、一次性；
- challenge 绑定 `clientId`、挑战类型和答案；
- `verification` 在登录 / 注册接口中只能消费一次；
- 对 `/captcha/challenge`、`/captcha/answer`、`/captcha/assess` 按 IP 与账号限流；
- 服务端校验拖动轨迹，拒绝瞬移、匀速等机器特征；
- 不要把答案放进 `/captcha/challenge` 的响应或日志。

上线前请阅读 [docs/security.md](docs/security.md)。

## 协议独立性

OpenCaptcha 使用自己的请求 / 响应字段（`ok`、`data`、`challengeId`、`verification` 等），不包含也不依赖任何第三方验证码服务的协议或代码。如果需要对接旧的第三方服务，可以单独实现一个 `CaptchaProvider` 适配层，把字段互转；核心包不会内置这类适配。
