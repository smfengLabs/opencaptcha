---
description: 'Deploy the OpenCaptcha frontend component and backend service.'
---

# Deploy

OpenCaptcha has two parts: the **frontend component** and the **backend service**.

## Frontend

The frontend packages (React / Vue 3 / plain HTML) build to static assets:

```bash
pnpm add @opencaptcha/react
```

```ts
import { OpenCaptchaTrigger } from '@opencaptcha/react'
```

Deploy it with Vite, Next.js or any static host. The component has no Node runtime requirement and does not require a specific CSS framework. When the backend is on another origin, configure the backend URL as described in [Customize and extend](/en/extend/).

## Backend

Implement `/captcha/assess`, `/captcha/challenge`, `/captcha/answer`, and consume `/captcha/verify` in your business endpoint. `examples/php` provides a runnable reference implementation.

For production:

- Store challenges and verification tickets in shared storage and consume them atomically.
- Keep answers server-side; never include them in challenge responses or logs.
- Rate-limit assessment, challenge, answer and business verification separately.
- Serve pages and endpoints over HTTPS with sensible CSP, CORS and request-size limits.
- In multi-instance deployments, make sure all instances share the same challenge and ticket state.

## Pre-launch checklist

- Validate answers on your real backend; never decide verification in the browser.
- Confirm production endpoint URLs and cross-origin settings.
- Check that `verification` can be consumed only once by your business endpoint.
- Make sure login / register endpoints have rate limits and CSRF protection.
