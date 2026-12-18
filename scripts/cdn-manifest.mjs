import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const bundles = [
  { pkg: '@opencaptcha/elements', dir: 'packages/elements' },
  { pkg: '@opencaptcha/mock', dir: 'packages/mock' },
]

const rows = bundles.map(({ pkg, dir }) => {
  const file = resolve(root, dir, 'dist/browser.js')
  const bytes = readFileSync(file)
  const integrity = `sha384-${createHash('sha384').update(bytes).digest('base64')}`
  const version = JSON.parse(readFileSync(resolve(root, dir, 'package.json'), 'utf8')).version
  const kb = (statSync(file).size / 1024).toFixed(1)

  writeFileSync(`${file}.integrity`, `${integrity}\n`)

  return {
    pkg,
    version,
    kb,
    integrity,
    url: `https://cdn.jsdelivr.net/npm/${pkg}@${version}/dist/browser.js`,
  }
})

console.log('\nCDN browser bundles\n')
for (const row of rows) {
  console.log(`${row.pkg}@${row.version}  ${row.kb} kB`)
  console.log(`  ${row.url}`)
  console.log(`  ${row.integrity}\n`)
}

const outIndex = process.argv.indexOf('--write')
if (outIndex !== -1) {
  const outDir = resolve(root, '.release')
  mkdirSync(outDir, { recursive: true })

  const markdown = [
    '## CDN bundles',
    '',
    '| Package | Version | Size | Integrity |',
    '| --- | --- | --- | --- |',
    ...rows.map(
      (row) => `| \`${row.pkg}\` | ${row.version} | ${row.kb} kB | \`${row.integrity}\` |`,
    ),
    '',
    '### Script tags',
    '',
    '```html',
    ...rows.flatMap((row) => [
      `<script`,
      `  src="${row.url}"`,
      `  integrity="${row.integrity}"`,
      `  crossorigin="anonymous"`,
      `></script>`,
    ]),
    '```',
    '',
  ].join('\n')

  const target = resolve(outDir, 'cdn-assets.md')
  writeFileSync(target, markdown)
  console.log(`SRI manifest written to ${target}\n`)
}
