# @opencaptcha/mock

Development-only mock provider and assessor for
[OpenCaptcha](https://github.com/smfengLabs/opencaptcha). Give it an asset base
URL and it reuses the
[`@opencaptcha/assets`](https://www.npmjs.com/package/@opencaptcha/assets)
photos and icons; otherwise it falls back to built-in canvas scenes.

```bash
pnpm add -D @opencaptcha/mock
```

```ts
import { assessMockCaptcha, createMockCaptchaProvider } from '@opencaptcha/mock'

const provider = createMockCaptchaProvider({
  // Any URL that serves the assets package `resources/` folder.
  assetsBaseUrl: '/gallery',
})
const assessor = assessMockCaptcha
```

`assetsBaseUrl` should point at a folder that contains `manifest.json`,
`backgrounds/` and `icons/`. The showcase serves it from `/gallery`; you can
copy `node_modules/@opencaptcha/assets/resources` into your own `public`
directory. Omit it to keep everything procedural.

Do not use this package in production. It is a demo, not a security boundary.

MIT
