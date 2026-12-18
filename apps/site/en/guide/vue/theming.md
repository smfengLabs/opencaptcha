---
description: 'Customize OpenCaptcha with CSS variables and dark mode.'
---

# Theming

The component ships compiled CSS in `@opencaptcha/vue/style.css` and uses isolated `oc-*` cascade layers. No Tailwind setup is required.

## Import order

```ts
import '@opencaptcha/vue/style.css' // first
import './style.css' // second
```

Import the package CSS before your own styles so your Tailwind or global styles keep priority.

## CSS variables

Override on `:root`, a wrapper or `.oc-root`:

| Variable                  | Default   | Purpose                 |
| ------------------------- | --------- | ----------------------- |
| `--oc-background`         | `#ffffff` | Page / image background |
| `--oc-foreground`         | `#0f172a` | Main text               |
| `--oc-card`               | `#ffffff` | Card and bar            |
| `--oc-card-foreground`    | `#0f172a` | Card text               |
| `--oc-primary`            | `#2563eb` | Primary / active        |
| `--oc-primary-foreground` | `#ffffff` | Text on primary         |
| `--oc-muted`              | `#f1f5f9` | Image placeholder       |
| `--oc-muted-foreground`   | `#64748b` | Secondary text          |
| `--oc-border`             | `#e2e8f0` | Borders                 |
| `--oc-input`              | `#e2e8f0` | Input borders           |
| `--oc-ring`               | `#2563eb` | Focus ring              |
| `--oc-destructive`        | `#dc2626` | Failure state           |
| `--oc-radius`             | `0.5rem`  | Radius                  |

## Dark mode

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

## Scoped theme

```vue
<div style="--oc-primary: #0d9488; --oc-radius: 10px">
  <OpenCaptcha captcha-type="slide" />
</div>
```

All component styles are scoped under `.oc-root`; the package intentionally omits Tailwind's global preflight and will not reset the host page.
