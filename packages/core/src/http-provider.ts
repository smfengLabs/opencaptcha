import {
  CAPTCHA_ENDPOINTS,
  CaptchaError,
  type CaptchaAnswerRequest,
  type CaptchaAnswerResult,
  type CaptchaAssessResult,
  type CaptchaAssessor,
  type CaptchaChallenge,
  type CaptchaChallengeRequest,
  type CaptchaProvider,
} from './types.js'

export interface HttpProviderOptions {
  /** Base URL before `/captcha/...`. Empty means same origin. */
  baseURL?: string
  headers?: Record<string, string>
  /** Injectable fetch for tests or custom transports. */
  fetch?: typeof fetch
}

interface ApiEnvelope<T> {
  ok: boolean
  data?: T
  error?: { code?: string; message?: string }
}

async function post<T>(path: string, payload: unknown, options: HttpProviderOptions): Promise<T> {
  const request = options.fetch ?? fetch
  const response = await request(`${options.baseURL ?? ''}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      ...options.headers,
    },
    body: JSON.stringify(payload),
  })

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

  return body.data
}

/** Default HTTP provider for the OpenCaptcha protocol. */
export function createHttpProvider(options: HttpProviderOptions = {}): CaptchaProvider {
  return {
    challenge({ type, clientId, ts }: CaptchaChallengeRequest) {
      return post<CaptchaChallenge>(CAPTCHA_ENDPOINTS.challenge, { type, clientId, ts }, options)
    },

    answer({ type, challengeId, clientId, answer, track, ts }: CaptchaAnswerRequest) {
      return post<CaptchaAnswerResult>(
        CAPTCHA_ENDPOINTS.answer,
        { type, challengeId, clientId, answer, track, ts },
        options,
      )
    },
  }
}

/** Default smart-assessment transport. */
export function createHttpAssessor(options: HttpProviderOptions = {}): CaptchaAssessor {
  return ({ clientId, ts }) =>
    post<CaptchaAssessResult>(CAPTCHA_ENDPOINTS.assess, { clientId, ts }, options)
}

export const openCaptchaProvider = createHttpProvider()
export const openCaptchaAssessor = createHttpAssessor()
