# @opencaptcha/core

Framework-agnostic runtime shared by OpenCaptcha adapters: HTTP helpers, i18n, types and shared UI utilities.

```bash
pnpm add @opencaptcha/core
```

```ts
import { createHttpProvider, createHttpAssessor } from '@opencaptcha/core'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })
```

Most projects should install a framework package instead:

```bash
pnpm add @opencaptcha/react
# or @opencaptcha/vue / @opencaptcha/elements
```

MIT
