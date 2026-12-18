import { execSync } from 'node:child_process'

function run(command) {
  console.log(`\n$ ${command}`)
  execSync(command, { stdio: 'inherit' })
}

function output(command) {
  return execSync(command, { encoding: 'utf8' }).trim()
}

function main() {
  const status = output('git status --porcelain')
  if (status) {
    console.error('Working tree is not clean. Commit the version bump first.\n')
    console.error(status)
    process.exit(1)
  }

  try {
    output('npm whoami --registry=https://registry.npmjs.org/')
  } catch {
    console.error(
      'npm is not logged in. Run npm login --registry=https://registry.npmjs.org/ first.',
    )
    process.exit(1)
  }

  console.log('Release preflight passed: clean tree + npm auth.')

  const branch = output('git rev-parse --abbrev-ref HEAD')
  if (branch !== 'main' && process.env.RELEASE_ALLOW_BRANCH !== '1') {
    console.error(
      `Refusing to release from branch "${branch}". Switch to main or set RELEASE_ALLOW_BRANCH=1.`,
    )
    process.exit(1)
  }

  run('pnpm format:check')
  run('pnpm typecheck')
  run('pnpm test')
  run('pnpm build:site')
  run('node scripts/cdn-manifest.mjs --write')

  if (process.argv.includes('--sync')) {
    // Optional maintainer convenience: only push when explicitly requested.
    run('pnpm sync')
  }

  run('pnpm publish -r --access public --provenance --no-git-checks')
  run('node scripts/verify-release.mjs')

  console.log(
    '\nRelease complete. Create the GitHub/Gitee release notes and attach .release/cdn-assets.md.',
  )
}

try {
  main()
} catch (error) {
  console.error(`\nRelease failed: ${error.message}`)
  process.exit(1)
}
