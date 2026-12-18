---
description: '部署 OpenCaptcha 前端组件与后端协议实现。'
---

# 部署

OpenCaptcha 由两部分组成：**前端组件**和**后端协议实现**。

## 前端

前端包（React / Vue 3 / 原生 HTML）构建后就是静态资源。

```bash
pnpm add @opencaptcha/react
```

```ts
import { OpenCaptchaTrigger } from '@opencaptcha/react'
```

如果使用 Vite / Next.js / 任意静态托管，按正常 React 项目构建即可。组件不依赖 Node 运行时，也不要求特定的 CSS 框架。

## 后端

后端需要实现 `/captcha/assess`、`/captcha/challenge`、`/captcha/answer`，并在业务接口消费 `/captcha/verify`。

参考实现：

- `examples/php`：最小 PHP 后端，适合本地联调。
- 生产环境建议使用 Redis / KV / 数据库保存 challenge 与 verification，并使用原子消费。
- 图片挑战的答案必须保存在服务端；不要放进 `/captcha/challenge` 响应。
- 对取题、提交答案、智能检测和业务验证分别限流。

## 静态站点（本展示站）

本仓库的展示站位于 `apps/site`：

```bash
pnpm install
pnpm build:site
```

产物：`apps/site/.vitepress/dist`。

可以部署到任意静态托管：

- Cloudflare Pages
- GitHub Pages
- Gitee Pages
- Netlify / Vercel
- Nginx / 对象存储

Cloudflare Pages 的构建参数与 `_headers` 见 `apps/site/README.md`。部署前记得替换 `SITE_URL` 和 `robots.txt` 里的 sitemap 地址。

## 演示与生产

在线演示使用 `@opencaptcha/mock` 在浏览器本地生成挑战，不依赖后端，也不代表生产安全边界。生产环境请接入真实后端、共享存储和限流。
