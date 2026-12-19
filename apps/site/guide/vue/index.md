---
description: '在 Vue 3 中安装和接入 OpenCaptcha 行为验证码。'
---

# 快速开始

OpenCaptcha 是面向 React、Vue 3 与原生 HTML 的自托管行为验证码。本文以 Vue 3 为例。默认先做智能检测：环境与访问行为正常的用户无感通过，可疑访问才进入滑动、点选、旋转等挑战。

## 安装

```bash
pnpm add @opencaptcha/vue
```

```ts
// main.ts
import '@opencaptcha/vue/style.css' // 先于应用自己的 CSS
import './style.css'
```

请先导入组件样式，再导入应用自己的 CSS，避免宿主项目的样式被覆盖。

## 智能验证按钮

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

点击按钮时会请求 `/captcha/assess`：返回 `pass` 就直接拿到 `verification`，返回 `challenge` 才打开弹窗。

需要经典复选框样式时使用 `variant="checkbox"`：

```vue
<OpenCaptchaTrigger variant="checkbox" @success="onSuccess" />
```

## 内嵌、弹窗与无感

```vue
<OpenCaptcha mode="inline" captcha-type="words" @success="onSuccess" />
```

```vue
<OpenCaptcha ref="captcha" mode="popup" captcha-type="slide" @success="onSuccess" />
```

`mode="fixed"` / `mode="pop"` 仍作为旧版别名兼容。

无感模式下页面不显示验证码，提交前调用 `execute()`，低风险直接返回凭证，高风险时自动弹出挑战：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { OpenCaptcha, type CaptchaSuccessPayload } from '@opencaptcha/vue'

const captcha = ref<InstanceType<typeof OpenCaptcha> | null>(null)

async function submit() {
  const payload: CaptchaSuccessPayload | undefined = await captcha.value?.execute()
  // 交给登录 / 注册接口
}
</script>

<template>
  <OpenCaptcha ref="captcha" mode="invisible" />
</template>
```

暴露方法：`show()`、`execute()`、`close()`、`refresh()`、`reset()`。事件：`success`、`error`、`ready`、`close`。

## 接入自己的后端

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

## 下一步

- [后端协议](/guide/backend)：assess / challenge / answer / verify 的完整字段。
- [安全建议](/guide/security)：一次性票据、原子消费、限流与轨迹校验。
- [自定义与扩展](/extend/)：后端地址、主题、多语言与其他框架接入。
