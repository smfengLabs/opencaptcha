/** Protocol version. Bump when the wire format changes incompatibly. */
export const CAPTCHA_PROTOCOL_VERSION = 1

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
  /** Opaque challenge id. Never contains the answer. */
  challengeId: string
  /** Seconds until the challenge expires. */
  expiresIn: number
}

/** Base for challenges rendered on top of a background image. */
export interface ImageChallengeBase extends CaptchaChallengeBase {
  /** Base64 image bytes, or a complete data URL. */
  backgroundImage: string
  imageMimeType: string
}

export interface SlideChallenge extends ImageChallengeBase {
  type: 'slide'
  /** Base64 PNG strip with a transparent background. */
  pieceImage: string
  /** Real piece Y coordinate in natural image pixels. */
  pieceY?: number
}

/**
 * `words`, `icon` and `sentence` share the same click-point answer shape.
 * `words` lists the targets in click order; `icon` does the same with icons;
 * `sentence` lists the characters of the phrase in reading order.
 */
export interface WordsChallenge extends ImageChallengeBase {
  type: 'words' | 'icon' | 'sentence'
  /** Target labels in the required click order. */
  words: string[]
  /**
   * Icon challenge only: image data URLs that match `words`, in the same order.
   * Renderers show these images instead of plain text when present.
   */
  iconImages?: string[]
}

export interface RotateChallenge extends ImageChallengeBase {
  type: 'rotate'
  /** Accepted absolute rotation error in degrees (display hint only). */
  tolerance?: number
}

export interface ConcatChallenge extends ImageChallengeBase {
  type: 'concat'
  /** Horizontal position of the seam as a fraction of width (display hint). */
  seam?: number
}

/** Invisible challenge: find a nonce whose hash starts with `difficulty` zero hex digits. */
export interface PowChallenge extends CaptchaChallengeBase {
  type: 'pow'
  algorithm: 'SHA-256'
  /** Random per-challenge salt prepended to the nonce. */
  salt: string
  /** Number of leading zero hex digits the digest must have. */
  difficulty: number
}

/**
 * Challenge type registry.
 *
 * Third-party challenge types can be added with TypeScript declaration merging:
 *
 * ```ts
 * declare module '@opencaptcha/core' {
 *   interface CaptchaChallengeMap {
 *     text: TextChallenge
 *   }
 * }
 * ```
 */
export interface CaptchaChallengeMap {
  slide: SlideChallenge
  words: WordsChallenge
  icon: WordsChallenge
  sentence: WordsChallenge
  rotate: RotateChallenge
  concat: ConcatChallenge
  pow: PowChallenge
}

export type CaptchaType = keyof CaptchaChallengeMap & string
export type CaptchaMode = CaptchaType | 'smart'
export type CaptchaChallenge = CaptchaChallengeMap[CaptchaType]

export interface SlideAnswer {
  x: number
  y: number
}

export interface WordsAnswer {
  points: Array<{ x: number; y: number }>
}

export interface RotateAnswer {
  /** Absolute rotation applied by the user, in degrees (0–360). */
  angle: number
}

export interface ConcatAnswer {
  /** Horizontal distance the seam was moved, in natural image pixels. */
  offset: number
}

export interface PowAnswer {
  /** Nonce that satisfies the proof-of-work difficulty. */
  solution: string
}

/** Answer registry. Keep the keys in sync with `CaptchaChallengeMap`. */
export interface CaptchaAnswerMap {
  slide: SlideAnswer
  words: WordsAnswer
  icon: WordsAnswer
  sentence: WordsAnswer
  rotate: RotateAnswer
  concat: ConcatAnswer
  pow: PowAnswer
}

export type CaptchaAnswer = CaptchaAnswerMap[CaptchaType]

export interface CaptchaChallengeRequest {
  type: CaptchaType
  clientId: string
  ts: number
}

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

export interface CaptchaSubmit<A extends CaptchaAnswer = CaptchaAnswer> {
  answer: A
  track: CaptchaTrackPoint[]
  trackPoints: number
}

export interface CaptchaAssessInput {
  clientId: string
  ts: number
  /** Last challenge type shown in the same flow; backends can use it to rotate. */
  previousType?: CaptchaType
}

export type CaptchaAssessResult =
  { action: 'pass'; verification: string } | { action: 'challenge'; type?: CaptchaType }

export type CaptchaAssessor = (input: CaptchaAssessInput) => Promise<CaptchaAssessResult>

export interface CaptchaSuccessPayload {
  verification: string
  trackPoints: number
}

/** Optional capability advertisement a backend can expose. */
export interface CaptchaCapabilities {
  protocolVersion: number
  types: CaptchaType[]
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
  cancelled: 'captcha.cancelled',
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
