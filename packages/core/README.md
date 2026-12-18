# @opencaptcha/core

Framework-agnostic core for [OpenCaptcha](https://github.com/smfengLabs/opencaptcha):
protocol types, headless captcha session, i18n, challenge registry, HTTP provider
and smart assessor.

```bash
pnpm add @opencaptcha/core
```

```ts
import { createHttpProvider, createHttpAssessor } from '@opencaptcha/core'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

Most projects only need the Vue package:

```bash
pnpm add @opencaptcha/vue
```

MIT
