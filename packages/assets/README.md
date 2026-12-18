# @opencaptcha/assets

Default artwork for [OpenCaptcha](https://github.com/smfengLabs/opencaptcha). Install it separately from the captcha runtime so the frontend bundle stays small.

```bash
pnpm add @opencaptcha/assets
```

- 40 photographic backgrounds at `620 × 517` (WebP)
- 40 line icons with SVG and transparent PNG versions, plus zh/en labels
- A JSON manifest for non-TypeScript backends
- Plain lookups, Node path helpers and browser URL helpers

## Backgrounds

```ts
import { listBackgrounds, getBackground, randomBackground } from '@opencaptcha/assets'

const all = listBackgrounds()
const desert = getBackground('desert-road')
const picked = randomBackground()
```

```ts
import { backgroundPath } from '@opencaptcha/assets/node'

const file = backgroundPath(picked.id)
// /.../@opencaptcha/assets/resources/backgrounds/desert-road.webp
```

When `resources/` is served over HTTP, build a browser URL instead:

```ts
import { backgroundUrl } from '@opencaptcha/assets'

const url = backgroundUrl(picked.id, '/gallery')
// /gallery/backgrounds/desert-road.webp
```

## Icons

```ts
import { listIcons, randomIcons } from '@opencaptcha/assets'
import { iconPath } from '@opencaptcha/assets/node'

const [icon] = randomIcons(1)
const png = iconPath(icon.id) // transparent 96 × 96 PNG
const svg = iconPath(icon.id, 'svg')
```

```ts
import { iconUrl } from '@opencaptcha/assets'

const svgUrl = iconUrl(icon.id, '/gallery') // /gallery/icons/star.svg
const pngUrl = iconUrl(icon.id, '/gallery', 'png')
```

Each icon record also includes `label: { zh, en }` for prompts and alt text.

## Non-Node runtimes

Use `@opencaptcha/assets/manifest.json`, or copy `resources/` into your backend. Every record includes the file name:

```json
{
  "backgrounds": [
    {
      "id": "desert-road",
      "name": { "zh": "荒漠公路", "en": "Desert Road" },
      "file": "desert-road.webp",
      "mime": "image/webp",
      "width": 620,
      "height": 517,
      "tags": ["landscape", "warm"]
    }
  ]
}
```

## Regenerating

```bash
pnpm --filter @opencaptcha/assets generate
pnpm --filter @opencaptcha/assets build
```

The generator downloads the default photos and crops them with [sharp](https://sharp.pixelplumbing.com/), then reads icons from [Lucide](https://lucide.dev/) (ISC).

## License

Package code is MIT. The default backgrounds are from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license) and are **not** covered by MIT; the package metadata uses `MIT AND LicenseRef-Unsplash` and source links are in `resources/PHOTOS.md`. Icons come from Lucide under the ISC license; see `THIRD_PARTY_NOTICES.md`.
