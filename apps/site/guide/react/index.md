---
description: 使用 @opencaptcha/react 在 React 18/19 中接入 OpenCaptcha：类型化 props、事件、ref 方法与 SSR 注意事项。
---

<script setup>
import ReactDemo from '../../components/ReactDemo.vue'
</script>

# React

`@opencaptcha/react` 为 React 18/19 提供类型化组件、事件与 ref 方法，支持七种题型、主题定制与多语言。

## 在线演示

下面是真实的 React 组件，由 `@opencaptcha/react` 渲染；切换题型、拖动、点选或点击智能触发按钮都可以直接互动。

<ReactDemo lang="zh" />

## 安装

```bash
pnpm add @opencaptcha/react
```

React 18 与 19 均可，`react` 作为 peer dependency 由应用提供。

## 智能触发按钮

```tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'
import type { CaptchaSuccessPayload } from '@opencaptcha/react'

export function LoginCaptcha() {
  function onSuccess(payload: CaptchaSuccessPayload) {
    // 交给登录 / 注册接口，由服务端一次性消费
    console.log(payload.verification)
  }

  return <OpenCaptchaTrigger onSuccess={onSuccess} />
}
```

默认使用同源 HTTP provider / assessor。需要自定义时传入 `provider`、`assessor`：

```tsx
import { createHttpAssessor, createHttpProvider } from '@opencaptcha/react'

const provider = createHttpProvider({ baseURL: 'https://api.example.com' })
const assessor = createHttpAssessor({ baseURL: 'https://api.example.com' })

<OpenCaptchaTrigger provider={provider} assessor={assessor} onSuccess={onSuccess} />
```

需要经典复选框样式时使用 `variant="checkbox"`：

```tsx
<OpenCaptchaTrigger variant="checkbox" onSuccess={onSuccess} />
```

## 内嵌、弹窗与无感

```tsx
import { useRef } from 'react'
import { OpenCaptcha, type OpenCaptchaHandle } from '@opencaptcha/react'

export function InlineCaptcha() {
  return (
    <OpenCaptcha
      type="slide"
      mode="inline"
      width={360}
      height={300}
      barHeight={48}
      locale="zh-CN"
      onSuccess={(payload) => console.log(payload.verification)}
    />
  )
}

export function PopupCaptcha() {
  const captcha = useRef<OpenCaptchaHandle>(null)

  return (
    <>
      <button type="button" onClick={() => captcha.current?.show()}>
        验证
      </button>
      <OpenCaptcha ref={captcha} type="smart" mode="popup" />
    </>
  )
}
```

`ref` 暴露 `show()`、`execute()`、`close()`、`refresh()`、`reset()` 与 `element()`。

无感模式下页面不显示验证码，提交前调用 `execute()`，低风险直接返回凭证，高风险时自动弹出挑战：

```tsx
async function submit() {
  const { verification } = await captcha.current!.execute()
  // 把 verification 交给登录 / 注册接口
}

;<OpenCaptcha ref={captcha} mode="invisible" />
```

## 属性

`OpenCaptcha` 与 `OpenCaptchaTrigger` 共享以下属性：

| 属性                  | 类型              | 默认              | 说明                 |
| --------------------- | ----------------- | ----------------- | -------------------- |
| `width`               | `number`          | `360`             | 宽度（CSS 像素）     |
| `height`              | `number`          | `300`             | 图片区域高度         |
| `barHeight`           | `number`          | `48`              | 滑块 / 提示条高度    |
| `square`              | `boolean`         | `false`           | 保持图片区域为正方形 |
| `title`               | `string`          | `''`              | 覆盖标题             |
| `locale`              | `string`          | 全局默认          | 本实例语言           |
| `theme`               | `'dark'`          | 跟随 `.dark` 祖先 | 强制暗色             |
| `provider`            | `CaptchaProvider` | HTTP provider     | 自定义取题 / 提交    |
| `assessor`            | `CaptchaAssessor` | HTTP assessor     | 自定义智能检测       |
| `i18n`                | `CaptchaI18n`     | `undefined`       | 显式 i18n 实例       |
| `className` / `style` | —                 | —                 | 传给外层容器         |

`OpenCaptcha` 额外支持：

| 属性        | 类型                                                                                     | 默认       | 说明                            |
| ----------- | ---------------------------------------------------------------------------------------- | ---------- | ------------------------------- |
| `type`      | `'smart' \| 'slide' \| 'words' \| 'icon' \| 'sentence' \| 'rotate' \| 'concat' \| 'pow'` | `'smart'`  | 题型                            |
| `mode`      | `'inline' \| 'popup' \| 'invisible'`                                                     | `'inline'` | 内嵌卡片、受控弹窗或无感模式    |
| `onSuccess` | `(payload) => void`                                                                      | —          | `{ verification, trackPoints }` |
| `onError`   | `(payload) => void`                                                                      | —          | `{ message }`                   |
| `onReady`   | `() => void`                                                                             | —          | 挑战就绪                        |
| `onClose`   | `() => void`                                                                             | —          | 弹窗关闭                        |

`OpenCaptchaTrigger` 额外支持 `variant`（`'button' | 'checkbox'`）、`onSuccess` 与 `onError`。

## SSR 与 Next.js

组件支持在 Next.js App Router 与服务端渲染项目中使用：

- 组件已标记 `'use client'`，可直接作为客户端组件使用。
- 如果在服务端组件中封装，请在客户端模块中渲染 `<OpenCaptcha>`。

## 主题

与 Vue / Elements 使用同一套 `--oc-*` 变量：

```css
.oc-captcha-theme {
  --oc-primary: #0d9488;
  --oc-radius: 10px;
}
```

```tsx
<OpenCaptcha className="oc-captcha-theme" type="words" />
```

暗色模式使用 `theme="dark"` 或放在 `.dark` 祖先下。

## 注意

- 后端仍需实现协议并校验答案；前端组件不是安全边界。
- 需要 React 18 及以上；本项目在 React 19 下验证。
