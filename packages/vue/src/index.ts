import './styles.css'

export { default as OpenCaptcha } from './OpenCaptcha.vue'
export { default as OpenCaptchaTrigger } from './OpenCaptchaTrigger.vue'
export { useCaptchaSessionState } from './session'
export { provideCaptchaI18n, useCaptchaI18n } from './i18n'
export type { CaptchaLocale } from './i18n'
export { registerCaptchaRenderer, getCaptchaRenderer, listCaptchaRenderers } from './renderers'
export * from '@opencaptcha/core'
