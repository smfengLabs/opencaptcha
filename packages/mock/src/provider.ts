import {
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  type CaptchaChallenge,
  type CaptchaProvider,
  type CaptchaType,
} from '@opencaptcha/core'
import {
  CAPTCHA_BG_HEIGHT,
  CAPTCHA_BG_WIDTH,
  createCaptchaBackground,
  type CaptchaBackgroundStyle,
} from './backgrounds.js'

const BG_WIDTH = CAPTCHA_BG_WIDTH
const BG_HEIGHT = CAPTCHA_BG_HEIGHT
const PIECE_BASE = 60
const PIECE_BUMP = 12
const PIECE_SIZE = PIECE_BASE + PIECE_BUMP
const TOLERANCE = 8
const ROTATE_TOLERANCE = 10
const CONCAT_TOLERANCE = 6
const CHALLENGE_TTL = 120_000
const POW_DIFFICULTY = 4
const MIN_TRACK_POINTS = 6
const MIN_TRACK_MS = 200
const MAX_FAILURES = 5
const LOCK_MS = 30_000
const FAILURE_WINDOW = 60_000

const CLICK_WORDS = [
  '春',
  '夏',
  '秋',
  '冬',
  '山',
  '水',
  '风',
  '云',
  '花',
  '月',
  '雪',
  '松',
  '江',
  '海',
  '天',
  '地',
  '日',
  '星',
  '光',
  '影',
]

const CLICK_ICONS = [
  '🔒',
  '⚙',
  '🔔',
  '🚀',
  '🌟',
  '🎈',
  '🧩',
  '🔑',
  '📦',
  '🎯',
  '🧲',
  '⚡',
  '🍀',
  '🎵',
  '🛡',
  '📌',
  '🧭',
  '🔮',
  '🎨',
  '🕹',
]

const CLICK_PHRASES = [
  '桃花源',
  '长江水',
  '黄山松',
  '西湖月',
  '夜来香',
  '满天星',
  '海阔天',
  '山高远',
]

/** Rotation needs a scene with a clear vertical or horizontal orientation. */
const ROTATE_STYLES = [
  'skyline',
  'lowpoly',
  'waves',
] as const satisfies readonly CaptchaBackgroundStyle[]

const WORD_FONTS = [
  '"STKaiti", "KaiTi", "Kaiti SC", "Kaiti TC", serif',
  '"STSong", "SimSun", "Songti SC", serif',
  '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
]

const ICON_FONTS = ['"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif']

const ROTATE_TAGS = new Set([
  'landscape',
  'mountain',
  'coast',
  'beach',
  'lake',
  'water',
  'forest',
  'field',
  'desert',
  'city',
  'snow',
  'sunset',
  'sunrise',
  'dawn',
  'dusk',
  'travel',
])

interface AssetBackground {
  id: string
  file: string
  width: number
  height: number
  tags?: string[]
}

interface AssetIcon {
  id: string
  name: string
  label?: { zh: string; en: string }
  svg: string
  png: string
}

interface AssetManifest {
  backgrounds: AssetBackground[]
  icons: AssetIcon[]
}

interface LoadedIcon {
  dataUrl: string
  image: HTMLImageElement
}

/** Options for the development-only provider. */
export interface MockCaptchaProviderOptions {
  /**
   * Base URL that serves the `@opencaptcha/assets` `resources/` folder, for
   * example `/gallery` or `https://cdn.example.com/captcha`. When omitted the
   * provider keeps using its built-in procedural scenes.
   */
  assetsBaseUrl?: string
  /** Set to `false` to ignore `assetsBaseUrl` and always use procedural scenes. */
  useAssets?: boolean
}

const GLYPH_COLORS = [
  '#38bdf8',
  '#22d3ee',
  '#f59e0b',
  '#ef4444',
  '#22c55e',
  '#e879f9',
  '#fbbf24',
  '#a78bfa',
] as const

interface Box {
  x: number
  y: number
  width: number
  height: number
}

interface PlacedGlyph {
  char: string
  box: Box
}

type MockTarget =
  | { kind: 'slide'; x: number; y: number }
  | { kind: 'words'; boxes: Box[] }
  | { kind: 'rotate'; angle: number }
  | { kind: 'concat'; offset: number }
  | { kind: 'pow'; salt: string; difficulty: number }

interface MockEntry {
  target: MockTarget
  clientId: string
  expiresAt: number
}

interface FailureEntry {
  count: number
  resetAt: number
}

interface TrackPoint {
  x: number
  y: number
  t: number
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomHex(length: number): string {
  const size = Math.ceil(length / 2)
  const bytes = new Uint8Array(size)
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < size; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length)
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swap]] = [result[swap], result[index]]
  }
  return result
}

function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D is unavailable')
  return ctx
}

function joinAssetUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

function loadImage(src: string, crossOrigin?: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    if (crossOrigin) image.crossOrigin = crossOrigin
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Failed to load ${src.slice(0, 80)}`))
    image.src = src
  })
}

function loadCachedImage(
  src: string,
  cache: Map<string, Promise<HTMLImageElement>>,
  crossOrigin?: string,
): Promise<HTMLImageElement> {
  const existing = cache.get(src)
  if (existing) return existing
  const pending = loadImage(src, crossOrigin)
  cache.set(src, pending)
  pending.catch(() => cache.delete(src))
  return pending
}

function drawIconMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  image: HTMLImageElement,
  size: number,
): void {
  const cx = x + size / 2
  const cy = y + size / 2
  // A soft ambient halo (not a tile) anchors the icon in the photo so it
  // reads as part of the scene instead of a pasted-on sticker.
  const halo = ctx.createRadialGradient(cx, cy, size * 0.12, cx, cy, size * 0.95)
  halo.addColorStop(0, 'rgba(2, 6, 23, 0.5)')
  halo.addColorStop(0.52, 'rgba(2, 6, 23, 0.22)')
  halo.addColorStop(1, 'rgba(2, 6, 23, 0)')
  ctx.save()
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.95, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Slight per-icon rotation and translucency let the photo tint the icon
  // and soften the edges; the shadow pass keeps contrast on bright scenes.
  const angle = (Math.random() - 0.5) * 0.16
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.shadowColor = 'rgba(2, 6, 23, 0.78)'
  ctx.shadowBlur = size * 0.24
  ctx.shadowOffsetY = 3
  ctx.globalAlpha = 0.72
  ctx.drawImage(image, -size / 2, -size / 2, size, size)
  ctx.restore()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.globalAlpha = 0.9
  ctx.drawImage(image, -size / 2, -size / 2, size, size)
  ctx.restore()
}

function drawPuzzlePath(ctx: CanvasRenderingContext2D, size: number): void {
  const tab = PIECE_BUMP
  const radius = Math.max(4, size * 0.08)
  const half = size / 2
  const right = size

  ctx.beginPath()
  ctx.moveTo(radius, 0)
  // Top edge + outward tab
  ctx.lineTo(half - tab, 0)
  ctx.arc(half, 0, tab, Math.PI, 0, true)
  ctx.lineTo(right - radius, 0)
  ctx.quadraticCurveTo(right, 0, right, radius)
  // Right edge + outward tab
  ctx.lineTo(right, half - tab)
  ctx.arc(right, half, tab, -Math.PI / 2, Math.PI / 2, false)
  ctx.lineTo(right, size - radius)
  ctx.quadraticCurveTo(right, size, right - radius, size)
  // Bottom edge + inward notch
  ctx.lineTo(half + tab, size)
  ctx.arc(half, size, tab, 0, Math.PI, true)
  ctx.lineTo(radius, size)
  ctx.quadraticCurveTo(0, size, 0, size - radius)
  // Left edge
  ctx.lineTo(0, radius)
  ctx.quadraticCurveTo(0, 0, radius, 0)
  ctx.closePath()
}

function createBackground(style?: CaptchaBackgroundStyle): HTMLCanvasElement {
  return createCaptchaBackground(style).canvas
}

function createJigsaw(bg: HTMLCanvasElement, x: number, y: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = PIECE_SIZE + 4
  canvas.height = BG_HEIGHT
  const ctx = get2d(canvas)

  ctx.save()
  ctx.translate(0, y)
  drawPuzzlePath(ctx, PIECE_BASE)
  ctx.clip()
  ctx.drawImage(bg, -x, -y)
  ctx.restore()

  ctx.save()
  ctx.translate(0, y)
  drawPuzzlePath(ctx, PIECE_BASE)
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255,255,255,0.94)'
  ctx.stroke()
  ctx.restore()

  return canvas
}

function cutHole(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save()
  ctx.translate(x, y)
  drawPuzzlePath(ctx, PIECE_BASE)
  ctx.fillStyle = 'rgba(2,6,23,0.3)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255,255,255,0.88)'
  ctx.stroke()
  ctx.restore()
}

function pickDecoy(realX: number, realY: number): { x: number; y: number } | null {
  const minY = 16
  const maxY = BG_HEIGHT - PIECE_SIZE - 16
  const rowGap = PIECE_SIZE + 16
  const direction = realY < (minY + maxY) / 2 ? 1 : -1
  const y = Math.min(maxY, Math.max(minY, realY + direction * rowGap))

  const slots = [70, 200, 330, 460].filter((candidate) => Math.abs(candidate - realX) >= PIECE_SIZE)
  const x = slots.length
    ? slots[Math.floor(Math.random() * slots.length)]!
    : randomInt(70, BG_WIDTH - PIECE_SIZE - 70)

  return { x, y }
}

/** Draw a scattered set of glyphs (characters or emoji) across the board. */
function layoutGlyphs(
  ctx: CanvasRenderingContext2D,
  chars: readonly string[],
  style: {
    fonts: readonly string[]
    colors: readonly string[] | null
    minSize: number
    maxSize: number
  },
): PlacedGlyph[] {
  const columns = 4
  const rows = 2
  const cellWidth = BG_WIDTH / columns
  const cellHeight = BG_HEIGHT / rows
  // Scatter the glyphs across eight cells so the layout feels less like a grid.
  const cells = shuffle(Array.from({ length: columns * rows }, (_, index) => index)).slice(
    0,
    chars.length,
  )

  return chars.map((char, index) => {
    const cell = cells[index] ?? index
    const column = cell % columns
    const row = Math.floor(cell / columns)
    const size = randomInt(style.minSize, style.maxSize)
    const font = `${pick([400, 600, 700])} ${size}px ${pick(style.fonts)}`
    ctx.font = font
    const textWidth = Math.ceil(ctx.measureText(char).width)
    const width = textWidth + 40
    const height = size + 40
    const x = column * cellWidth + randomInt(8, Math.max(9, cellWidth - width - 8))
    const y = row * cellHeight + randomInt(8, Math.max(9, cellHeight - height - 8))
    const box = { x, y, width, height }

    ctx.save()
    ctx.translate(x + width / 2, y + height / 2)
    ctx.rotate((Math.random() - 0.5) * 0.6)
    ctx.scale(0.85 + Math.random() * 0.3, 0.85 + Math.random() * 0.3)
    ctx.transform(1, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 1, 0, 0)
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = style.colors ? pick(style.colors) : '#0f172a'
    ctx.shadowColor = 'rgba(255,255,255,0.75)'
    ctx.shadowBlur = 7
    ctx.fillText(char, 0, 0)
    ctx.restore()

    return { char, box }
  })
}

function drawWordTargets(ctx: CanvasRenderingContext2D): { words: string[]; boxes: Box[] } {
  const chars = shuffle(CLICK_WORDS).slice(0, 5)
  const placed = layoutGlyphs(ctx, chars, {
    fonts: WORD_FONTS,
    colors: GLYPH_COLORS,
    minSize: 36,
    maxSize: 56,
  })
  const targets = shuffle(placed).slice(0, 3)
  return { words: targets.map((item) => item.char), boxes: targets.map((item) => item.box) }
}

function drawIconTargets(ctx: CanvasRenderingContext2D): { words: string[]; boxes: Box[] } {
  const icons = shuffle(CLICK_ICONS).slice(0, 5)
  const placed = layoutGlyphs(ctx, icons, {
    fonts: ICON_FONTS,
    colors: null,
    minSize: 44,
    maxSize: 64,
  })
  const targets = shuffle(placed).slice(0, 3)
  return { words: targets.map((item) => item.char), boxes: targets.map((item) => item.box) }
}

function drawSentenceTargets(ctx: CanvasRenderingContext2D): { words: string[]; boxes: Box[] } {
  const phrase = [...pick(CLICK_PHRASES)]
  const decoys = shuffle(CLICK_WORDS.filter((char) => !phrase.includes(char))).slice(0, 2)
  const placed = layoutGlyphs(ctx, shuffle([...phrase, ...decoys]), {
    fonts: WORD_FONTS,
    colors: GLYPH_COLORS,
    minSize: 36,
    maxSize: 56,
  })
  const byChar = new Map(placed.map((item) => [item.char, item.box]))
  const boxes = phrase.map((char) => byChar.get(char)!).filter(Boolean)
  return { words: phrase, boxes }
}

/**
 * Bake a rotation into the image so the client never receives the answer.
 * The frontend clips the board to a circle, so the empty corners are hidden.
 */
function bakeRotation(bg: HTMLCanvasElement, angleDegrees: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = BG_WIDTH
  canvas.height = BG_HEIGHT
  const ctx = get2d(canvas)
  // Keep a stable backdrop so the empty corners are not black in the blurred fill.
  ctx.drawImage(bg, 0, 0)
  ctx.save()
  ctx.translate(BG_WIDTH / 2, BG_HEIGHT / 2)
  ctx.rotate((angleDegrees * Math.PI) / 180)
  ctx.drawImage(bg, -BG_WIDTH / 2, -BG_HEIGHT / 2)
  ctx.restore()
  return canvas
}

/**
 * Bake a horizontal seam shift into the image. The right region is shifted by
 * `offset` pixels; the frontend can undo it by translating the right layer the
 * same amount. The target offset is the only secret.
 */
function bakeConcat(
  bg: HTMLCanvasElement,
  seamFraction: number,
  offset: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = BG_WIDTH
  canvas.height = BG_HEIGHT
  const ctx = get2d(canvas)

  ctx.fillStyle = '#0b1120'
  ctx.fillRect(0, 0, BG_WIDTH, BG_HEIGHT)

  const seam = Math.round(BG_WIDTH * seamFraction)
  const rightWidth = BG_WIDTH - seam
  const delta = Math.min(offset, rightWidth - 20)

  // Left half stays untouched.
  ctx.drawImage(bg, 0, 0, seam, BG_HEIGHT, 0, 0, seam, BG_HEIGHT)
  // Shift the right content to the right by `delta`.
  ctx.drawImage(
    bg,
    seam,
    0,
    rightWidth - delta,
    BG_HEIGHT,
    seam + delta,
    0,
    rightWidth - delta,
    BG_HEIGHT,
  )
  // Wrap the last `delta` pixels into the seam so there is no visible gap.
  ctx.drawImage(bg, BG_WIDTH - delta, 0, delta, BG_HEIGHT, seam, 0, delta, BG_HEIGHT)

  return canvas
}

function base64Of(canvas: HTMLCanvasElement, type: string, quality?: number): string {
  const url = canvas.toDataURL(type, quality)
  return url.slice(url.indexOf(',') + 1)
}

function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360
}

function angularDistance(a: number, b: number): number {
  const diff = (((a - b) % 360) + 360) % 360
  return Math.min(diff, 360 - diff)
}

function parsePoint(value: unknown): { x: number; y: number } | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (typeof record.x !== 'number' || typeof record.y !== 'number') return null
  if (!Number.isFinite(record.x) || !Number.isFinite(record.y)) return null
  return { x: record.x, y: record.y }
}

function parsePoints(value: unknown): Array<{ x: number; y: number }> | null {
  if (!Array.isArray(value)) return null
  const points = value.map(parsePoint)
  if (points.some((point) => point === null)) return null
  return points as Array<{ x: number; y: number }>
}

function parseNumber(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return value
}

function within(box: Box, point: { x: number; y: number }, padding = 6): boolean {
  return (
    point.x >= box.x - padding &&
    point.x <= box.x + box.width + padding &&
    point.y >= box.y - padding &&
    point.y <= box.y + box.height + padding
  )
}

function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value)
}

function isTrackPoint(value: unknown): value is TrackPoint {
  if (!value || typeof value !== 'object') return false
  const point = value as Record<string, unknown>
  return (
    typeof point.x === 'number' &&
    isFiniteNumber(point.x) &&
    typeof point.y === 'number' &&
    isFiniteNumber(point.y) &&
    typeof point.t === 'number' &&
    isFiniteNumber(point.t)
  )
}

function isHumanTrack(points: unknown, pointX: number): boolean {
  if (!Array.isArray(points) || points.length < MIN_TRACK_POINTS) return false
  if (!points.every(isTrackPoint)) return false

  const list = points as TrackPoint[]
  const first = list[0]!
  const last = list[list.length - 1]!
  const duration = last.t - first.t

  if (duration < MIN_TRACK_MS || duration > 30_000) return false
  if (Math.abs(last.x - pointX) > TOLERANCE) return false

  for (let index = 1; index < list.length; index += 1) {
    const previous = list[index - 1]!
    const current = list[index]!
    if (current.t < previous.t) return false
    if (current.x < previous.x - 3) return false
    if (current.x - previous.x > 160) return false
  }

  return true
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Dev-only OpenCaptcha simulator.
 * It produces realistic payloads, gallery assets (with a procedural fallback)
 * and a simplified server-side security baseline so the playground works
 * without a backend.
 *
 * This is a demo, not a security boundary.
 */
export function createMockCaptchaProvider(
  options: MockCaptchaProviderOptions = {},
): CaptchaProvider {
  const challenges = new Map<string, MockEntry>()
  const failures = new Map<string, FailureEntry>()
  const locks = new Map<string, number>()
  let sequence = 0

  const assetBaseUrl = options.assetsBaseUrl?.replace(/\/+$/, '') ?? ''
  const useAssets = options.useAssets !== false && assetBaseUrl.length > 0
  const backgroundCache = new Map<string, Promise<HTMLImageElement>>()
  const iconCache = new Map<string, Promise<LoadedIcon>>()
  let assetManifestPromise: Promise<AssetManifest | null> | null = null

  function loadAssetManifest(): Promise<AssetManifest | null> {
    if (!useAssets) return Promise.resolve(null)
    if (!assetManifestPromise) {
      const pending = fetch(joinAssetUrl(assetBaseUrl, 'manifest.json'))
        .then(async (response) => {
          if (!response.ok) return null
          const manifest = (await response.json()) as Partial<AssetManifest>
          if (!Array.isArray(manifest.backgrounds) || !Array.isArray(manifest.icons)) return null
          return manifest as AssetManifest
        })
        .catch(() => null)
      assetManifestPromise = pending
      void pending.then((manifest) => {
        // Allow a later challenge to retry after a transient network failure.
        if (!manifest) assetManifestPromise = null
      })
    }
    return assetManifestPromise
  }

  async function photoBackground(forRotate: boolean): Promise<HTMLCanvasElement | null> {
    if (!useAssets) return null
    const manifest = await loadAssetManifest()
    if (!manifest || manifest.backgrounds.length === 0) return null

    let pool = manifest.backgrounds
    if (forRotate) {
      const oriented = pool.filter((item) => item.tags?.some((tag) => ROTATE_TAGS.has(tag)))
      if (oriented.length > 0) pool = oriented
    }

    const asset = pool[Math.floor(Math.random() * pool.length)]!
    try {
      const image = await loadCachedImage(
        joinAssetUrl(assetBaseUrl, `backgrounds/${asset.file}`),
        backgroundCache,
        'anonymous',
      )
      const canvas = document.createElement('canvas')
      canvas.width = BG_WIDTH
      canvas.height = BG_HEIGHT
      const ctx = get2d(canvas)
      ctx.drawImage(image, 0, 0, BG_WIDTH, BG_HEIGHT)
      return canvas
    } catch {
      return null
    }
  }

  function loadAssetIcon(icon: AssetIcon): Promise<LoadedIcon> {
    const url = joinAssetUrl(assetBaseUrl, `icons/${icon.svg}`)
    const existing = iconCache.get(url)
    if (existing) return existing
    const pending = (async () => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Failed to load ${url}`)
      const svg = await response.text()
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
      return { dataUrl, image: await loadImage(dataUrl) }
    })()
    iconCache.set(url, pending)
    pending.catch(() => iconCache.delete(url))
    return pending
  }

  async function drawAssetIconTargets(
    ctx: CanvasRenderingContext2D,
    manifest: AssetManifest,
  ): Promise<{ words: string[]; boxes: Box[]; iconImages: string[] }> {
    const picked = shuffle(manifest.icons).slice(0, 5)
    const loaded = await Promise.all(
      picked.map(async (icon) => ({ icon, ...(await loadAssetIcon(icon)) })),
    )

    const columns = 4
    const rows = 2
    const cellWidth = BG_WIDTH / columns
    const cellHeight = BG_HEIGHT / rows
    const cells = shuffle(Array.from({ length: columns * rows }, (_, index) => index))

    const placements = loaded.map((entry, index) => {
      const cell = cells[index] ?? index
      const column = cell % columns
      const row = Math.floor(cell / columns)
      const size = randomInt(66, 78)
      const padding = 10
      const tile = size + padding * 2
      const x = Math.round(
        Math.min(
          BG_WIDTH - tile - 12,
          Math.max(12, column * cellWidth + (cellWidth - tile) / 2 + randomInt(-12, 12)),
        ),
      )
      const y = Math.round(
        Math.min(
          BG_HEIGHT - tile - 12,
          Math.max(12, row * cellHeight + (cellHeight - tile) / 2 + randomInt(-10, 10)),
        ),
      )
      drawIconMark(ctx, x + padding, y + padding, entry.image, size)
      return { ...entry, box: { x, y, width: tile, height: tile } }
    })

    const targets = shuffle(placements).slice(0, 3)
    return {
      words: targets.map((target) => target.icon.label?.en ?? target.icon.name),
      boxes: targets.map((target) => target.box),
      iconImages: targets.map((target) => target.dataUrl),
    }
  }

  async function createAssetIconTargets(
    ctx: CanvasRenderingContext2D,
  ): Promise<{ words: string[]; boxes: Box[]; iconImages: string[] } | null> {
    const manifest = await loadAssetManifest()
    if (!manifest || manifest.icons.length < 5) return null
    try {
      return await drawAssetIconTargets(ctx, manifest)
    } catch {
      return null
    }
  }

  async function createChallengeBackground(type: CaptchaType): Promise<HTMLCanvasElement> {
    const photo = await photoBackground(type === 'rotate')
    if (photo) {
      const ctx = get2d(photo)
      const alpha = type === 'words' || type === 'sentence' ? 0.34 : 0.24
      ctx.fillStyle = `rgba(2, 6, 23, ${alpha})`
      ctx.fillRect(0, 0, BG_WIDTH, BG_HEIGHT)
      return photo
    }
    return createBackground(type === 'rotate' ? pick(ROTATE_STYLES) : undefined)
  }

  function isLocked(clientId: string): boolean {
    const until = locks.get(clientId) ?? 0
    return Date.now() < until
  }

  function registerFailure(clientId: string): void {
    const now = Date.now()
    const entry = failures.get(clientId)

    if (!entry || entry.resetAt <= now) {
      failures.set(clientId, { count: 1, resetAt: now + FAILURE_WINDOW })
      return
    }

    entry.count += 1
    if (entry.count >= MAX_FAILURES) {
      locks.set(clientId, now + LOCK_MS)
      failures.delete(clientId)
    }
  }

  function fail(clientId: string, code: string, message: string): Promise<never> {
    registerFailure(clientId)
    return Promise.reject(new CaptchaError(code, message))
  }

  function prune(): void {
    const now = Date.now()
    for (const [key, entry] of challenges) {
      if (entry.expiresAt < now) challenges.delete(key)
    }
  }

  function registerChallenge(target: MockTarget, clientId: string): string {
    sequence += 1
    const challengeId = `mock-${Date.now()}-${sequence}`
    challenges.set(challengeId, {
      target,
      clientId,
      expiresAt: Date.now() + CHALLENGE_TTL,
    })
    return challengeId
  }

  return {
    async challenge({ type, clientId }) {
      if (isLocked(clientId)) {
        throw new CaptchaError(CAPTCHA_ERROR_CODES.rateLimited, 'Too many captcha requests')
      }

      await delay(randomInt(320, 700))
      prune()

      if (type === 'pow') {
        const salt = randomHex(16)
        const difficulty = POW_DIFFICULTY
        const challengeId = registerChallenge({ kind: 'pow', salt, difficulty }, clientId)

        return {
          type: 'pow',
          challengeId,
          algorithm: 'SHA-256',
          salt,
          difficulty,
          expiresIn: CHALLENGE_TTL / 1000,
        } satisfies CaptchaChallenge
      }

      const background = await createChallengeBackground(type)
      const ctx = get2d(background)

      if (type === 'slide') {
        const x = randomInt(120, BG_WIDTH - PIECE_SIZE - 120)
        const y = randomInt(36, BG_HEIGHT - PIECE_SIZE - 36)
        const piece = createJigsaw(background, x, y)
        cutHole(ctx, x, y)
        const decoy = pickDecoy(x, y)
        if (decoy) cutHole(ctx, decoy.x, decoy.y)

        const challengeId = registerChallenge({ kind: 'slide', x, y }, clientId)

        return {
          type: 'slide',
          challengeId,
          backgroundImage: base64Of(background, 'image/jpeg', 0.92),
          imageMimeType: 'image/jpeg',
          pieceImage: base64Of(piece, 'image/png'),
          pieceY: y,
          expiresIn: CHALLENGE_TTL / 1000,
        } satisfies CaptchaChallenge
      }

      if (type === 'words' || type === 'icon' || type === 'sentence') {
        const assetTargets = type === 'icon' ? await createAssetIconTargets(ctx) : null
        const { words, boxes } =
          assetTargets ??
          (type === 'words'
            ? drawWordTargets(ctx)
            : type === 'icon'
              ? drawIconTargets(ctx)
              : drawSentenceTargets(ctx))
        const challengeId = registerChallenge({ kind: 'words', boxes }, clientId)

        return {
          type,
          challengeId,
          backgroundImage: base64Of(background, 'image/jpeg', 0.92),
          imageMimeType: 'image/jpeg',
          words,
          ...(assetTargets ? { iconImages: assetTargets.iconImages } : {}),
          expiresIn: CHALLENGE_TTL / 1000,
        } satisfies CaptchaChallenge
      }

      if (type === 'rotate') {
        const direction = Math.random() < 0.5 ? 1 : -1
        const baked = direction * randomInt(15, 75)
        const image = bakeRotation(background, baked)
        const challengeId = registerChallenge(
          { kind: 'rotate', angle: normalizeAngle(-baked) },
          clientId,
        )

        return {
          type: 'rotate',
          challengeId,
          backgroundImage: base64Of(image, 'image/jpeg', 0.92),
          imageMimeType: 'image/jpeg',
          tolerance: ROTATE_TOLERANCE,
          expiresIn: CHALLENGE_TTL / 1000,
        } satisfies CaptchaChallenge
      }

      if (type === 'concat') {
        const seam = 0.4 + Math.random() * 0.2
        const offset = randomInt(40, 110)
        const image = bakeConcat(background, seam, offset)
        const challengeId = registerChallenge({ kind: 'concat', offset }, clientId)

        return {
          type: 'concat',
          challengeId,
          backgroundImage: base64Of(image, 'image/jpeg', 0.92),
          imageMimeType: 'image/jpeg',
          seam,
          expiresIn: CHALLENGE_TTL / 1000,
        } satisfies CaptchaChallenge
      }

      throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Unsupported challenge type')
    },

    async answer({ type, challengeId, clientId, answer, track }) {
      if (isLocked(clientId)) {
        throw new CaptchaError(CAPTCHA_ERROR_CODES.rateLimited, 'Captcha temporarily locked')
      }

      await delay(randomInt(240, 520))

      const entry = challenges.get(challengeId)
      challenges.delete(challengeId)

      if (!entry || entry.expiresAt < Date.now()) {
        throw new CaptchaError(CAPTCHA_ERROR_CODES.expired, 'Captcha challenge expired')
      }
      if (entry.clientId !== clientId) {
        return fail(clientId, CAPTCHA_ERROR_CODES.clientMismatch, 'Captcha client mismatch')
      }

      const target = entry.target
      const isClickType: CaptchaType[] = ['words', 'icon', 'sentence']

      if (type === 'slide') {
        if (target.kind !== 'slide') {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Challenge type mismatch')
        }
        const point = parsePoint(answer)
        if (!point) return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Invalid answer payload')
        if (Math.abs(point.x - target.x) > TOLERANCE || Math.abs(point.y - target.y) > 2) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha coordinate mismatch')
        }
        if (!isHumanTrack(track, point.x)) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha trace rejected')
        }
      } else if (isClickType.includes(type)) {
        if (target.kind !== 'words') {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Challenge type mismatch')
        }
        const points = parsePoints((answer as { points?: unknown }).points)
        if (!points || points.length !== target.boxes.length) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha point count mismatch')
        }

        const matches = points.every((point, index) => within(target.boxes[index]!, point))
        if (!matches) return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha word mismatch')
      } else if (type === 'rotate') {
        if (target.kind !== 'rotate') {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Challenge type mismatch')
        }
        const angle = parseNumber((answer as { angle?: unknown }).angle)
        if (angle === null) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Invalid answer payload')
        }
        if (angularDistance(normalizeAngle(angle), target.angle) > ROTATE_TOLERANCE) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha rotation mismatch')
        }
      } else if (type === 'concat') {
        if (target.kind !== 'concat') {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Challenge type mismatch')
        }
        const offset = parseNumber((answer as { offset?: unknown }).offset)
        if (offset === null) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Invalid answer payload')
        }
        if (Math.abs(offset - target.offset) > CONCAT_TOLERANCE) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha alignment mismatch')
        }
        if (!isHumanTrack(track, offset)) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha trace rejected')
        }
      } else if (type === 'pow') {
        if (target.kind !== 'pow') {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Challenge type mismatch')
        }
        if (!globalThis.crypto?.subtle) {
          throw new CaptchaError(CAPTCHA_ERROR_CODES.unavailable, 'Web Crypto is unavailable')
        }
        const solution = (answer as { solution?: unknown }).solution
        if (typeof solution !== 'string' || !/^\d{1,12}$/.test(solution)) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Invalid proof of work')
        }
        const digest = await sha256Hex(target.salt + solution)
        if (!digest.startsWith('0'.repeat(target.difficulty))) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Proof of work rejected')
        }
      } else {
        return fail(clientId, CAPTCHA_ERROR_CODES.misconfigured, 'Unsupported challenge type')
      }

      failures.delete(clientId)
      return { verification: `mock-verify-${Date.now()}-${sequence}` }
    },
  }
}
