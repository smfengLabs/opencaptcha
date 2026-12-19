---
description: 'OpenCaptcha 组件的 Props、事件、方法与自定义传输。'
---

# 组件 API

OpenCaptcha 提供两个组件：`OpenCaptchaTrigger`（推荐的智能按钮）和 `OpenCaptcha`（弹窗 / 内嵌卡片）。

## 安装

```bash
pnpm add @opencaptcha/vue
```

```ts
// main.ts
import '@opencaptcha/vue/style.css' // 先于应用自己的 CSS
import './style.css'
```

## OpenCaptchaTrigger

```vue
<script setup lang="ts">
import { OpenCaptchaTrigger, type CaptchaSuccessPayload } from '@opencaptcha/vue'

function onSuccess(payload: CaptchaSuccessPayload) {
  // 交给登录 / 注册接口，由服务端校验并消费。
  console.log(payload.verification)
}
</script>

<template>
  <OpenCaptchaTrigger @success="onSuccess" />
</template>
```

| Prop       | 类型                     | 默认值        | 说明                  |
| ---------- | ------------------------ | ------------- | --------------------- |
| `variant`  | `'button' \| 'checkbox'` | `'button'`    | 按钮或复选框样式      |
| `provider` | `CaptchaProvider`        | HTTP provider | 自定义取题 / 提交传输 |
| `assessor` | `CaptchaAssessor`        | HTTP assessor | 自定义智能检测        |
| `locale`   | `string`                 | 全局默认      | 本实例语言            |
| `i18n`     | `CaptchaI18n`            | `undefined`   | 显式国际化实例        |

事件：`success`、`error`。

## OpenCaptcha

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptcha } from '@opencaptcha/vue'

const captcha = ref<InstanceType<typeof OpenCaptcha> | null>(null)
</script>

<template>
  <button type="button" @click="captcha?.show()">验证</button>
  <OpenCaptcha ref="captcha" mode="popup" captcha-type="slide" @success="onSuccess" />
</template>
```

| Prop          | 类型                                                                                     | 默认值        | 说明                                |
| ------------- | ---------------------------------------------------------------------------------------- | ------------- | ----------------------------------- |
| `captchaType` | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`     | 题型或智能模式                      |
| `mode`        | `'inline' \| 'popup' \| 'invisible'`                                                     | `'popup'`     | 内嵌、弹窗或无感模式                |
| `width`       | `number`                                                                                 | `360`         | 图片宽度                            |
| `height`      | `number`                                                                                 | `300`         | 图片高度，`square` 为 `true` 时忽略 |
| `barHeight`   | `number`                                                                                 | `48`          | 滑块条 / 提示条高度                 |
| `square`      | `boolean`                                                                                | `false`       | 保持图片区域为正方形                |
| `title`       | `string`                                                                                 | `''`          | 覆盖弹窗标题                        |
| `locale`      | `string`                                                                                 | 全局默认      | 本实例语言                          |
| `i18n`        | `CaptchaI18n`                                                                            | `undefined`   | 显式国际化实例                      |
| `provider`    | `CaptchaProvider`                                                                        | HTTP provider | 自定义传输                          |
| `assessor`    | `CaptchaAssessor`                                                                        | HTTP assessor | 自定义智能检测                      |

事件：`success`、`error`、`ready`、`close`。

暴露方法：`show()`、`execute()`、`close()`、`refresh()`、`reset()`。`mode="fixed"` / `mode="pop"` 仍兼容旧代码。

## 自定义传输

后端不在同源时：

```ts
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/vue'

const baseURL = 'https://api.example.com'
const provider = createHttpProvider({ baseURL })
const assessor = createHttpAssessor({ baseURL })
```

```vue
<OpenCaptchaTrigger :provider="provider" :assessor="assessor" />
```

也可以替换成 WebSocket、RPC、带签名的请求封装，只要返回同样的数据结构。

## 事件负载

```ts
interface CaptchaSuccessPayload {
  verification: string
  trackPoints: number
}

interface CaptchaErrorPayload {
  message: string
}
```

`verification` 必须交给业务接口消费，不能只在浏览器里判断。

## 体积参考

以下是当前版本构建产物的实测值（gzip / Brotli）：

| 包                      | gzip    | Brotli  | 说明                                 |
| ----------------------- | ------- | ------- | ------------------------------------ |
| `@opencaptcha/vue`      | 16.1 kB | 14.0 kB | JS + CSS                             |
| `@opencaptcha/react`    | 19.6 kB | 17.0 kB | 适配层 + core + elements，不含 React |
| `@opencaptcha/elements` | 18.4 kB | 15.9 kB | 浏览器直接引入版本                   |

React 与 Vue 运行时本身不计入；不同版本体积可能略有变化。
