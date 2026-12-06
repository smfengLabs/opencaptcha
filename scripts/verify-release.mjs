import { execSync } from 'node:child_process'
import fs from 'node:fs'

const registry = 'https://registry.npmjs.org/'
const packages = [
  ['@opencaptcha/core', 'packages/core/package.json'],
  ['@opencaptcha/mock', 'packages/mock/package.json'],
  ['@opencaptcha/vue', 'packages/vue/package.json'],
]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function git(command) {
  return execSync(command, { encoding: 'utf8' }).trim()
}

async function fetchJson(url) {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) return null
  return response.json()
}

async function checkPackage(name, version) {
  const versionUrl = `${registry}${encodeURIComponent(name)}/${version}`
  const tagsUrl = `${registry}-/package/${encodeURIComponent(name)}/dist-tags`

  for (let attempt = 1; attempt <= 20; attempt += 1) {
    const meta = await fetchJson(versionUrl)
    const tags = await fetchJson(tagsUrl)
    const tarball = meta?.dist?.tarball
    const latest = tags?.latest

    if (meta && tarball && latest === version) {
      const head = await fetch(tarball, { method: 'HEAD', cache: 'no-store' })
      if (head.ok) {
        console.log(`✅ ${name}@${version}  npm latest + tarball OK`)
        return
      }
    }

    if (attempt < 20) {
      process.stdout.write(`⏳ ${name}@${version} waiting for npm (${attempt}/20)\n`)
      await sleep(15_000)
    }
  }

  throw new Error(`${name}@${version} is not fully available on npm yet`)
}

async function main() {
  const version = Object.fromEntries(
    packages.map(([name, file]) => [name, JSON.parse(fs.readFileSync(file, 'utf8')).version]),
  )
  const head = git('git rev-parse HEAD')

  for (const [name] of packages) {
    await checkPackage(name, version[name])
  }

  for (const remote of ['origin', 'gitee']) {
    const line = git(`git ls-remote ${remote} main`)
    const remoteHead = line.split(/\s+/)[0]
    if (remoteHead !== head) {
      throw new Error(`${remote}/main is ${remoteHead}, local HEAD is ${head}`)
    }
    console.log(`✅ ${remote}/main = ${head.slice(0, 7)}`)
  }

  console.log('\nRelease verification passed: npm, GitHub and Gitee are in sync.')
}

main().catch((error) => {
  console.error(`\n❌ ${error.message}`)
  process.exit(1)
})
