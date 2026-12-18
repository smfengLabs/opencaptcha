import type { CaptchaChallenge, CaptchaStatus, CaptchaSubmit } from '@opencaptcha/core'

export interface RendererContext {
  challenge: CaptchaChallenge
  width: number
  height: number
  barHeight: number
  t: (key: string, params?: Record<string, string | number>) => string
  onReady(): void
  onSubmit(submit: CaptchaSubmit): void
  onError(message: string): void
}

export interface ChallengeRenderer {
  element: HTMLElement
  setStatus?(status: CaptchaStatus): void
  destroy(): void
}

export type RendererFactory = (context: RendererContext) => ChallengeRenderer
