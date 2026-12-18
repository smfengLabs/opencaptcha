import type { CaptchaStatus, CaptchaSubmit, WordsChallenge } from '@opencaptcha/core'
import { dataUrlOf, h, loadImage } from '../dom.js'
import { createIcon } from '../icons.js'
import type { ChallengeRenderer, RendererContext } from './types.js'

const CHIP_COLORS = ['#e11d48', '#7c3aed', '#0d9488', '#d97706', '#2563eb', '#db2777']

export function createWordsRenderer(ctx: RendererContext): ChallengeRenderer {
  const challenge = ctx.challenge as WordsChallenge
  const root = h('div', 'oc-words')
  root.style.width = `${ctx.width}px`
  root.style.height = `${ctx.height + ctx.barHeight}px`
  root.dataset.status = 'idle'

  const board = h('div', 'oc-words-board')
  board.style.height = `${ctx.height}px`
  board.setAttribute('aria-label', promptText())
  const blur = h('img', 'oc-words-blur')
  blur.alt = ''
  blur.draggable = false
  const image = h('img', 'oc-words-image')
  image.alt = ''
  image.draggable = false
  board.append(blur, image)

  const bar = h('div', 'oc-words-bar')
  bar.style.height = `${ctx.barHeight}px`

  const resetBtn = h('button', 'oc-words-reset')
  resetBtn.type = 'button'
  resetBtn.disabled = true
  resetBtn.setAttribute('aria-label', ctx.t('common.reset'))
  resetBtn.append(createIcon('reset', 15))

  const row = h('div', 'oc-words-row')
  challenge.words.forEach((word, index) => {
    const color = CHIP_COLORS[index % CHIP_COLORS.length]
    const iconImage = challenge.iconImages?.[index]
    const chip = h('span', iconImage ? 'oc-word-chip oc-word-chip-icon' : 'oc-word-chip')
    chip.style.color = color
    chip.style.background = `color-mix(in srgb, ${color} 10%, transparent)`
    chip.style.transform = `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`
    if (iconImage) {
      const mark = h('span', 'oc-word-chip-icon-mark')
      mark.style.setProperty('--oc-chip-icon', `url("${iconImage}")`)
      chip.setAttribute('aria-label', word)
      chip.append(mark)
    } else {
      chip.textContent = word
    }
    row.append(chip)
  })

  const confirmBtn = h('button', 'oc-words-confirm', ctx.t('common.confirm'))
  confirmBtn.type = 'button'
  confirmBtn.disabled = true

  bar.append(resetBtn, row, confirmBtn)
  root.append(board, bar)

  let naturalWidth = 0
  let naturalHeight = 0
  let loaded = false
  let status: CaptchaStatus = 'idle'
  let clicks: Array<{ x: number; y: number }> = []
  let loadId = 0

  const targetCount = challenge.words.length

  function promptText(): string {
    const words = challenge.words
    if (challenge.type === 'icon') {
      if (challenge.iconImages?.length) return ctx.t('captcha.iconTitle')
      return ctx.t('captcha.iconPrompt', { words: words.join(' ') })
    }
    if (challenge.type === 'sentence') {
      return ctx.t('captcha.sentencePrompt', { words: words.join('') })
    }
    return ctx.t('captcha.wordsPrompt', {
      words: words.map((word) => `"${word}"`).join(' '),
    })
  }

  function contentStyle(): Record<string, string> | null {
    if (!naturalWidth || !naturalHeight) return null
    const scale = Math.min(ctx.width / naturalWidth, ctx.height / naturalHeight)
    const width = naturalWidth * scale
    const height = naturalHeight * scale
    return {
      left: `${(ctx.width - width) / 2}px`,
      top: `${(ctx.height - height) / 2}px`,
      width: `${width}px`,
      height: `${height}px`,
    }
  }

  function syncControls(): void {
    resetBtn.disabled = !(status === 'idle' && clicks.length > 0)
    confirmBtn.disabled = !(status === 'idle' && loaded && clicks.length === targetCount)
  }

  function clearMarkers(): void {
    board.querySelectorAll('.oc-marker').forEach((marker) => marker.remove())
  }

  function reset(): void {
    if (resetBtn.disabled) return
    clicks = []
    clearMarkers()
    syncControls()
  }

  function confirm(): void {
    if (confirmBtn.disabled) return
    status = 'checking'
    root.dataset.status = 'checking'
    syncControls()
    const submit: CaptchaSubmit = {
      answer: { points: clicks.slice() },
      track: [],
      trackPoints: clicks.length,
    }
    ctx.onSubmit(submit)
  }

  async function load(): Promise<void> {
    const id = ++loadId
    loaded = false
    status = 'idle'
    clicks = []
    root.dataset.status = 'idle'
    clearMarkers()
    syncControls()

    const source = dataUrlOf(challenge.backgroundImage, challenge.imageMimeType)
    try {
      const loadedImage = await loadImage(source)
      if (id !== loadId) return
      blur.src = source
      image.src = source
      naturalWidth = loadedImage.naturalWidth || ctx.width
      naturalHeight = loadedImage.naturalHeight || ctx.height
      const style = contentStyle()
      if (style) Object.assign(image.style, style)
      loaded = true
      syncControls()
      ctx.onReady()
    } catch {
      if (id !== loadId) return
      ctx.onError(ctx.t('captcha.error'))
    }
  }

  function onClick(event: MouseEvent): void {
    if (!loaded || status !== 'idle' || clicks.length >= targetCount) return

    const rect = image.getBoundingClientRect()
    const left = event.clientX - rect.left
    const top = event.clientY - rect.top
    if (left < 0 || top < 0 || left > rect.width || top > rect.height) return

    const x = Math.round((left / rect.width) * (naturalWidth || ctx.width))
    const y = Math.round((top / rect.height) * (naturalHeight || ctx.height))
    clicks.push({ x, y })

    const boardRect = board.getBoundingClientRect()
    const marker = h('span', 'oc-marker', String(clicks.length))
    marker.style.left = `${event.clientX - boardRect.left}px`
    marker.style.top = `${event.clientY - boardRect.top}px`
    board.append(marker)
    syncControls()
  }

  function setStatus(next: CaptchaStatus): void {
    status = next
    root.dataset.status = next
    syncControls()
  }

  function destroy(): void {
    loadId += 1
    board.removeEventListener('click', onClick)
    resetBtn.removeEventListener('click', reset)
    confirmBtn.removeEventListener('click', confirm)
  }

  board.addEventListener('click', onClick)
  resetBtn.addEventListener('click', reset)
  confirmBtn.addEventListener('click', confirm)
  void load()

  return { element: root, setStatus, destroy }
}
