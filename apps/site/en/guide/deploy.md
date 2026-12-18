---
description: 'Deploy the OpenCaptcha frontend component and backend protocol.'
---

# Deploy

OpenCaptcha has two parts: the **frontend component** and the **backend protocol implementation**.

## Frontend

The frontend packages (React / Vue 3 / plain HTML) build to static assets.

```bash
pnpm add @opencaptcha/react
```

```ts
import { OpenCaptchaTrigger } from '@opencaptcha/react'
```

Build it like any React project with Vite / Next.js / your static host. The component has no Node runtime requirement and does not require a specific CSS framework.

## Backend

Implement `/captcha/assess`, `/captcha/challenge`, `/captcha/answer`, and consume `/captcha/verify` in your business endpoint.

References:

- `examples/php`: minimal PHP backend for local integration.
- Production: store challenges and verifications in Redis / KV / a database and consume atomically.
- Image answers must stay server-side; never put them in `/captcha/challenge` responses.
- Rate-limit assessment, challenge, answer and business verification separately.

## Static site (this showcase)

The showcase lives in `apps/site`:

```bash
pnpm install
pnpm build:site
```

Output: `apps/site/.vitepress/dist`.

Deploy to any static host: Cloudflare Pages, GitHub Pages, Gitee Pages, Netlify, Vercel, Nginx or object storage.
Cloudflare Pages build settings and `_headers` are documented in `apps/site/README.md`. Replace `SITE_URL` and the sitemap URL in `robots.txt` before launch.

## Demo vs production

The online demo uses `@opencaptcha/mock` in the browser. It is not a production security boundary. Use a real backend, shared storage and rate limits in production.
