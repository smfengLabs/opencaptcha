import type {
  CaptchaStatus,
  CaptchaSubmit,
  CaptchaTrackPoint,
  ConcatChallenge,
} from '@opencaptcha/core'
import { clamp, dataUrlOf, h, loadImage } from '../dom.js'
import { createIcon } from '../icons.js'
import type { ChallengeRenderer, RendererContext } from './types.js'

export function createConcatRenderer(ctx: RendererContext): ChallengeRenderer {
  const challenge = ctx.challenge as ConcatChallenge
  const seam = clamp(challenge.seam ?? 0.5, 0.25, 0.75)
  const root = h('div', 'oc-concat')
  root.style.width = `${ctx.width}px`
  root.style.height = `${ctx.height + ctx.barHeight}px`
  root.dataset.status = 'idle'

  const board = h('div', 'oc-concat-board')
  board.style.height = `${ctx.height}px`
  const blur = h('img', 'oc-concat-blur')
  blur.alt = ''
  blur.draggable = false
  const content = h('div', 'oc-concat-content')
  const left = h('div', 'oc-concat-left')
  left.style.clipPath = `inset(0 ${(1 - seam) * 100}% 0 0)`
  const leftImage = h('img')
  leftImage.alt = ''
  leftImage.draggable = false
  const right = h('div', 'oc-concat-right')
  right.style.clipPath = `inset(0 0 0 ${seam * 100}%)`
  const rightImage = h('img')
  rightImage.alt = ''
  rightImage.draggable = false
  left.append(leftImage)
  right.append(rightImage)
  content.append(left, right)
  board.append(blur, content)

  const bar = h('div', 'oc-concat-bar')
  bar.style.height = `${ctx.barHeight}px`
  const fill = h('div', 'oc-concat-fill')
  const hint = h('span', 'oc-concat-hint', ctx.t('captcha.concatHint'))
  const handle = h('button', 'oc-concat-handle')
  handle.type = 'button'
  handle.setAttribute('aria-label', ctx.t('captcha.concatHint'))
  handle.disabled = true
  handle.append(createIcon('move'))
  bar.append(fill, hint, handle)
  root.append(board, bar)

  let naturalWidth = 0
  let naturalHeight = 0
  let handleLeft = 0
  let dragging = false
  let loaded = false
  let status: CaptchaStatus = 'idle'
  let track: CaptchaTrackPoint[] = []
  let startClientX = 0
  let startHandleLeft = 0
  let dragStartedAt = 0
  let loadId = 0

  const maxHandleLeft = Math.max(1, ctx.width - ctx.barHeight)
  const interactive = (): boolean => loaded && status === 'idle'

  function layout(): {
    scale: number
    offsetX: number
    offsetY: number
    width: number
    height: number
  } {
    if (!naturalWidth || !naturalHeight) {
      return { scale: 0, offsetX: 0, offsetY: 0, width: 0, height: 0 }
    }
    const scale = Math.min(ctx.width / naturalWidth, ctx.height / naturalHeight)
    const width = naturalWidth * scale
    const height = naturalHeight * scale
    return {
      scale,
      offsetX: (ctx.width - width) / 2,
      offsetY: (ctx.height - height) / 2,
      width,
      height,
    }
  }

  function offsetNatural(): number {
    const current = layout()
    if (!current.scale) return 0
    return handleLeft / current.scale
  }

  function refresh(): void {
    const current = layout()
    content.style.left = `${current.offsetX}px`
    content.style.top = `${current.offsetY}px`
    content.style.width = `${current.width}px`
    content.style.height = `${current.height}px`
    rightImage.style.transform = `translateX(${-handleLeft}px)`
    fill.style.width = `${handleLeft + ctx.barHeight}px`
    handle.style.left = `${handleLeft}px`
    handle.style.width = `${ctx.barHeight}px`
    handle.style.height = '100%'
    handle.disabled = !interactive()
  }

  function recordTrack(event?: PointerEvent): void {
    if (!naturalWidth || track.length >= 240) return
    const rect = bar.getBoundingClientRect()
    const y = event ? Math.round(event.clientY - rect.top) : 0
    track.push({
      x: Math.round(offsetNatural()),
      y,
      t: Math.round(performance.now() - dragStartedAt),
    })
  }

  async function load(): Promise<void> {
    const id = ++loadId
    loaded = false
    handleLeft = 0
    track = []
    status = 'idle'
    root.dataset.status = 'idle'
    refresh()

    const source = dataUrlOf(challenge.backgroundImage, challenge.imageMimeType)
    try {
      const background = await loadImage(source)
      if (id !== loadId) return
      blur.src = source
      leftImage.src = source
      rightImage.src = source
      naturalWidth = background.naturalWidth || ctx.width
      naturalHeight = background.naturalHeight || ctx.height
      loaded = true
      refresh()
      ctx.onReady()
    } catch {
      if (id !== loadId) return
      ctx.onError(ctx.t('captcha.error'))
    }
  }

  function startDrag(event: PointerEvent): void {
    if (!interactive()) return
    dragging = true
    startClientX = event.clientX
    startHandleLeft = handleLeft
    dragStartedAt = performance.now()
    track = []
    recordTrack(event)
    root.classList.add('is-dragging')
    try {
      bar.setPointerCapture(event.pointerId)
    } catch {
      // best-effort
    }
    event.preventDefault()
  }

  function onMove(event: PointerEvent): void {
    if (!dragging) return
    handleLeft = clamp(startHandleLeft + (event.clientX - startClientX), 0, maxHandleLeft)
    refresh()
    recordTrack(event)
    event.preventDefault()
  }

  function endDrag(event: PointerEvent): void {
    if (!dragging) return
    dragging = false
    root.classList.remove('is-dragging')
    try {
      bar.releasePointerCapture(event.pointerId)
    } catch {
      // already released
    }
    recordTrack(event)

    if (handleLeft < 2) {
      handleLeft = 0
      refresh()
      return
    }

    status = 'checking'
    refresh()
    const submit: CaptchaSubmit = {
      answer: { offset: Math.round(offsetNatural()) },
      track: track.slice(),
      trackPoints: track.length,
    }
    ctx.onSubmit(submit)
  }

  bar.addEventListener('pointerdown', startDrag)
  bar.addEventListener('pointermove', onMove)
  bar.addEventListener('pointerup', endDrag)
  bar.addEventListener('pointercancel', endDrag)

  function setStatus(next: CaptchaStatus): void {
    status = next
    root.dataset.status = next
    if (next === 'success') hint.textContent = ctx.t('captcha.success')
    else if (next === 'fail') hint.textContent = ctx.t('captcha.failed')
    else if (next === 'checking') hint.textContent = ctx.t('captcha.checking')
    else hint.textContent = ctx.t('captcha.concatHint')
    refresh()
  }

  function destroy(): void {
    loadId += 1
    bar.removeEventListener('pointerdown', startDrag)
    bar.removeEventListener('pointermove', onMove)
    bar.removeEventListener('pointerup', endDrag)
    bar.removeEventListener('pointercancel', endDrag)
  }

  void load()

  return { element: root, setStatus, destroy }
}
