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

  run('pnpm format:check')
  run('pnpm build')
  run('pnpm -r typecheck')

  // Push source first so npm always points at a commit both remotes already have.
  run('pnpm sync')

  run('pnpm publish -r --access public --no-git-checks')
  run('node scripts/verify-release.mjs')

  console.log('\nRelease complete: npm, GitHub and Gitee are updated.')
}

try {
  main()
} catch (error) {
  console.error(`\nRelease failed: ${error.message}`)
  process.exit(1)
}
