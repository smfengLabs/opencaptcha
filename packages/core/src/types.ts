export type CaptchaType = 'slide' | 'words'
export type CaptchaMode = CaptchaType | 'smart'
export type CaptchaStatus = 'idle' | 'checking' | 'success' | 'fail'

export interface CaptchaTrackPoint {
  /** Natural x coordinate on the challenge image. */
  x: number
  /** Pointer y relative to the drag bar. */
  y: number
  /** Milliseconds since the drag started. */
  t: number
}

export interface CaptchaChallengeBase {
  type: CaptchaType
  /** Opaque challenge id. Never contains the answer. */
  challengeId: string
  /** Base64 image bytes, or a complete data URL. */
  backgroundImage: string
  imageMimeType: string
  /** Seconds until the challenge expires. */
  expiresIn: number
}

export interface SlideChallenge extends CaptchaChallengeBase {
  type: 'slide'
  /** Base64 PNG strip with a transparent background. */
  pieceImage: string
  /** Real piece Y coordinate in natural image pixels. */
  pieceY?: number
}

export interface WordsChallenge extends CaptchaChallengeBase {
  type: 'words'
  /** Target words in the required click order. */
  words: string[]
}

export type CaptchaChallenge = SlideChallenge | WordsChallenge

export interface CaptchaChallengeRequest {
  type: CaptchaType
  clientId: string
  ts: number
}

export interface SlideAnswer {
  x: number
  y: number
}

export interface WordsAnswer {
  points: Array<{ x: number; y: number }>
}

export type CaptchaAnswer = SlideAnswer | WordsAnswer

export interface CaptchaAnswerRequest {
  type: CaptchaType
  challengeId: string
  clientId: string
  answer: CaptchaAnswer
  track: CaptchaTrackPoint[]
  ts: number
}

export interface CaptchaAnswerResult {
  /** One-time verification token consumed by the business endpoint. */
  verification: string
}

export interface CaptchaSubmit {
  answer: CaptchaAnswer
  track: CaptchaTrackPoint[]
  trackPoints: number
}

export interface CaptchaAssessInput {
  clientId: string
  ts: number
}

export type CaptchaAssessResult =
  { action: 'pass'; verification: string } | { action: 'challenge'; type?: CaptchaType }

export type CaptchaAssessor = (input: CaptchaAssessInput) => Promise<CaptchaAssessResult>

export interface CaptchaSuccessPayload {
  verification: string
  trackPoints: number
}

export class CaptchaError extends Error {
  readonly code: string

  constructor(code: string, message?: string) {
    super(message || code)
    this.name = 'CaptchaError'
    this.code = code
  }
}

export const CAPTCHA_ERROR_CODES = {
  expired: 'captcha.expired',
  invalid: 'captcha.invalid',
  clientMismatch: 'captcha.client_mismatch',
  rateLimited: 'captcha.rate_limited',
  misconfigured: 'captcha.misconfigured',
  unavailable: 'captcha.unavailable',
} as const

/** Resolves with the challenge, rejects with CaptchaError on failure. */
export interface CaptchaProvider {
  challenge(input: CaptchaChallengeRequest): Promise<CaptchaChallenge>
  answer(input: CaptchaAnswerRequest): Promise<CaptchaAnswerResult>
}

export const CAPTCHA_ENDPOINTS = {
  assess: '/captcha/assess',
  challenge: '/captcha/challenge',
  answer: '/captcha/answer',
} as const
