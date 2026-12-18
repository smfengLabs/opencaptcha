# Contributing to OpenCaptcha

Thanks for helping improve OpenCaptcha. Issues, documentation fixes, translations, adapters and security hardening are all welcome.

## Development setup

Requirements:

- Node.js 20 or newer
- pnpm 11 (`corepack enable`)

```bash
pnpm install
pnpm build:packages
pnpm test
pnpm typecheck
pnpm build:site
```

Useful commands:

| Command           | Purpose                                     |
| ----------------- | ------------------------------------------- |
| `pnpm dev`        | Playground on Vite (default port 5173)      |
| `pnpm dev:site`   | Docs/showcase site (VitePress)              |
| `pnpm format`     | Format with Prettier                        |
| `pnpm test`       | Build packages and run Node tests           |
| `pnpm typecheck`  | Build packages and typecheck all workspaces |
| `pnpm build:site` | Build the VitePress site                    |
| `pnpm size`       | Measure published bundle sizes              |

## Repository layout

```text
packages/core      shared runtime types, i18n and HTTP helpers
packages/elements  framework-agnostic Web Components
packages/react     React 18/19 components
packages/vue       Vue 3 components
packages/mock      development-only demo helpers
packages/assets    default backgrounds, icons and manifest
apps/site          showcase and documentation (VitePress)
apps/playground    local playground
examples/          plain HTML and minimal PHP reference backend
```

## Pull requests

1. Open an issue first for large changes or new challenge types.
2. Keep changes focused; update docs and tests with code changes.
3. Run `pnpm format`, `pnpm typecheck`, `pnpm test` and `pnpm build:site`.
4. Do not commit generated `dist/`, `.vitepress/dist`, `apps/site/public/gallery`, or `.release` files.
5. Add a note to `CHANGELOG.md` under `Unreleased` for user-visible changes.
6. Never include real secrets, production tokens, or private user data in issues, tests or fixtures.

## Commit style

Conventional-ish prefixes are appreciated:

- `feat(scope): ...`
- `fix(scope): ...`
- `docs: ...`
- `chore: ...`
- `security: ...`

## Security

Do not report vulnerabilities in public issues. Follow [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the MIT License. Third-party assets must include source and license information in `THIRD_PARTY_NOTICES.md` and the relevant package notice file.
