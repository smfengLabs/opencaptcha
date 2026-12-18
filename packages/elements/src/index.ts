import { OpenCaptchaElement } from './element.js'
import { OpenCaptchaTriggerElement } from './trigger.js'

export { OpenCaptchaElement, OpenCaptchaTriggerElement }
export {
  registerElementRenderer,
  getElementRenderer,
  listElementRenderers,
} from './renderers/index.js'
export type { ChallengeRenderer, RendererContext, RendererFactory } from './renderers/index.js'
export * from '@opencaptcha/core'

declare global {
  interface HTMLElementTagNameMap {
    'oc-captcha': OpenCaptchaElement
    'oc-captcha-trigger': OpenCaptchaTriggerElement
  }
}

if (typeof customElements !== 'undefined') {
  if (!customElements.get('oc-captcha')) {
    customElements.define('oc-captcha', OpenCaptchaElement)
  }
  if (!customElements.get('oc-captcha-trigger')) {
    customElements.define('oc-captcha-trigger', OpenCaptchaTriggerElement)
  }
}
