import { manifest } from './manifest.js'
import type { CaptchaAssetManifest, CaptchaBackgroundAsset, CaptchaIconAsset } from './manifest.js'

export { manifest }
export type { CaptchaAssetManifest, CaptchaBackgroundAsset, CaptchaIconAsset }

export function listBackgrounds(): CaptchaBackgroundAsset[] {
  return manifest.backgrounds.slice()
}

export function getBackground(id: string): CaptchaBackgroundAsset | undefined {
  return manifest.backgrounds.find((item) => item.id === id)
}

export function randomBackground(random: () => number = Math.random): CaptchaBackgroundAsset {
  const items = manifest.backgrounds
  if (items.length === 0) throw new Error('No backgrounds are available.')
  return items[Math.floor(random() * items.length) % items.length]
}

export function listIcons(): CaptchaIconAsset[] {
  return manifest.icons.slice()
}

export function getIcon(id: string): CaptchaIconAsset | undefined {
  return manifest.icons.find((item) => item.id === id)
}

export function randomIcons(count: number, random: () => number = Math.random): CaptchaIconAsset[] {
  const pool = manifest.icons.slice()
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    ;[pool[index], pool[swap]] = [pool[swap], pool[index]]
  }
  return pool.slice(0, Math.min(Math.max(1, count), pool.length))
}

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

/** URL of `manifest.json` when `resources/` is served from `baseUrl`. */
export function manifestUrl(baseUrl: string): string {
  return joinUrl(baseUrl, 'manifest.json')
}

/** Browser-ready URL for a background. Unknown ids throw. */
export function backgroundUrl(id: string, baseUrl: string): string {
  const item = getBackground(id)
  if (!item) throw new Error(`Unknown background: ${id}`)
  return joinUrl(baseUrl, `backgrounds/${item.file}`)
}

/** Browser-ready URL for an icon, as SVG (default) or PNG. */
export function iconUrl(id: string, baseUrl: string, format: 'svg' | 'png' = 'svg'): string {
  const item = getIcon(id)
  if (!item) throw new Error(`Unknown icon: ${id}`)
  return joinUrl(baseUrl, `icons/${format === 'png' ? item.png : item.svg}`)
}
