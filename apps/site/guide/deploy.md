---
description: '部署 OpenCaptcha 前端组件与后端服务。'
---

# 部署

OpenCaptcha 由两部分组成：**前端组件**和**后端服务**。

## 前端

前端包（React / Vue 3 / 原生 HTML）构建后就是静态资源：

```bash
pnpm add @opencaptcha/react
```

```ts
import { OpenCaptchaTrigger } from '@opencaptcha/react'
```

可以用 Vite、Next.js 或任意静态托管部署，组件不依赖 Node 运行时，也不要求特定的 CSS 框架。后端与页面不同源时，按[自定义与扩展](/extend/)配置后端地址。

## 后端

后端需要实现 `/captcha/assess`、`/captcha/challenge`、`/captcha/answer`，并在业务接口中消费 `/captcha/verify`。`examples/php` 提供了可运行的参考实现。

生产环境建议：

- 使用共享存储保存挑战与验证票据，并使用原子消费。
- 答案只保存在服务端，不要放进题目响应或日志。
- 对智能检测、取题、提交答案与业务验证分别限流。
- 页面与接口都启用 HTTPS，配置合理的 CSP、CORS 与请求体大小限制。
- 多实例部署时，确保所有实例共享同一份挑战与票据状态。

## 上线前检查

- 使用真实后端校验答案，不要在前端判断验证结果。
- 确认生产接口地址与跨域配置正确。
- 检查 `verification` 只能被业务接口消费一次。
- 确认登录 / 注册等业务接口已做好限流与 CSRF 防护。
