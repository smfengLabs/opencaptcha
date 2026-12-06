# @opencaptcha/mock

Development-only mock provider and assessor for
[OpenCaptcha](https://github.com/smfengLabs/opencaptcha). It generates
procedural backgrounds on a canvas and implements the same protocol as a real
backend.

```bash
pnpm add -D @opencaptcha/mock
```

```ts
import { assessMockCaptcha, createMockCaptchaProvider } from '@opencaptcha/mock'

const provider = createMockCaptchaProvider()
const assessor = assessMockCaptcha
```

Do not use this package in production. It is a demo, not a security boundary.

MIT
