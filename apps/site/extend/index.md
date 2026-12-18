---
description: '扩展 OpenCaptcha：新增题型、语言与框架适配。'
---

# 扩展指南

OpenCaptcha 把「协议、状态机、i18n、渲染器」拆成独立层。新增题型、语言或框架适配都不需要改核心流程。

## 新增题型

题型 = 描述符 + 渲染器 + 服务端实现。

### 1. 定义协议类型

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

### 2. 注册描述符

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

### 3. 注册渲染器

```ts
import { registerCaptchaRenderer } from '@opencaptcha/vue'
import TextRenderer from './TextRenderer.vue'

registerCaptchaRenderer('text', TextRenderer)
```

渲染器统一接收 `challenge`、`width`、`height`、`barHeight`、`status`、`disabled`，并触发 `ready`、`submit`、`error`。

### 4. 服务端与文案

实现 `/captcha/challenge` 与 `/captcha/answer`，并用 `registerCaptchaLocale` 补充文案：

```ts
import { registerCaptchaLocale } from '@opencaptcha/vue'

registerCaptchaLocale('zh-CN', {
  'captcha.textTitle': '文字输入验证',
  'captcha.textPrompt': '请输入看到的内容',
})
```

## 新增语言

```ts
import { registerCaptchaLocale, setCaptchaLocale } from '@opencaptcha/vue'

registerCaptchaLocale('ja-JP', {
  'captcha.trigger': '認証を開始',
  'captcha.success': '認証済み',
})

setCaptchaLocale('ja-JP')
```

也可以只给单个实例设置：

```vue
<OpenCaptcha locale="ja-JP" />
<OpenCaptcha :i18n="myI18n" />
```

未提供的 key 会按 `locale → fallback → zh-CN → key` 回退。

## 新增框架适配

`@opencaptcha/core` 不依赖任何框架：

1. `createCaptchaSession` 管理 assess / challenge / answer / 重试 / 自动关闭。
2. 订阅 `session.subscribe` 渲染 UI，转发 `success` / `error` / `ready` / `close`。
3. 用 `getChallengeDescriptor(type)` 取标题与题型元数据。
4. 为每种题型实现该框架的渲染器并注册。
5. 复用 `createCaptchaI18n` / `registerCaptchaLocale`。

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
  // 交给业务接口消费
})

await session.refresh()
```

React 可以用 `useSyncExternalStore(session.subscribe, session.getState)` 绑定状态；Vue 已封装为 `useCaptchaSessionState`。

## 扩展点一览

| 扩展点       | API                                                                        |
| ------------ | -------------------------------------------------------------------------- |
| 题型描述符   | `registerChallenge` / `getChallengeDescriptor` / `listChallengeTypes`      |
| 协议类型     | `declare module '@opencaptcha/core' { interface CaptchaChallengeMap ... }` |
| Vue 渲染器   | `registerCaptchaRenderer` / `getCaptchaRenderer`                           |
| 语言         | `registerCaptchaLocale` / `createCaptchaI18n`                              |
| 全局默认语言 | `setCaptchaLocale`                                                         |
| 状态机       | `createCaptchaSession`                                                     |
| Vue 状态绑定 | `useCaptchaSessionState`                                                   |
| 实例级 i18n  | `locale` prop / `i18n` prop / `provideCaptchaI18n`                         |
