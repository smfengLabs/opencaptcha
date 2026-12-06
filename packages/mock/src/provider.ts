import {
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  type CaptchaChallenge,
  type CaptchaProvider,
} from '@opencaptcha/core'
import { CAPTCHA_BG_HEIGHT, CAPTCHA_BG_WIDTH, createCaptchaBackground } from './backgrounds.js'

const BG_WIDTH = CAPTCHA_BG_WIDTH
const BG_HEIGHT = CAPTCHA_BG_HEIGHT
const PIECE_BASE = 60
const PIECE_BUMP = 12
const PIECE_SIZE = PIECE_BASE + PIECE_BUMP
const TOLERANCE = 8
const CHALLENGE_TTL = 120_000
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

const CLICK_WORD_FONTS = [
  '"STKaiti", "KaiTi", "Kaiti SC", "Kaiti TC", serif',
  '"STSong", "SimSun", "Songti SC", serif',
  '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
]
const CLICK_WORD_COLORS = [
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

type MockTarget = { kind: 'slide'; x: number; y: number } | { kind: 'words'; boxes: Box[] }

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

function createBackground(): HTMLCanvasElement {
  return createCaptchaBackground().canvas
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

function drawWords(ctx: CanvasRenderingContext2D): { words: string[]; boxes: Box[] } {
  const chars = shuffle(CLICK_WORDS).slice(0, 5)
  const placed: Array<{ char: string; box: Box }> = []
  const columns = 4
  const rows = 2
  const cellWidth = BG_WIDTH / columns
  const cellHeight = BG_HEIGHT / rows
  // Scatter five glyphs across eight cells so the layout feels less like a grid.
  const cells = shuffle(Array.from({ length: columns * rows }, (_, index) => index)).slice(0, 5)

  chars.forEach((char, index) => {
    const cell = cells[index] ?? index
    const column = cell % columns
    const row = Math.floor(cell / columns)
    const size = randomInt(36, 56)
    const font = `${pick([400, 600, 700])} ${size}px ${pick(CLICK_WORD_FONTS)}`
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
    ctx.fillStyle = pick(CLICK_WORD_COLORS)
    ctx.shadowColor = 'rgba(255,255,255,0.75)'
    ctx.shadowBlur = 7
    ctx.fillText(char, 0, 0)
    ctx.restore()

    placed.push({ char, box })
  })

  const targets = shuffle(placed).slice(0, 3)
  return {
    words: targets.map((item) => item.char),
    boxes: targets.map((item) => item.box),
  }
}

function base64Of(canvas: HTMLCanvasElement, type: string, quality?: number): string {
  const url = canvas.toDataURL(type, quality)
  return url.slice(url.indexOf(',') + 1)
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

/**
 * Dev-only OpenCaptcha simulator.
 * It produces realistic payloads, procedural backgrounds and a simplified
 * server-side security baseline so the playground works without a backend.
 *
 * This is a demo, not a security boundary.
 */
export function createMockCaptchaProvider(): CaptchaProvider {
  const challenges = new Map<string, MockEntry>()
  const failures = new Map<string, FailureEntry>()
  const locks = new Map<string, number>()
  let sequence = 0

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

  return {
    async challenge({ type, clientId }) {
      if (isLocked(clientId)) {
        throw new CaptchaError(CAPTCHA_ERROR_CODES.rateLimited, 'Too many captcha requests')
      }

      await delay(randomInt(320, 700))

      const background = createBackground()
      const ctx = get2d(background)
      prune()

      sequence += 1
      const now = Date.now()
      const challengeId = `mock-${now}-${sequence}`

      if (type === 'slide') {
        const x = randomInt(120, BG_WIDTH - PIECE_SIZE - 120)
        const y = randomInt(36, BG_HEIGHT - PIECE_SIZE - 36)
        const piece = createJigsaw(background, x, y)
        cutHole(ctx, x, y)
        const decoy = pickDecoy(x, y)
        if (decoy) cutHole(ctx, decoy.x, decoy.y)

        challenges.set(challengeId, {
          target: { kind: 'slide', x, y },
          clientId,
          expiresAt: now + CHALLENGE_TTL,
        })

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

      if (type === 'words') {
        const { words, boxes } = drawWords(ctx)

        challenges.set(challengeId, {
          target: { kind: 'words', boxes },
          clientId,
          expiresAt: now + CHALLENGE_TTL,
        })

        return {
          type: 'words',
          challengeId,
          backgroundImage: base64Of(background, 'image/jpeg', 0.92),
          imageMimeType: 'image/jpeg',
          words,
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
      } else if (type === 'words') {
        if (target.kind !== 'words') {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Challenge type mismatch')
        }
        const points = parsePoints((answer as { points?: unknown }).points)
        if (!points || points.length !== target.boxes.length) {
          return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha point count mismatch')
        }

        const matches = points.every((point, index) => within(target.boxes[index]!, point))
        if (!matches) return fail(clientId, CAPTCHA_ERROR_CODES.invalid, 'Captcha word mismatch')
      } else {
        return fail(clientId, CAPTCHA_ERROR_CODES.misconfigured, 'Unsupported challenge type')
      }

      failures.delete(clientId)
      return { verification: `mock-verify-${Date.now()}-${sequence}` }
    },
  }
}
