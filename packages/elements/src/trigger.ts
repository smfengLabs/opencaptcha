import {
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  captchaI18n,
  createCaptchaI18n,
  openCaptchaAssessor,
  randomChallengeType,
  readCaptchaClientId,
  type CaptchaAssessor,
  type CaptchaI18n,
  type CaptchaProvider,
  type CaptchaSuccessPayload,
  type CaptchaType,
} from '@opencaptcha/core'
import { h } from './dom.js'
import { OpenCaptchaElement } from './element.js'
import { createIcon } from './icons.js'
import { triggerStyles } from './styles.js'

type TriggerPhase = 'idle' | 'checking' | 'success'

export class OpenCaptchaTriggerElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['locale', 'width', 'height', 'bar-height', 'square', 'variant']
  }

  private readonly shadow: ShadowRoot
  private readonly button: HTMLButtonElement
  private readonly iconSlot: HTMLElement
  private readonly label: HTMLElement
  private readonly popup: OpenCaptchaElement
  private phase: TriggerPhase = 'idle'
  private providerValue: CaptchaProvider | null = null
  private assessorValue: CaptchaAssessor | null = null
  private explicitI18n: CaptchaI18n | null = null
  private localI18n: CaptchaI18n | null = null
  private i18nInstance: CaptchaI18n = captchaI18n
  private resetTimer: ReturnType<typeof setTimeout> | null = null
  private lastChallengeType: CaptchaType | null = null

  constructor() {
    super()
    this.shadow = this.attachShadow({ mode: 'open' })

    const style = document.createElement('style')
    style.textContent = triggerStyles

    this.button = h('button', 'oc-trigger-btn')
    this.button.type = 'button'
    this.iconSlot = h('span', 'oc-trigger-icon')
    this.button.append(this.iconSlot, h('span', 'oc-trigger-label'))
    this.label = this.button.lastElementChild as HTMLElement

    this.popup = new OpenCaptchaElement()
    this.popup.setAttribute('mode', 'popup')

    this.shadow.append(style, this.button, this.popup)

    this.button.addEventListener('click', () => void this.run())
    this.popup.addEventListener('success', (event) => {
      this.markSuccess((event as CustomEvent<CaptchaSuccessPayload>).detail)
    })
    this.popup.addEventListener('error', (event) => {
      this.emit('error', (event as unknown as CustomEvent<{ message: string }>).detail)
    })

    this.setPhase('idle')
  }

  connectedCallback(): void {
    this.syncI18n()
    this.applyPopupAttributes()
    this.setPhase(this.phase)
  }

  disconnectedCallback(): void {
    this.clearReset()
  }

  attributeChangedCallback(name: string): void {
    if (name === 'locale') {
      this.syncI18n()
      return
    }
    if (name === 'variant') {
      this.setPhase(this.phase)
      return
    }
    this.applyPopupAttributes()
  }

  get provider(): CaptchaProvider | undefined {
    return this.providerValue ?? undefined
  }

  set provider(value: CaptchaProvider | undefined) {
    this.providerValue = value ?? null
    this.popup.provider = value
  }

  get assessor(): CaptchaAssessor | undefined {
    return this.assessorValue ?? undefined
  }

  set assessor(value: CaptchaAssessor | undefined) {
    this.assessorValue = value ?? null
    this.popup.assessor = value
  }

  get i18n(): CaptchaI18n | undefined {
    return this.explicitI18n ?? undefined
  }

  set i18n(value: CaptchaI18n | undefined) {
    this.explicitI18n = value ?? null
    this.syncI18n()
  }

  private t(key: string, params?: Record<string, string | number>): string {
    return this.i18nInstance.t(key, params)
  }

  private syncI18n(): void {
    if (this.explicitI18n) {
      this.localI18n?.dispose()
      this.localI18n = null
      this.i18nInstance = this.explicitI18n
    } else {
      const locale = this.getAttribute('locale')
      if (locale) {
        this.localI18n?.dispose()
        this.localI18n = createCaptchaI18n({ locale })
        this.i18nInstance = this.localI18n
      } else {
        this.localI18n?.dispose()
        this.localI18n = null
        this.i18nInstance = captchaI18n
      }
    }

    this.popup.i18n = this.i18nInstance
    this.setPhase(this.phase)
  }

  private applyPopupAttributes(): void {
    this.popup.setAttribute('mode', 'popup')
    for (const name of ['width', 'height', 'bar-height']) {
      const value = this.getAttribute(name)
      if (value === null) this.popup.removeAttribute(name)
      else this.popup.setAttribute(name, value)
    }
    if (this.hasAttribute('square')) this.popup.setAttribute('square', '')
    else this.popup.removeAttribute('square')
  }

  private setPhase(phase: TriggerPhase): void {
    this.phase = phase
    const checkbox = this.getAttribute('variant') === 'checkbox'
    this.button.dataset.phase = phase
    this.button.disabled = phase !== 'idle'
    if (checkbox) {
      this.button.setAttribute('role', 'checkbox')
      this.button.setAttribute('aria-checked', phase === 'success' ? 'true' : 'false')
    } else {
      this.button.removeAttribute('role')
      this.button.removeAttribute('aria-checked')
    }
    this.iconSlot.replaceChildren()

    if (phase === 'checking') {
      this.iconSlot.append(h('span', 'oc-trigger-spinner'))
    } else if (phase === 'success') {
      this.iconSlot.append(createIcon('check', 16))
    } else {
      this.iconSlot.append(createIcon('shield', 16))
    }

    this.label.textContent =
      phase === 'checking'
        ? this.t('captcha.assessing')
        : phase === 'success'
          ? this.t('captcha.success')
          : checkbox
            ? this.t('captcha.checkboxLabel')
            : this.t('captcha.trigger')
  }

  private clearReset(): void {
    if (this.resetTimer) {
      clearTimeout(this.resetTimer)
      this.resetTimer = null
    }
  }

  private markSuccess(payload: CaptchaSuccessPayload): void {
    this.clearReset()
    this.setPhase('success')
    this.emit('success', payload)
    this.resetTimer = setTimeout(() => {
      this.setPhase('idle')
    }, 2200)
  }

  private async run(): Promise<void> {
    if (this.phase !== 'idle') return

    this.clearReset()
    this.setPhase('checking')

    try {
      const assessor = this.assessorValue ?? openCaptchaAssessor
      const previousType = this.lastChallengeType ?? undefined
      const result = await assessor({
        clientId: readCaptchaClientId(),
        ts: Date.now(),
        previousType,
      })

      if (result.action === 'pass') {
        this.lastChallengeType = null
        this.markSuccess({ verification: result.verification, trackPoints: 0 })
        return
      }

      this.setPhase('idle')
      const type = result.type ?? randomChallengeType(undefined, previousType)
      this.lastChallengeType = type
      this.popup.setAttribute('type', 'smart')
      this.popup.show(type)
    } catch (reason) {
      this.setPhase('idle')
      const limited =
        reason instanceof CaptchaError && reason.code === CAPTCHA_ERROR_CODES.rateLimited
      this.emit('error', {
        message: limited ? this.t('captcha.rateLimited') : this.t('captcha.error'),
      })
    }
  }

  private emit(name: string, detail: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))
  }
}
