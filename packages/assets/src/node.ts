import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { getBackground, getIcon } from './index.js'

/** Absolute path to the packaged resources directory. */
export function resourcesDir(): string {
  return fileURLToPath(new URL('../resources/', import.meta.url))
}

/** Absolute path to a background, for Node backends and image processors. */
export function backgroundPath(id: string): string {
  const asset = getBackground(id)
  if (!asset) throw new Error(`Unknown background: ${id}`)
  return join(resourcesDir(), 'backgrounds', asset.file)
}

/** Absolute path to an icon PNG, for Node backends and image processors. */
export function iconPath(id: string, format: 'png' | 'svg' = 'png'): string {
  const asset = getIcon(id)
  if (!asset) throw new Error(`Unknown icon: ${id}`)
  return join(resourcesDir(), 'icons', format === 'svg' ? asset.svg : asset.png)
}
