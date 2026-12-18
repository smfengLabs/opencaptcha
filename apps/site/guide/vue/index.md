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

包内 CSS 使用独立的 `oc-*` cascade layer。请先导入它，再导入应用自己的 CSS，这样宿主的 Tailwind / 组件样式不会被覆盖。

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

## 内嵌与弹窗

```vue
<OpenCaptcha mode="fixed" captcha-type="words" @success="onSuccess" />
```

```vue
<OpenCaptcha ref="captcha" mode="pop" captcha-type="slide" @success="onSuccess" />
```

暴露方法：`show()`、`close()`、`refresh()`。事件：`success`、`error`、`ready`、`close`。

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
- [安全模型](/guide/security)：TTL、一次性票据、原子消费、限流与轨迹校验。
- [扩展指南](/extend/)：新增题型、语言与框架适配。
