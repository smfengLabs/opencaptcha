/**
 * Browser-bundle shim: reuse the core instance that
 * `@opencaptcha/elements` already registered on `window.OpenCaptcha`.
 *
 * Bundling a second copy of core would duplicate `CaptchaError`, so the mock
 * bundle could throw errors that the element's session cannot recognize.
 */
type CoreModule = typeof import('@opencaptcha/core')

const core = (globalThis as { OpenCaptcha?: CoreModule }).OpenCaptcha

if (!core) {
  throw new Error(
    'Load the @opencaptcha/elements browser bundle before the @opencaptcha/mock bundle.',
  )
}

export const CAPTCHA_ERROR_CODES = core.CAPTCHA_ERROR_CODES
export const CaptchaError = core.CaptchaError
export const randomChallengeType = core.randomChallengeType
