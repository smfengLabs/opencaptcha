---
description: 'Extend OpenCaptcha with new challenge types, locales and framework adapters.'
---

# Extension guide

OpenCaptcha splits protocol, session, i18n and renderers into separate layers. Adding a challenge type, locale or framework adapter does not require changing the core flow.

## Add a challenge type

### 1. Define the protocol type

```ts
import type { CaptchaChallengeBase } from '@opencaptcha/core'

export interface TextChallenge extends CaptchaChallengeBase {
  type: 'text'
  question: string
}

declare module '@opencaptcha/core' {
  interface CaptchaChallengeMap {
    text: TextChallenge
  }
  interface CaptchaAnswerMap {
    text: { answer: string }
  }
}
```

### 2. Register a descriptor

```ts
import { registerChallenge } from '@opencaptcha/core'

registerChallenge({
  type: 'text',
  board: 'text',
  needsTrack: false,
  interactive: true,
  answerSchema: 'text',
  titleKey: 'captcha.textTitle',
  promptKey: 'captcha.textPrompt',
})
```

### 3. Register a renderer

```ts
import { registerCaptchaRenderer } from '@opencaptcha/vue'
import TextRenderer from './TextRenderer.vue'

registerCaptchaRenderer('text', TextRenderer)
```

Every renderer receives `challenge`, `width`, `height`, `barHeight`, `status` and `disabled`, and emits `ready`, `submit` and `error`.

### 4. Implement the backend and copy

Implement `/captcha/challenge` and `/captcha/answer`, then register copy:

```ts
import { registerCaptchaLocale } from '@opencaptcha/vue'

registerCaptchaLocale('en-US', {
  'captcha.textTitle': 'Text verification',
  'captcha.textPrompt': 'Type what you see',
})
```

## Add a locale

```ts
import { registerCaptchaLocale, setCaptchaLocale } from '@opencaptcha/vue'

registerCaptchaLocale('ja-JP', {
  'captcha.trigger': '認証を開始',
  'captcha.success': '認証済み',
})

setCaptchaLocale('ja-JP')
```

Per-instance locale:

```vue
<OpenCaptcha locale="ja-JP" />
<OpenCaptcha :i18n="myI18n" />
```

Missing keys fall back through `locale → fallback → zh-CN → key`.

## Add a framework adapter

`@opencaptcha/core` has no framework dependency:

1. `createCaptchaSession` manages assess / challenge / answer / retry / auto-close.
2. Subscribe with `session.subscribe` and forward `success` / `error` / `ready` / `close`.
3. Read titles and metadata with `getChallengeDescriptor(type)`.
4. Implement renderers for the target framework and register them.
5. Reuse `createCaptchaI18n` / `registerCaptchaLocale`.

```ts
import { createCaptchaSession } from '@opencaptcha/core'

const session = createCaptchaSession({
  getProvider: () => provider,
  getAssessor: () => assessor,
  getMode: () => 'smart',
  clientId,
  t: (key, params) => i18n.t(key, params),
  autoCloseMs: () => 900,
  retryDelayMs: 1000,
})

session.on('success', ({ verification }) => {
  // consume server-side
})

await session.refresh()
```

React can bind state with `useSyncExternalStore(session.subscribe, session.getState)`. Vue ships `useCaptchaSessionState`.
