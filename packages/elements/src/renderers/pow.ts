import type { CaptchaStatus, CaptchaSubmit, PowChallenge } from '@opencaptcha/core'
import { h } from '../dom.js'
import { createIcon } from '../icons.js'
import type { ChallengeRenderer, RendererContext } from './types.js'

const MAX_ATTEMPTS = 2_000_000

export function createPowRenderer(ctx: RendererContext): ChallengeRenderer {
  const challenge = ctx.challenge as PowChallenge
  const root = h('div', 'oc-pow')
  root.style.width = `${ctx.width}px`
  root.style.height = `${ctx.height + ctx.barHeight}px`
  root.dataset.status = 'idle'

  const board = h('div', 'oc-pow-board')
  board.style.height = `${ctx.height}px`
  const inner = h('div', 'oc-pow-inner')
  const spinner = h('span', 'oc-spinner')
  const done = h('span', 'oc-pow-done')
  done.append(createIcon('check', 28))
  const failed = h('span', 'oc-pow-failed')
  failed.append(createIcon('alert', 28))
  const title = h('p', 'oc-pow-title', ctx.t('captcha.powChecking'))
  const detail = h('p', 'oc-pow-detail', ctx.t('captcha.powDetecting'))
  inner.append(spinner, done, failed, title, detail)
  board.append(inner)

  const bar = h('div', 'oc-pow-bar')
  bar.style.height = `${ctx.barHeight}px`
  const barText = h('span', '', ctx.t('captcha.powChecking'))
  bar.append(barText)
  root.append(board, bar)

  let disposed = false
  let runId = 0

  function setStatus(next: CaptchaStatus): void {
    root.dataset.status = next
    if (next === 'success') {
      title.textContent = ctx.t('captcha.powSuccess')
      detail.textContent = ctx.t('captcha.powSuccessDetail')
      barText.textContent = ctx.t('captcha.success')
    } else if (next === 'fail') {
      title.textContent = ctx.t('captcha.failed')
      detail.textContent = ctx.t('captcha.failed')
      barText.textContent = ctx.t('captcha.failed')
    } else if (next === 'checking') {
      title.textContent = ctx.t('captcha.powChecking')
      detail.textContent = ctx.t('captcha.powDetecting')
      barText.textContent = ctx.t('captcha.powChecking')
    } else {
      title.textContent = ctx.t('captcha.powChecking')
      detail.textContent = ctx.t('captcha.powDetecting')
      barText.textContent = ctx.t('captcha.powChecking')
    }
  }

  function toHex(buffer: ArrayBuffer): string {
    return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
  }

  async function solve(): Promise<void> {
    const id = ++runId
    ctx.onReady()

    const subtle = globalThis.crypto?.subtle
    if (!subtle) {
      ctx.onError(ctx.t('captcha.error'))
      return
    }

    const difficulty = challenge.difficulty
    if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
      ctx.onError(ctx.t('captcha.misconfigured'))
      return
    }

    const target = '0'.repeat(difficulty)
    const encoder = new TextEncoder()
    let nonce = 0

    while (!disposed && id === runId && nonce <= MAX_ATTEMPTS) {
      const digest = await subtle.digest('SHA-256', encoder.encode(challenge.salt + nonce))
      if (disposed || id !== runId) return

      if (toHex(digest).startsWith(target)) {
        const submit: CaptchaSubmit = {
          answer: { solution: String(nonce) },
          track: [],
          trackPoints: 0,
        }
        ctx.onSubmit(submit)
        return
      }

      nonce += 1
      if (nonce % 256 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
    }

    if (!disposed && id === runId) ctx.onError(ctx.t('captcha.error'))
  }

  function destroy(): void {
    disposed = true
    runId += 1
  }

  void solve()

  return { element: root, setStatus, destroy }
}
