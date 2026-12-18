import type {
  CaptchaStatus,
  CaptchaSubmit,
  CaptchaTrackPoint,
  SlideChallenge,
} from '@opencaptcha/core'
import { clamp, dataUrlOf, h, loadImage } from '../dom.js'
import { createIcon } from '../icons.js'
import type { ChallengeRenderer, RendererContext } from './types.js'

const PIECE_INSET = 4

export function createSlideRenderer(ctx: RendererContext): ChallengeRenderer {
  const challenge = ctx.challenge as SlideChallenge
  const root = h('div', 'oc-slide')
  root.style.width = `${ctx.width}px`
  root.style.height = `${ctx.height + ctx.barHeight}px`
  root.dataset.status = 'idle'

  const board = h('div', 'oc-slide-board')
  board.style.height = `${ctx.height}px`
  const blur = h('img', 'oc-slide-blur')
  blur.alt = ''
  const content = h('div', 'oc-slide-content')
  const bg = h('img', 'oc-slide-bg')
  bg.alt = ''
  content.append(bg)
  const piece = h('div', 'oc-slide-piece')
  const pieceImg = h('img')
  pieceImg.alt = ''
  piece.append(pieceImg)
  board.append(blur, content, piece)

  const bar = h('div', 'oc-slide-bar')
  bar.style.height = `${ctx.barHeight}px`
  const fill = h('div', 'oc-slide-fill')
  const hint = h('span', 'oc-slide-hint', ctx.t('captcha.explain'))
  const handle = h('button', 'oc-slide-handle')
  handle.type = 'button'
  handle.setAttribute('aria-label', ctx.t('captcha.explain'))
  handle.disabled = true
  handle.append(createIcon('chevron'))
  bar.append(fill, hint, handle)
  root.append(board, bar)

  let bgNaturalWidth = 0
  let bgNaturalHeight = 0
  let pieceNaturalWidth = 0
  let pieceNaturalHeight = 0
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
    if (!bgNaturalWidth || !bgNaturalHeight) {
      return { scale: 0, offsetX: 0, offsetY: 0, width: 0, height: 0 }
    }
    const scale = Math.min(ctx.width / bgNaturalWidth, ctx.height / bgNaturalHeight)
    const width = bgNaturalWidth * scale
    const height = bgNaturalHeight * scale
    return {
      scale,
      offsetX: (ctx.width - width) / 2,
      offsetY: (ctx.height - height) / 2,
      width,
      height,
    }
  }

  function pointX(): number {
    const current = layout()
    if (!current.scale) return 0
    return Math.round((handleLeft + PIECE_INSET - current.offsetX) / current.scale)
  }

  function refresh(): void {
    const current = layout()
    content.style.left = `${current.offsetX}px`
    content.style.top = `${current.offsetY}px`
    content.style.width = `${current.width}px`
    content.style.height = `${current.height}px`
    piece.style.left = `${handleLeft + PIECE_INSET}px`
    piece.style.top = `${current.offsetY}px`
    piece.style.width = `${pieceNaturalWidth * current.scale}px`
    piece.style.height = `${pieceNaturalHeight * current.scale}px`
    fill.style.width = `${handleLeft + ctx.barHeight}px`
    handle.style.left = `${handleLeft}px`
    handle.style.width = `${ctx.barHeight}px`
    handle.disabled = !interactive()
  }

  function recordTrack(event?: PointerEvent): void {
    if (!bgNaturalWidth || track.length >= 240) return
    const rect = bar.getBoundingClientRect()
    const y = event ? Math.round(event.clientY - rect.top) : 0
    track.push({
      x: pointX(),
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
    refresh()

    const backgroundSrc = dataUrlOf(challenge.backgroundImage, challenge.imageMimeType)
    const pieceSrc = dataUrlOf(challenge.pieceImage, 'image/png')

    try {
      const [background, pieceImage] = await Promise.all([
        loadImage(backgroundSrc),
        loadImage(pieceSrc),
      ])
      if (id !== loadId) return
      blur.src = backgroundSrc
      bg.src = backgroundSrc
      pieceImg.src = pieceSrc
      bgNaturalWidth = background.naturalWidth || ctx.width
      bgNaturalHeight = background.naturalHeight || ctx.height
      pieceNaturalWidth = pieceImage.naturalWidth || 0
      pieceNaturalHeight = pieceImage.naturalHeight || 0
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
      answer: { x: pointX(), y: challenge.pieceY ?? 5 },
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
    else hint.textContent = ctx.t('captcha.explain')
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
