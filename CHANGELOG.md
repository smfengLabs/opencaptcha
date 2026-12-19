# Changelog

All notable changes to OpenCaptcha are documented here. The format follows a simplified Keep a Changelog and the project uses semantic versioning while in `0.x`.

## [0.4.0] - 2026-12-19

### Added

- `OpenCaptchaTrigger` checkbox variant for classic "I'm not a robot" widgets.
- `mode="invisible"` and programmatic `execute()` / `reset()` flows with smart fallback to a popup challenge.
- React, Vue and Web Components handle methods `execute()` and `reset()`.
- Documentation and README examples for button, checkbox, inline, popup and invisible integrations.

### Changed

- Unified display mode names to `inline` / `popup` across React, Vue and Elements; Vue `fixed` / `pop` remain legacy aliases.
- Element popup close and refresh buttons now expose accessible labels.
- Added the `captcha.cancelled` error code when an `execute()` flow is closed.

## [0.3.5] - 2026-12-19

### Fixed

- React bindings no longer re-apply unchanged attributes on every render, preventing a PoW refresh loop on React pages.
- The element status retry button now respects the hidden state while loading.

## [0.3.4] - 2026-12-19

### Fixed

- PoW renderers now use dedicated checking, success and failure copy instead of smart-risk wording.
- Raised demo PoW difficulty so the automatic check has a visible verification phase.

## [0.3.3] - 2026-12-19

### Fixed

- Smart verification now rotates the challenge type after a wrong answer or manual refresh.
- `OpenCaptchaTrigger` popups re-assess on retry instead of staying locked to the first challenge type.
- Smart assessment requests include optional `previousType`, and the client avoids repeating the previous type when the backend leaves `type` unset.
- Demo smart triggers now use randomized assessment instead of a fixed active tab.

## [0.3.2] - 2026-12-18

### Changed

- Renamed CDN bundles to branded files: `dist/opencaptcha-elements.min.js` and `dist/opencaptcha-mock.min.js`.
- Added an official self-hosted CDN mirror at `https://oc.fastllm.cc/cdn/`.
- Published SRI integrity files alongside the browser bundles.
- CDN release verification now checks both jsDelivr endpoints and requires the bundle to be available.

## [0.3.1] - 2026-12-18

### Changed

- Simplified the public README, documentation site and package READMEs around usage, integration and customization.
- Removed internal development, release, architecture and extension-contract details from public documentation.
- Clarified production security guidance and asset licensing notes.

## [0.3.0] - 2026-12-18

### Added

- `@opencaptcha/assets`: 40 backgrounds + 40 icons (SVG/PNG), manifest, browser URL helpers (`backgroundUrl`, `iconUrl`, `manifestUrl`), Node path helpers, localized icon labels.
- `assetBaseUrl` support in `@opencaptcha/mock`; gallery assets are used for challenges and icon click prompts.
- Optional `iconImages` field on icon challenges and matching renderer support.
- `@opencaptcha/react` and `@opencaptcha/elements` first public release.
- Per-framework docs routes (`/guide/react`, `/guide/vue`, `/guide/html`) with sidebar framework selector and legacy redirects.
- shadcn/ui-inspired showcase theme, Geist + MiSans typography, light/dark theme-aware code surfaces.
- Security, contribution, code of conduct, issue/PR templates, Dependabot and CodeQL configuration.
- Third-party notices and package-level LICENSE files.

### Changed

- HTTP provider now supports timeouts, abort signals, credentials, and validates challenge payloads.
- Session ignores stale/closed submissions and validates assessor responses.
- PoW renderer validates difficulty and stops cleanly on destroy.
- Popup dialogs support Escape, focus management, focus restoration and live region announcements.
- PHP reference example limits input and permissions while remaining a local demo.
- Root README quick start is React-first; node engine >= 20.

### Fixed

- CSP-compatible site headers now match external font and star API origins.
- Removed overview docs redirect pages and demo pages from search engine sitemap.
- Fixed docs sidebar duplicate framework groups and Vue-first copy on the React-first homepage.
- Fixed PoW difficulty cap vs max attempts mismatch.
- Fixed stale request updates after closing captcha popup.

## 0.2.0 - Unreleased

- Initial public workspace setup with core, vue, mock and docs site.
- Added seven challenge types, smart assess, i18n and theming.
