export const CAPTCHA_BG_WIDTH = 620
export const CAPTCHA_BG_HEIGHT = 517

export const CAPTCHA_BACKGROUND_STYLES = [
  'aurora',
  'skyline',
  'waves',
  'lowpoly',
  'mosaic',
  'nebula',
] as const

export type CaptchaBackgroundStyle = (typeof CAPTCHA_BACKGROUND_STYLES)[number]

type Palette = readonly [string, string, string, string]

const PALETTES: readonly Palette[] = [
  ['#0f172a', '#1e3a8a', '#0ea5e9', '#22d3ee'],
  ['#1f2937', '#7c3aed', '#ec4899', '#f59e0b'],
  ['#052e16', '#166534', '#22c55e', '#a3e635'],
  ['#431407', '#9a3412', '#f97316', '#facc15'],
  ['#0b1120', '#334155', '#64748b', '#e2e8f0'],
  ['#2e1065', '#7e22ce', '#c026d3', '#f0abfc'],
]

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function randInt(min: number, max: number): number {
  return Math.floor(rand(min, max + 1))
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

function fillBase(ctx: CanvasRenderingContext2D, palette: Palette): void {
  const gradient = ctx.createLinearGradient(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)
  gradient.addColorStop(0, palette[0])
  gradient.addColorStop(0.55, palette[1])
  gradient.addColorStop(1, palette[2])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)
}

function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'transparent')
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawAurora(ctx: CanvasRenderingContext2D, palette: Palette): void {
  fillBase(ctx, palette)

  for (let index = 0; index < 10; index += 1) {
    glow(
      ctx,
      rand(0, CAPTCHA_BG_WIDTH),
      rand(0, CAPTCHA_BG_HEIGHT),
      rand(50, 180),
      pick([palette[2], palette[3]]),
      rand(0.12, 0.3),
    )
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1.5
  for (let line = 0; line < 6; line += 1) {
    const baseY = rand(20, CAPTCHA_BG_HEIGHT - 20)
    const amplitude = rand(8, 26)
    ctx.beginPath()
    for (let x = 0; x <= CAPTCHA_BG_WIDTH; x += 18) {
      const y = baseY + Math.sin((x + line * 42) / 64) * amplitude
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

function drawSkyline(ctx: CanvasRenderingContext2D, palette: Palette): void {
  const sky = ctx.createLinearGradient(0, 0, 0, CAPTCHA_BG_HEIGHT)
  sky.addColorStop(0, palette[0])
  sky.addColorStop(0.65, palette[1])
  sky.addColorStop(1, palette[2])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)

  const sunX = rand(CAPTCHA_BG_WIDTH * 0.15, CAPTCHA_BG_WIDTH * 0.85)
  const sunY = rand(44, 112)
  const sunRadius = rand(24, 44)
  glow(ctx, sunX, sunY, sunRadius * 2.6, palette[3], 0.3)
  ctx.fillStyle = palette[3]
  ctx.beginPath()
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2)
  ctx.fill()

  let x = -20
  while (x < CAPTCHA_BG_WIDTH) {
    const width = rand(24, 72)
    const height = rand(60, 210)
    const top = CAPTCHA_BG_HEIGHT - height
    ctx.globalAlpha = rand(0.75, 1)
    ctx.fillStyle = pick([palette[0], palette[1], '#0b1220', '#111827'])
    ctx.fillRect(x, top, width, height)

    for (let windowY = top + 10; windowY < CAPTCHA_BG_HEIGHT - 10; windowY += 14) {
      for (let windowX = x + 8; windowX < x + width - 8; windowX += 12) {
        if (Math.random() > 0.35) {
          ctx.fillStyle = 'rgba(255,255,255,0.5)'
          ctx.fillRect(windowX, windowY, 3, 5)
        }
      }
    }

    ctx.globalAlpha = 1
    x += width + rand(2, 10)
  }

  ctx.fillStyle = 'rgba(2,6,23,0.9)'
  ctx.fillRect(0, CAPTCHA_BG_HEIGHT - 14, CAPTCHA_BG_WIDTH, 14)
}

function drawWaves(ctx: CanvasRenderingContext2D, palette: Palette): void {
  fillBase(ctx, palette)

  for (let layer = 0; layer < 6; layer += 1) {
    const baseY = CAPTCHA_BG_HEIGHT * (0.2 + layer * 0.12)
    const amplitude = rand(12, 28)
    const phase = rand(0, Math.PI * 2)

    ctx.beginPath()
    ctx.moveTo(0, baseY)
    for (let x = 0; x <= CAPTCHA_BG_WIDTH; x += 10) {
      const wave =
        Math.sin((x / CAPTCHA_BG_WIDTH) * Math.PI * 2 + phase) * amplitude +
        Math.sin((x / CAPTCHA_BG_WIDTH) * Math.PI * 6 + layer) * amplitude * 0.4
      ctx.lineTo(x, baseY + wave)
    }
    ctx.lineTo(CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)
    ctx.lineTo(0, CAPTCHA_BG_HEIGHT)
    ctx.closePath()

    ctx.globalAlpha = 0.25 + layer * 0.08
    ctx.fillStyle = pick([palette[1], palette[2], palette[3]])
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
}

function drawLowPoly(ctx: CanvasRenderingContext2D, palette: Palette): void {
  fillBase(ctx, palette)

  const columns = 7
  const rows = 5
  const points: Array<Array<{ x: number; y: number }>> = []

  for (let row = 0; row <= rows; row += 1) {
    points[row] = []
    for (let column = 0; column <= columns; column += 1) {
      const edgeX = column === 0 || column === columns
      const edgeY = row === 0 || row === rows
      points[row][column] = {
        x: column * (CAPTCHA_BG_WIDTH / columns) + (edgeX ? 0 : rand(-20, 20)),
        y: row * (CAPTCHA_BG_HEIGHT / rows) + (edgeY ? 0 : rand(-16, 16)),
      }
    }
  }

  function triangle(
    a: { x: number; y: number },
    b: { x: number; y: number },
    c: { x: number; y: number },
  ): void {
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.lineTo(c.x, c.y)
    ctx.closePath()
    ctx.globalAlpha = rand(0.45, 0.85)
    ctx.fillStyle = pick(palette)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.lineWidth = 1
    ctx.stroke()
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      triangle(points[row][column], points[row][column + 1], points[row + 1][column])
      triangle(points[row][column + 1], points[row + 1][column + 1], points[row + 1][column])
    }
  }
}

function drawMosaic(ctx: CanvasRenderingContext2D, palette: Palette): void {
  fillBase(ctx, palette)
  ctx.fillStyle = 'rgba(2,6,23,0.18)'
  ctx.fillRect(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)

  for (let index = 0; index < 70; index += 1) {
    ctx.globalAlpha = rand(0.15, 0.55)
    ctx.fillStyle = pick(palette)
    ctx.fillRect(
      rand(-20, CAPTCHA_BG_WIDTH),
      rand(-10, CAPTCHA_BG_HEIGHT),
      rand(30, 140),
      rand(20, 90),
    )
  }
  ctx.globalAlpha = 1

  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1
  for (let line = 0; line < 18; line += 1) {
    const x = rand(0, CAPTCHA_BG_WIDTH)
    const y = rand(0, CAPTCHA_BG_HEIGHT)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + rand(-140, 140), y + rand(-80, 80))
    ctx.stroke()
  }
}

function drawNebula(ctx: CanvasRenderingContext2D, palette: Palette): void {
  const gradient = ctx.createLinearGradient(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)
  gradient.addColorStop(0, '#020617')
  gradient.addColorStop(1, palette[0])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)

  for (let index = 0; index < 7; index += 1) {
    glow(
      ctx,
      rand(0, CAPTCHA_BG_WIDTH),
      rand(0, CAPTCHA_BG_HEIGHT),
      rand(70, 220),
      pick([palette[2], palette[3], palette[1]]),
      rand(0.12, 0.32),
    )
  }

  for (let index = 0; index < 190; index += 1) {
    const size = Math.random() > 0.9 ? 2 : 1
    ctx.fillStyle = `rgba(255,255,255,${rand(0.25, 0.9)})`
    ctx.fillRect(rand(0, CAPTCHA_BG_WIDTH), rand(0, CAPTCHA_BG_HEIGHT), size, size)
  }
}

function addGrain(ctx: CanvasRenderingContext2D): void {
  for (let index = 0; index < 1600; index += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'
    ctx.fillRect(randInt(0, CAPTCHA_BG_WIDTH - 1), randInt(0, CAPTCHA_BG_HEIGHT - 1), 1, 1)
  }
}

function addVignette(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createRadialGradient(
    CAPTCHA_BG_WIDTH / 2,
    CAPTCHA_BG_HEIGHT / 2,
    Math.min(CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT) * 0.2,
    CAPTCHA_BG_WIDTH / 2,
    CAPTCHA_BG_HEIGHT / 2,
    Math.max(CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT) * 0.7,
  )
  gradient.addColorStop(0, 'rgba(0,0,0,0)')
  gradient.addColorStop(1, 'rgba(0,0,0,0.32)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CAPTCHA_BG_WIDTH, CAPTCHA_BG_HEIGHT)
}

const PAINTERS: Record<
  CaptchaBackgroundStyle,
  (ctx: CanvasRenderingContext2D, palette: Palette) => void
> = {
  aurora: drawAurora,
  skyline: drawSkyline,
  waves: drawWaves,
  lowpoly: drawLowPoly,
  mosaic: drawMosaic,
  nebula: drawNebula,
}

/**
 * Dev-only procedural background generator: no AI, no external images.
 * Each refresh picks a random scene + palette so the whole background
 * changes, not just a few bubbles.
 */
export function createCaptchaBackground(style?: CaptchaBackgroundStyle): {
  canvas: HTMLCanvasElement
  style: CaptchaBackgroundStyle
} {
  const canvas = document.createElement('canvas')
  canvas.width = CAPTCHA_BG_WIDTH
  canvas.height = CAPTCHA_BG_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D is unavailable')

  const palette = pick(PALETTES)
  const selected = style ?? pick(CAPTCHA_BACKGROUND_STYLES)

  PAINTERS[selected](ctx, palette)
  addGrain(ctx)
  addVignette(ctx)

  return { canvas, style: selected }
}
