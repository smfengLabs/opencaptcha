# @opencaptcha/site

OpenCaptcha 的形象展示站与文档站，使用 VitePress + Vue 3 构建，并在文档里用 `@vitejs/plugin-react` 挂载真实 React 演示。

## 本地开发

```bash
pnpm install
pnpm dev:site
```

默认地址：`http://localhost:5173`（如果端口被占用，VitePress 会提示实际地址）。

## 构建

```bash
pnpm build:site
```

产物在 `apps/site/.vitepress/dist`。

## 演示数据

M1 的在线演示使用 `@opencaptcha/mock` 在浏览器本地生成，不依赖后端。  
M3 会接入 Cloudflare Workers 演示 API（KV + R2），协议保持一致。

## Cloudflare Pages

### 方式一：Git 集成

在 Cloudflare Pages 中连接仓库，使用：

| 配置                   | 值                                      |
| ---------------------- | --------------------------------------- |
| Framework preset       | None                                    |
| Build command          | `pnpm --filter @opencaptcha/site build` |
| Build output directory | `apps/site/.vitepress/dist`             |
| Root directory         | 仓库根目录                              |
| Node version           | 20                                      |

### 方式二：GitHub Actions

工作流：`.github/workflows/deploy-site.yml`。需要在仓库 Secrets 中配置：

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

项目名：`opencaptcha-site`。

### 域名与 SEO

上线前设置 `SITE_URL`（Cloudflare Pages → Settings → Environment variables）：

```text
SITE_URL=https://your-domain.com
```

构建时会自动生成：

- `sitemap.xml`
- `robots.txt`（包含 sitemap 地址）
- 每页 canonical、`hreflang`（zh-CN / en-US）
- `og:url`、`og:title`、`og:description`
- 首页 JSON-LD（SoftwareApplication）

还需要：

- 替换 `apps/site/.vitepress/config.ts` 里的站点描述
- `_headers` 中的 CSP 如需接入外部 API，补充 `connect-src`
- `og.png` / `og-zh.png` 已内置；替换品牌图时直接覆盖 `public/` 下的文件

## 结构

```
apps/site
├── .vitepress/
│   ├── config.ts          # 导航、侧边栏、中英双语、SEO、Vite 别名
│   └── theme/
│       ├── Layout.vue     # 注入框架切换器
│       └── custom.css     # 品牌样式、动效、暗色 token
├── components/
│   ├── HomePage.vue       # 首页
│   ├── DemoPage.vue       # 在线演示
│   ├── DocsIndex.vue      # 文档首页
│   ├── FrameworkSwitcher.vue # 多框架文档下拉
│   ├── CaptchaDemo.vue    # 可切换题型的 Vue 演示卡片
│   ├── ElementsDemo.vue   # 原生 Web Components 演示
│   ├── ReactDemo.vue      # 挂载 React 演示（react-demo.tsx）
│   ├── react-demo.tsx     # React 版在线演示
│   ├── SiteIcon.vue       # 统一线性图标
│   └── copy.ts            # 中英文案
├── docs/                  # 文档首页
├── guide/                 # 快速开始、API、题型、主题、多语言、协议、安全、部署
├── adapters/              # 适配器矩阵与落地路线图
├── extend/                # 扩展指南
├── demo/                  # 演示页
├── en/                    # 英文版
└── public/                # logo、favicon、og 图、_headers、manifest、plain-demo.html
```

`public/plain-demo.html` 是不依赖构建工具的 CDN 演示页，引用的 `/vendor/*.js` 由 `scripts/sync-cdn-assets.mjs` 在 `dev` / `build` 前从 `packages/*/dist/browser.js` 复制，因此本地需先执行过一次 `pnpm build:packages`。

## 字体与品牌

展示站视觉参考 shadcn/ui 的 modern-minimal：**Geist**（Vercel，OFL）用于拉丁字母与数字，中文回退到 **MiSans**（小米，Apache-2.0 字体包，按 unicode-range 子集化加载）；等宽字体使用 **Geist Mono**。整体为黑白主色、1px 边框、8–12px 圆角。Gitee 图标使用 Simple Icons 官方路径。

生产域名：`https://oc.fastllm.cc`（Cloudflare Pages）。

## 多框架文档

`/adapters/` 是支持框架页，由 `AdaptersPage.vue` 和 `adaptersCopy` 渲染。`FrameworkSwitcher.vue` 的 `frameworks` 定义了文档入口：

| 框架                        | 包名                    | 状态   |
| --------------------------- | ----------------------- | ------ |
| React                       | `@opencaptcha/react`    | 已支持 |
| Vue 3                       | `@opencaptcha/vue`      | 已支持 |
| JavaScript / Web Components | `@opencaptcha/elements` | 已支持 |

**React 为首选，同时 Vue 3 与原生 HTML 已可用**，其他框架后续版本再补，不会在官网展示未完成的能力。

接入新框架时：

1. 新增 `guide/<framework>/index.md` 与 `en/guide/<framework>/index.md` 页面，专属文档放在同一目录
2. 在 `FrameworkSwitcher.vue` 的 `frameworks` 数组增加一项
3. 在 `config.ts` 的 nav 中增加入口，并为 `/guide/<framework>/` 配置独立 sidebar
4. 把 `adaptersCopy` 中的对应项补齐
5. 旧路径用 `RedirectPage.vue` 做跳转，并在 `config.ts` 的 `redirects` 中登记

框架切换器通过 `Layout.vue` 的 `sidebar-nav-before` 插槽放在左侧目录顶部，使用可滚动下拉框，后续增加语言/框架不会挤压布局。切换框架会跳转到各自的文档根地址：`/guide/react`、`/guide/vue`、`/guide/html`。共享文档（题型、后端、安全、部署、扩展）在 `/guide/` 下，侧边栏只显示通用分组。
