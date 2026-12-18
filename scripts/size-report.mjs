import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, gzipSync } from 'node:zlib'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const requireFromElements = createRequire(resolve(root, 'packages/elements/package.json'))

function file(relative) {
  const path = resolve(root, relative)
  if (!existsSync(path)) {
    throw new Error(`Missing ${relative}. Run \`pnpm build:packages\` first.`)
  }
  return readFileSync(path)
}

function format(bytes) {
  return `${(bytes / 1024).toFixed(1)} kB`
}

function measurements(label, buffer, note = '') {
  return {
    label,
    raw: buffer.length,
    gzip: gzipSync(buffer, { level: 9 }).length,
    brotli: brotliCompressSync(buffer).length,
    note,
  }
}

async function bundle(entry, external = []) {
  const { build } = requireFromElements('esbuild')
  const result = await build({
    entryPoints: [resolve(root, entry)],
    bundle: true,
    format: 'esm',
    minify: true,
    write: false,
    external,
    target: 'es2020',
    logLevel: 'silent',
  })
  return result.outputFiles[0].contents
}

const vueJs = file('packages/vue/dist/index.js')
const vueCss = file('packages/vue/dist/style.css')

const rows = [
  measurements('Vue adapter', Buffer.concat([vueJs, vueCss]), 'JS + CSS'),
  measurements(
    'React adapter',
    await bundle('packages/react/src/index.ts', ['react', 'react-dom']),
    'adapter + core + elements, excluding React',
  ),
  measurements(
    'Plain HTML bundle',
    file('packages/elements/dist/opencaptcha-elements.min.js'),
    'CDN bundle',
  ),
  measurements(
    'Mock bundle (dev only)',
    file('packages/mock/dist/opencaptcha-mock.min.js'),
    'never shipped in production',
  ),
]

console.log('\nBuild size report (gzip level 9 / Brotli)\n')
console.log(
  `${'Package'.padEnd(22)} ${'raw'.padStart(9)} ${'gzip'.padStart(9)} ${'brotli'.padStart(9)}  Note`,
)
for (const row of rows) {
  console.log(
    `${row.label.padEnd(22)} ${format(row.raw).padStart(9)} ${format(row.gzip).padStart(9)} ${format(row.brotli).padStart(9)}  ${row.note}`,
  )
}
console.log('\nRerun with `pnpm size` after rebuilding.\n')
