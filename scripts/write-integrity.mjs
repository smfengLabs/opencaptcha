import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const target = process.argv[2]
if (!target) {
  console.error('Usage: node scripts/write-integrity.mjs <file>')
  process.exit(1)
}
const file = resolve(process.cwd(), target)
const integrity = `sha384-${createHash('sha384').update(readFileSync(file)).digest('base64')}`
writeFileSync(`${file}.integrity`, `${integrity}\n`)
console.log(`${target}: ${integrity}`)
