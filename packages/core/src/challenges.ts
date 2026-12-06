import type { CaptchaType } from './types.js'

/**
 * Manual challenges available to the smart policy. A new renderer only needs
 * to be added here; smart verification will pick it automatically.
 */
export const CAPTCHA_CHALLENGE_TYPES = ['slide', 'words'] as const satisfies readonly CaptchaType[]

export function randomChallengeType(): CaptchaType {
  return CAPTCHA_CHALLENGE_TYPES[Math.floor(Math.random() * CAPTCHA_CHALLENGE_TYPES.length)]!
}
