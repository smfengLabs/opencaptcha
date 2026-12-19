import {
  CAPTCHA_ENDPOINTS,
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  type CaptchaAnswerRequest,
  type CaptchaAnswerResult,
  type CaptchaAssessResult,
  type CaptchaAssessor,
  type CaptchaChallenge,
  type CaptchaChallengeRequest,
  type CaptchaProvider,
  type CaptchaType,
} from './types.js'
import { isCaptchaChallenge, isImageChallengeType } from './challenges.js'

export interface HttpProviderOptions {
  /** Base URL before `/captcha/...`. Empty means same origin. */
  baseURL?: string
  headers?: Record<string, string>
  /** Request timeout in milliseconds. Defaults to 15000. Set 0 to disable. */
  timeoutMs?: number
  /** Fetch credentials mode. Defaults to "same-origin". */
  credentials?: RequestCredentials
  /** Optional external abort signal. */
  signal?: AbortSignal
  /** Injectable fetch for tests or custom transports. */
  fetch?: typeof fetch
}

interface ApiEnvelope<T> {
  ok: boolean
  data?: T
  error?: { code?: string; message?: string }
}

const DEFAULT_TIMEOUT_MS = 15_000
const MAX_IMAGE_CHARS = 12 * 1024 * 1024
const MAX_TEXT_CHARS = 1024
const DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)(;[a-z0-9=_-]+)*,/i
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/

function isBoundedString(value: unknown, max = MAX_TEXT_CHARS): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= max
}

function isValidImageValue(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_IMAGE_CHARS) {
    return false
  }
  if (value.startsWith('data:')) return DATA_IMAGE_RE.test(value)
  return BASE64_RE.test(value)
}

function isIconImageValue(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512 * 1024) return false
  if (value.startsWith('data:')) return DATA_IMAGE_RE.test(value)
  return false
}

function parseChallenge(value: unknown): CaptchaChallenge {
  if (!isCaptchaChallenge(value)) {
    throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha challenge payload')
  }
  const record = value as unknown as Record<string, unknown>
  if (
    !isBoundedString(record.challengeId, 256) ||
    !Number.isFinite(record.expiresIn) ||
    (record.expiresIn as number) <= 0
  ) {
    throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha challenge metadata')
  }

  const type = record.type as string
  if (isImageChallengeType(type as CaptchaType)) {
    if (!isValidImageValue(record.backgroundImage) || !isBoundedString(record.imageMimeType, 64)) {
      throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha image payload')
    }
  }

  if (type === 'slide') {
    if (!isValidImageValue(record.pieceImage)) {
      throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha piece payload')
    }
  }

  if (type === 'words' || type === 'icon' || type === 'sentence') {
    if (
      !Array.isArray(record.words) ||
      record.words.length === 0 ||
      record.words.length > 32 ||
      !record.words.every((word) => isBoundedString(word, 256))
    ) {
      throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha words payload')
    }
    if (record.iconImages !== undefined) {
      if (
        !Array.isArray(record.iconImages) ||
        record.iconImages.length !== record.words.length ||
        !record.iconImages.every(isIconImageValue)
      ) {
        throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha icon payload')
      }
    }
  }

  if (type === 'pow') {
    if (
      record.algorithm !== 'SHA-256' ||
      !isBoundedString(record.salt, 512) ||
      !Number.isInteger(record.difficulty) ||
      (record.difficulty as number) < 1 ||
      (record.difficulty as number) > 5
    ) {
      throw new CaptchaError(
        CAPTCHA_ERROR_CODES.misconfigured,
        'Invalid captcha proof-of-work payload',
      )
    }
  }

  return value as CaptchaChallenge
}

function parseAnswer(value: unknown): CaptchaAnswerResult {
  if (!value || typeof value !== 'object') {
    throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha answer response')
  }
  const record = value as Record<string, unknown>
  if (!isBoundedString(record.verification, 4096)) {
    throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid captcha verification token')
  }
  return value as CaptchaAnswerResult
}

function parseAssess(value: unknown): CaptchaAssessResult {
  if (!value || typeof value !== 'object') {
    throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid assess response')
  }
  const record = value as Record<string, unknown>
  if (record.action === 'pass') {
    if (!isBoundedString(record.verification, 4096)) {
      throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid assess verification token')
    }
    return value as CaptchaAssessResult
  }
  if (record.action === 'challenge') {
    if (record.type !== undefined && !isBoundedString(record.type, 64)) {
      throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid assess challenge type')
    }
    return value as CaptchaAssessResult
  }
  throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid assess action')
}

async function post<T>(
  path: string,
  payload: unknown,
  options: HttpProviderOptions,
  parse: (value: unknown) => T,
): Promise<T> {
  const request = options.fetch ?? fetch
  const controller = new AbortController()
  const external = options.signal
  const onExternalAbort = () => controller.abort(external?.reason)
  if (external) {
    if (external.aborted) controller.abort(external.reason)
    else external.addEventListener('abort', onExternalAbort, { once: true })
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  let timedOut = false
  const timer =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true
          controller.abort()
        }, timeoutMs)
      : null

  try {
    const base = (options.baseURL ?? '').replace(/\/+$/, '')
    let abortListener: (() => void) | null = null
    const abortPromise = new Promise<never>((_, reject) => {
      abortListener = () => reject(new Error('Aborted'))
      if (controller.signal.aborted) abortListener()
      else controller.signal.addEventListener('abort', abortListener, { once: true })
    })
    try {
      const response = await Promise.race([
        request(`${base}${path}`, {
          method: 'POST',
          credentials: options.credentials ?? 'same-origin',
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            ...options.headers,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        }),
        abortPromise,
      ])

      let body: ApiEnvelope<T> | null = null
      try {
        body = (await response.json()) as ApiEnvelope<T>
      } catch {
        body = null
      }

      if (!response.ok || !body || body.ok !== true || body.data === undefined) {
        throw new CaptchaError(
          body?.error?.code ?? `http-${response.status}`,
          body?.error?.message ?? `Captcha request failed: ${response.status}`,
        )
      }

      return parse(body.data)
    } finally {
      if (abortListener) controller.signal.removeEventListener('abort', abortListener)
    }
  } catch (reason) {
    if (reason instanceof CaptchaError) throw reason
    if (timedOut) {
      throw new CaptchaError('http-timeout', 'Captcha request timed out')
    }
    if (external?.aborted) {
      throw new CaptchaError('http-aborted', 'Captcha request aborted')
    }
    throw new CaptchaError(CAPTCHA_ERROR_CODES.unavailable, 'Captcha request failed')
  } finally {
    if (timer) clearTimeout(timer)
    if (external) external.removeEventListener('abort', onExternalAbort)
  }
}

/** Default HTTP provider for the OpenCaptcha protocol. */
export function createHttpProvider(options: HttpProviderOptions = {}): CaptchaProvider {
  return {
    challenge({ type, clientId, ts }: CaptchaChallengeRequest) {
      return post(CAPTCHA_ENDPOINTS.challenge, { type, clientId, ts }, options, parseChallenge)
    },

    answer({ type, challengeId, clientId, answer, track, ts }: CaptchaAnswerRequest) {
      return post(
        CAPTCHA_ENDPOINTS.answer,
        { type, challengeId, clientId, answer, track, ts },
        options,
        parseAnswer,
      )
    },
  }
}

/** Default smart-assessment transport. */
export function createHttpAssessor(options: HttpProviderOptions = {}): CaptchaAssessor {
  return ({ clientId, ts, previousType }) =>
    post(
      CAPTCHA_ENDPOINTS.assess,
      previousType ? { clientId, ts, previousType } : { clientId, ts },
      options,
      parseAssess,
    )
}

export const openCaptchaProvider = createHttpProvider()
export const openCaptchaAssessor = createHttpAssessor()
