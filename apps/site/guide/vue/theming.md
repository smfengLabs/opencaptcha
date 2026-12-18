---
description: '使用 CSS 变量、暗色模式和局部主题定制 OpenCaptcha。'
---

# 主题

组件样式打包在 `@opencaptcha/vue/style.css` 中，使用独立的 `oc-*` cascade layer。使用方不需要安装 Tailwind。

## 引入顺序

```ts
import '@opencaptcha/vue/style.css' // 先
import './style.css' // 后
```

先导入包内 CSS，再导入应用自己的 CSS，宿主的 Tailwind / 组件样式会保持更高优先级。

## CSS 变量

在 `:root`、外层容器或 `.oc-root` 上覆盖：

| 变量                      | 默认值    | 用途            |
| ------------------------- | --------- | --------------- |
| `--oc-background`         | `#ffffff` | 页面 / 图片底色 |
| `--oc-foreground`         | `#0f172a` | 主文字          |
| `--oc-card`               | `#ffffff` | 卡片与底栏      |
| `--oc-card-foreground`    | `#0f172a` | 卡片文字        |
| `--oc-primary`            | `#2563eb` | 主色、激活态    |
| `--oc-primary-foreground` | `#ffffff` | 主色上的文字    |
| `--oc-muted`              | `#f1f5f9` | 图片占位        |
| `--oc-muted-foreground`   | `#64748b` | 次要文字        |
| `--oc-border`             | `#e2e8f0` | 边框            |
| `--oc-input`              | `#e2e8f0` | 输入框边框      |
| `--oc-ring`               | `#2563eb` | 焦点环          |
| `--oc-destructive`        | `#dc2626` | 失败态          |
| `--oc-radius`             | `0.5rem`  | 圆角            |

## 暗色模式

使用标准的 `.dark` 类：

```css
.dark {
  --oc-background: #0b1120;
  --oc-foreground: #e2e8f0;
  --oc-card: #111827;
  --oc-card-foreground: #e2e8f0;
  --oc-muted: #1f2937;
  --oc-muted-foreground: #94a3b8;
  --oc-border: #1f2937;
  --oc-input: #1f2937;
  --oc-primary: #38bdf8;
  --oc-ring: #38bdf8;
}
```

## 局部主题

只给某个实例换色：

```vue
<div style="--oc-primary: #0d9488; --oc-radius: 10px">
  <OpenCaptcha captcha-type="slide" />
</div>
```

组件样式全部限制在 `.oc-root` 下，并且刻意没有引入 Tailwind 的全局 preflight，不会重置宿主页面。

## 渐变与字体

标题、按钮和代码块都属于宿主页面，可以自由使用应用自己的字体与设计系统。验证码内部只继承 `font-family: inherit`，不会强制字体。
