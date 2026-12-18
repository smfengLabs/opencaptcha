# @opencaptcha/site

OpenCaptcha 形象展示站与文档站，基于 VitePress 构建。

## 本地开发

```bash
pnpm install
pnpm dev:site
```

## 构建

```bash
pnpm build:site
```

产物位于 `apps/site/.vitepress/dist`。

## 部署

生产站点部署在 Cloudflare Pages 项目 `opencaptcha-site`，域名为 `https://oc.fastllm.cc`。部署由 `.github/workflows/deploy-site.yml` 自动完成，仓库需要配置 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`。
