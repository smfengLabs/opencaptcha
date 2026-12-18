import type { CaptchaStatus, CaptchaSubmit, RotateChallenge } from '@opencaptcha/core'
import { dataUrlOf, h, loadImage, normalizeAngle } from '../dom.js'
import { createIcon } from '../icons.js'
import type { ChallengeRenderer, RendererContext } from './types.js'

export function createRotateRenderer(ctx: RendererContext): ChallengeRenderer {
  const challenge = ctx.challenge as RotateChallenge
  const root = h('div', 'oc-rotate')
  root.style.width = `${ctx.width}px`
  root.style.height = `${ctx.height + ctx.barHeight}px`
  root.dataset.status = 'idle'

  const board = h('div', 'oc-rotate-board')
  board.style.height = `${ctx.height}px`
  const blur = h('img', 'oc-rotate-blur')
  blur.alt = ''
  blur.draggable = false
  const circle = h('div', 'oc-rotate-circle')
  const image = h('img', 'oc-rotate-image')
  image.alt = ''
  image.draggable = false
  circle.append(image)
  const marker = h('div', 'oc-rotate-marker')
  marker.append(createIcon('rotate', 16))
  board.append(blur, circle, marker)

  const bar = h('div', 'oc-rotate-bar')
  bar.style.height = `${ctx.barHeight}px`
  const hint = h('p', 'oc-rotate-hint', ctx.t('captcha.rotateHint'))
  bar.append(hint)
  root.append(board, bar)

  const circleSize = Math.max(48, Math.min(ctx.width, ctx.height) - 20)
  const imageSize = circleSize * 1.8
  circle.style.width = `${circleSize}px`
  circle.style.height = `${circleSize}px`
  circle.style.left = `${(ctx.width - circleSize) / 2}px`
  circle.style.top = `${(ctx.height - circleSize) / 2}px`
  marker.style.top = `${(ctx.height - circleSize) / 2}px`
  image.style.width = `${imageSize}px`
  image.style.height = `${imageSize}px`

  let angle = 0
  let startAngle = 0
  let lastPointerAngle: number | null = null
  let dragging = false
  let loaded = false
  let status: CaptchaStatus = 'idle'
  let loadId = 0

  function apply(): void {
    image.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`
  }

  function interactive(): boolean {
    return loaded && status === 'idle'
  }

  function pointerAngle(event: PointerEvent): number | null {
    const rect = board.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    if (Math.hypot(dx, dy) < circleSize * 0.1) return null
    return (Math.atan2(dy, dx) * 180) / Math.PI
  }

  async function load(): Promise<void> {
    const id = ++loadId
    loaded = false
    angle = 0
    status = 'idle'
    root.dataset.status = 'idle'
    apply()

    const source = dataUrlOf(challenge.backgroundImage, challenge.imageMimeType)
    try {
      await loadImage(source)
      if (id !== loadId) return
      blur.src = source
      image.src = source
      loaded = true
      apply()
      ctx.onReady()
    } catch {
      if (id !== loadId) return
      ctx.onError(ctx.t('captcha.error'))
    }
  }

  function startDrag(event: PointerEvent): void {
    if (!interactive()) return
    dragging = true
    startAngle = angle
    lastPointerAngle = pointerAngle(event)
    try {
      board.setPointerCapture(event.pointerId)
    } catch {
      // best-effort
    }
    event.preventDefault()
  }

  function onMove(event: PointerEvent): void {
    if (!dragging) return
    const current = pointerAngle(event)
    if (current !== null && lastPointerAngle !== null) {
      let step = current - lastPointerAngle
      if (step > 180) step -= 360
      if (step < -180) step += 360
      angle += step
      apply()
    }
    lastPointerAngle = current
    event.preventDefault()
  }

  function endDrag(event: PointerEvent): void {
    if (!dragging) return
    dragging = false
    lastPointerAngle = null
    try {
      board.releasePointerCapture(event.pointerId)
    } catch {
      // already released
    }

    const applied = normalizeAngle(angle)
    const moved = Math.abs(applied - normalizeAngle(startAngle))
    const rotated = Math.min(moved, 360 - moved)
    if (rotated < 2) return

    status = 'checking'
    root.dataset.status = 'checking'
    const submit: CaptchaSubmit = {
      answer: { angle: applied },
      track: [],
      trackPoints: 0,
    }
    ctx.onSubmit(submit)
  }

  board.addEventListener('pointerdown', startDrag)
  board.addEventListener('pointermove', onMove)
  board.addEventListener('pointerup', endDrag)
  board.addEventListener('pointercancel', endDrag)

  function setStatus(next: CaptchaStatus): void {
    status = next
    root.dataset.status = next
    if (next === 'success') hint.textContent = ctx.t('captcha.success')
    else if (next === 'fail') hint.textContent = ctx.t('captcha.failed')
    else if (next === 'checking') hint.textContent = ctx.t('captcha.checking')
    else hint.textContent = ctx.t('captcha.rotateHint')
  }

  function destroy(): void {
    loadId += 1
    board.removeEventListener('pointerdown', startDrag)
    board.removeEventListener('pointermove', onMove)
    board.removeEventListener('pointerup', endDrag)
    board.removeEventListener('pointercancel', endDrag)
  }

  void load()

  return { element: root, setStatus, destroy }
}
