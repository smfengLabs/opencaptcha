import { rmSync } from 'node:fs'
import { resolve } from 'node:path'

const target = resolve(process.cwd(), process.argv[2] ?? 'dist')
rmSync(target, { recursive: true, force: true })
