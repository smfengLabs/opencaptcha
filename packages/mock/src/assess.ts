import {
  randomChallengeType,
  type CaptchaAssessor,
  type CaptchaAssessResult,
} from '@opencaptcha/core'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function verification(): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 12)
  return `mock-pass-${Date.now()}-${random}`
}

/**
 * Dev-only stand-in for `POST /captcha/assess`.
 * A real backend would score IP, headers, session, behaviour and history.
 */
export const assessMockCaptcha: CaptchaAssessor = async (input): Promise<CaptchaAssessResult> => {
  await delay(350 + Math.floor(Math.random() * 300))

  if (!input.previousType && Math.random() < 0.5) {
    return { action: 'pass', verification: verification() }
  }
  return {
    action: 'challenge',
    type: randomChallengeType(undefined, input.previousType),
  }
}
