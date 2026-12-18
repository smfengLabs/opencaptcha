import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'apps/site/public/vendor')
const galleryDirs = [
  resolve(root, 'apps/site/public/gallery'),
  resolve(root, 'apps/playground/public/gallery'),
]
const galleryOnly = process.argv.includes('--gallery-only')

const bundles = [
  ['packages/elements/dist/browser.js', 'opencaptcha-elements.js'],
  ['packages/mock/dist/browser.js', 'opencaptcha-mock.js'],
]

if (!galleryOnly) {
  const missing = bundles.filter(([from]) => !existsSync(resolve(root, from)))
  if (missing.length > 0) {
    console.error('Missing browser bundles. Run `pnpm build:packages` first:')
    for (const [from] of missing) console.error(`  - ${from}`)
    process.exit(1)
  }
}

const assetManifest = resolve(root, 'packages/assets/resources/manifest.json')
if (!existsSync(assetManifest)) {
  console.error(
    'Missing packages/assets/resources/manifest.json. Run `pnpm --filter @opencaptcha/assets generate` first.',
  )
  process.exit(1)
}

if (!galleryOnly) {
  mkdirSync(outDir, { recursive: true })

  for (const [from, name] of bundles) {
    const source = resolve(root, from)
    const target = resolve(outDir, name)
    copyFileSync(source, target)
    const kb = (statSync(target).size / 1024).toFixed(1)
    console.log(`cdn vendor: ${name} (${kb} kB)`)
  }
}

for (const galleryDir of galleryDirs) {
  rmSync(galleryDir, { recursive: true, force: true })
  mkdirSync(galleryDir, { recursive: true })
  for (const directory of ['backgrounds', 'icons']) {
    cpSync(resolve(root, 'packages/assets/resources', directory), resolve(galleryDir, directory), {
      recursive: true,
    })
  }
  copyFileSync(assetManifest, resolve(galleryDir, 'manifest.json'))
}
console.log('gallery assets: site + playground (backgrounds, icons, manifest)')
