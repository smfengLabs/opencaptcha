import {
  captchaI18n,
  createCaptchaI18n,
  createCaptchaSession,
  getChallengeDescriptor,
  openCaptchaAssessor,
  openCaptchaProvider,
  readCaptchaClientId,
  type CaptchaAssessor,
  type CaptchaChallenge,
  type CaptchaI18n,
  type CaptchaMode,
  type CaptchaProvider,
  type CaptchaSession,
  type CaptchaSessionPhase,
  type CaptchaStatus,
  type CaptchaSuccessPayload,
  type CaptchaType,
} from '@opencaptcha/core'
import { h } from './dom.js'
import { createIcon } from './icons.js'
import { getElementRenderer, type ChallengeRenderer } from './renderers/index.js'
import { styles } from './styles.js'

function positive(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export class OpenCaptchaElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['type', 'mode', 'width', 'height', 'bar-height', 'square', 'title', 'locale']
  }

  private readonly shadow: ShadowRoot
  private readonly overlay: HTMLElement
  private readonly card: HTMLElement
  private readonly header: HTMLElement
  private readonly titleEl: HTMLElement
  private readonly closeBtn: HTMLButtonElement
  private readonly frame: HTMLElement
  private readonly board: HTMLElement
  private readonly boardContent: HTMLElement
  private readonly status: HTMLElement
  private readonly statusIcon: HTMLElement
  private readonly statusTitle: HTMLElement
  private readonly statusDetail: HTMLElement
  private readonly retryBtn: HTMLButtonElement
  private readonly refreshBtn: HTMLButtonElement
  private readonly tip: HTMLElement

  private session: CaptchaSession | null = null
  private unsubscribe: (() => void) | null = null
  private listeners: Array<() => void> = []
  private renderer: ChallengeRenderer | null = null
  private rendererChallengeId = ''
  private creatingRenderer = false
  private visible = false
  private modalOpen = false
  private readonly popoverSupported: boolean
  private previouslyFocused: HTMLElement | null = null

  private providerValue: CaptchaProvider | null = null
  private assessorValue: CaptchaAssessor | null = null
  private explicitI18n: CaptchaI18n | null = null
  private localI18n: CaptchaI18n | null = null
  private i18nInstance: CaptchaI18n = captchaI18n

  constructor() {
    super()
    this.shadow = this.attachShadow({ mode: 'open' })

    const style = document.createElement('style')
    style.textContent = styles

    this.overlay = h('div', 'oc-overlay')
    this.overlay.hidden = true
    this.card = h('div', 'oc-card is-popup')
    this.card.setAttribute('role', 'dialog')
    this.card.setAttribute('aria-modal', 'true')
    this.card.setAttribute('tabindex', '-1')
    this.card.hidden = false
    this.popoverSupported = typeof this.overlay.showPopover === 'function'

    this.header = h('div', 'oc-header')
    this.titleEl = h('p', 'oc-title')
    this.refreshBtn = h('button', 'oc-refresh')
    this.refreshBtn.type = 'button'
    this.refreshBtn.hidden = true
    this.refreshBtn.append(createIcon('refresh', 14))
    this.closeBtn = h('button', 'oc-close')
    this.closeBtn.type = 'button'
    this.closeBtn.append(createIcon('close', 16))
    const actions = h('div', 'oc-header-actions')
    actions.append(this.refreshBtn, this.closeBtn)
    this.header.append(this.titleEl, actions)

    this.frame = h('div', 'oc-frame')
    this.board = h('div', 'oc-board')
    this.boardContent = h('div', 'oc-board-content')
    this.status = h('div', 'oc-status')
    this.statusIcon = h('div', 'oc-status-icon')
    this.statusTitle = h('p', 'oc-status-title')
    this.statusDetail = h('p', 'oc-status-detail')
    this.retryBtn = h('button', 'oc-retry')
    this.retryBtn.type = 'button'
    this.retryBtn.hidden = true
    this.status.append(this.statusIcon, this.statusTitle, this.statusDetail, this.retryBtn)

    this.tip = h('div', 'oc-tip')
    this.tip.hidden = true
    this.status.setAttribute('role', 'status')
    this.status.setAttribute('aria-live', 'polite')
    this.tip.setAttribute('role', 'status')
    this.tip.setAttribute('aria-live', 'polite')

    this.board.append(this.boardContent, this.status, this.tip)
    this.frame.append(this.board)
    this.card.append(this.header, this.frame)
    this.overlay.append(this.card)
    this.shadow.append(style, this.overlay)

    this.closeBtn.addEventListener('click', () => this.close())
    this.refreshBtn.addEventListener('click', () => this.refresh())
    this.retryBtn.addEventListener('click', () => this.refresh())
    this.overlay.addEventListener('click', (event) => {
      if (event.target === this.overlay) this.close()
    })
  }

  connectedCallback(): void {
    document.addEventListener('keydown', this.onDocumentKeydown)
    this.ensureSession()
    this.syncI18n()
    this.syncMode()
    this.visible = this.uiMode === 'inline'
    this.render(true)
    if (this.uiMode === 'inline') void this.session?.refresh()
  }

  disconnectedCallback(): void {
    document.removeEventListener('keydown', this.onDocumentKeydown)
    this.teardown()
  }

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (!this.isModalOpen()) return
    if (event.key === 'Escape') {
      event.preventDefault()
      this.close()
      return
    }
    if (event.key !== 'Tab') return
    const items = Array.from(
      this.shadow.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(
      (el) =>
        !el.hidden && (el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement),
    )
    if (items.length === 0) {
      event.preventDefault()
      this.card.focus()
      return
    }
    const first = items[0]!
    const last = items[items.length - 1]!
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  attributeChangedCallback(name: string): void {
    if (name === 'locale') {
      this.syncI18n()
      this.render(true)
      return
    }
    if (name === 'mode') {
      this.visible = this.uiMode === 'inline'
      this.syncMode()
      this.render(true)
      if (this.session && this.visible) void this.session.refresh()
      return
    }
    if (name === 'type') {
      if (this.session && (this.visible || this.uiMode === 'inline')) {
        void this.session.refresh()
      }
      return
    }
    if (name === 'width' || name === 'height' || name === 'bar-height' || name === 'square') {
      this.render(true)
      return
    }
    if (name === 'title') {
      this.render()
    }
  }

  get provider(): CaptchaProvider | undefined {
    return this.providerValue ?? undefined
  }

  set provider(value: CaptchaProvider | undefined) {
    this.providerValue = value ?? null
  }

  get assessor(): CaptchaAssessor | undefined {
    return this.assessorValue ?? undefined
  }

  set assessor(value: CaptchaAssessor | undefined) {
    this.assessorValue = value ?? null
  }

  get i18n(): CaptchaI18n | undefined {
    return this.explicitI18n ?? undefined
  }

  set i18n(value: CaptchaI18n | undefined) {
    this.explicitI18n = value ?? null
    this.syncI18n()
    this.render(true)
  }

  show(initialType?: CaptchaType): void {
    if (this.uiMode !== 'popup') return
    this.previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    this.visible = true
    this.render()
    void this.session?.refresh(initialType)
    const target = this.closeBtn.hidden ? this.card : this.closeBtn
    target.focus({ preventScroll: true })
  }

  execute(): Promise<CaptchaSuccessPayload> {
    this.ensureSession()
    if (this.uiMode === 'popup') {
      this.previouslyFocused =
        this.previouslyFocused ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null)
      this.visible = true
      this.render()
    }
    if (!this.session) {
      return Promise.reject(new Error('Captcha session is unavailable'))
    }
    return this.session.execute()
  }

  close(): void {
    if (this.uiMode === 'inline') return
    this.session?.close()
  }

  refresh(): void {
    void this.session?.refresh()
  }

  reset(): void {
    if (this.uiMode === 'invisible') this.session?.close()
    else void this.session?.refresh()
  }

  private get uiMode(): 'inline' | 'popup' | 'invisible' {
    const mode = this.getAttribute('mode')
    if (mode === 'popup') return 'popup'
    if (mode === 'invisible') return 'invisible'
    return 'inline'
  }

  private isModalOpen(): boolean {
    if (this.uiMode === 'inline') return false
    if (this.uiMode === 'popup') return this.visible
    const state = this.session?.getState()
    return Boolean(state?.challenge) && state?.phase !== 'closed'
  }

  private get captchaType(): CaptchaMode {
    return (this.getAttribute('type') as CaptchaMode | null) || 'smart'
  }

  private get width(): number {
    return positive(this.getAttribute('width'), 360)
  }

  private get height(): number {
    return positive(this.getAttribute('height'), 300)
  }

  private get barHeight(): number {
    return positive(this.getAttribute('bar-height'), 48)
  }

  private get square(): boolean {
    return this.hasAttribute('square')
  }

  private get displayHeight(): number {
    return this.square ? Math.max(1, this.width - this.barHeight - 2) : this.height
  }

  private get boardWidth(): number {
    return Math.max(1, this.width - 2)
  }

  private t(key: string, params?: Record<string, string | number>): string {
    return this.i18nInstance.t(key, params)
  }

  private ensureSession(): void {
    if (this.session) return

    const session = createCaptchaSession({
      getProvider: () => this.providerValue ?? openCaptchaProvider,
      getAssessor: () => this.assessorValue ?? openCaptchaAssessor,
      getMode: () => this.captchaType,
      clientId: readCaptchaClientId(),
      t: (key, params) => this.t(key, params),
      autoCloseMs: () => (this.uiMode === 'inline' ? 0 : 900),
      retryDelayMs: 1000,
    })
    this.session = session
    this.unsubscribe = session.subscribe(() => this.render())
    this.listeners.push(session.on('success', (payload) => this.emit('success', payload)))
    this.listeners.push(session.on('error', (payload) => this.emit('error', payload)))
    this.listeners.push(session.on('ready', () => this.emit('ready', undefined)))
    this.listeners.push(
      session.on('close', () => {
        if (this.uiMode === 'popup') this.visible = false
        this.render()
        this.emit('close', undefined)
      }),
    )
  }

  private teardown(): void {
    this.unsubscribe?.()
    this.unsubscribe = null
    for (const off of this.listeners) off()
    this.listeners = []
    this.session?.destroy()
    this.session = null
    this.destroyRenderer()
    this.localI18n?.dispose()
    this.localI18n = null
    this.explicitI18n = null
    this.i18nInstance = captchaI18n
  }

  private syncI18n(): void {
    if (this.explicitI18n) {
      this.localI18n?.dispose()
      this.localI18n = null
      this.i18nInstance = this.explicitI18n
      return
    }
    const locale = this.getAttribute('locale')
    if (locale) {
      this.localI18n?.dispose()
      this.localI18n = createCaptchaI18n({ locale })
      this.i18nInstance = this.localI18n
      return
    }
    this.localI18n?.dispose()
    this.localI18n = null
    this.i18nInstance = captchaI18n
  }

  private syncMode(): void {
    const modal = this.uiMode !== 'inline'
    this.card.classList.toggle('is-popup', modal)
    this.card.classList.toggle('is-inline', !modal)
    this.overlay.classList.toggle('is-inline', !modal)
    this.header.hidden = false
    this.closeBtn.hidden = !modal
    if (modal) {
      this.card.setAttribute('role', 'dialog')
      this.card.setAttribute('aria-modal', 'true')
    } else {
      this.card.removeAttribute('role')
      this.card.removeAttribute('aria-modal')
    }
    if (modal && this.popoverSupported) this.overlay.setAttribute('popover', 'manual')
    else {
      this.safeHidePopover()
      this.overlay.removeAttribute('popover')
    }
    this.applyVisibility()
  }

  private applyVisibility(): void {
    const modal = this.uiMode !== 'inline'
    const open = modal ? this.isModalOpen() : true
    const wasHidden = this.overlay.hidden
    this.overlay.hidden = !open
    if (!modal) {
      this.safeHidePopover()
      return
    }
    if (!this.popoverSupported) {
      if (!open && !wasHidden) this.restoreFocus()
      return
    }
    if (open) this.safeShowPopover()
    else {
      this.safeHidePopover()
      if (!wasHidden) this.restoreFocus()
    }
  }

  private restoreFocus(): void {
    const target = this.previouslyFocused
    this.previouslyFocused = null
    if (target && target.isConnected) target.focus()
  }

  private safeShowPopover(): void {
    if (!this.popoverSupported || !this.overlay.isConnected) return
    try {
      if (!this.overlay.matches(':popover-open')) this.overlay.showPopover()
    } catch {
      /* ignore: popover state can race with disconnects */
    }
  }

  private safeHidePopover(): void {
    if (!this.popoverSupported) return
    try {
      if (this.overlay.matches(':popover-open')) this.overlay.hidePopover()
    } catch {
      /* ignore: popover state can race with disconnects */
    }
  }

  private statusOf(phase: CaptchaSessionPhase): CaptchaStatus {
    if (phase === 'success') return 'success'
    if (phase === 'fail') return 'fail'
    if (phase === 'checking') return 'checking'
    return 'idle'
  }

  private render(forceRenderer = false): void {
    if (this.creatingRenderer) return
    const session = this.session
    if (!session) return

    const state = session.getState()
    const modal = this.uiMode !== 'inline'
    const wasModalOpen = this.modalOpen
    const isOpen = modal && this.isModalOpen()
    this.modalOpen = isOpen
    this.applyVisibility()
    this.closeBtn.hidden = !modal
    if (isOpen && !wasModalOpen) {
      if (!this.previouslyFocused) {
        this.previouslyFocused =
          document.activeElement instanceof HTMLElement ? document.activeElement : null
      }
      const target = this.closeBtn.hidden ? this.card : this.closeBtn
      target.focus({ preventScroll: true })
    }

    this.board.style.width = `${this.boardWidth}px`
    this.board.style.height = `${this.displayHeight + this.barHeight}px`

    const challenge = state.challenge
    const showStatus = !challenge || !state.boardReady
    const descriptor = challenge ? getChallengeDescriptor(challenge.type) : null
    const titleOverride = this.getAttribute('title')
    this.titleEl.textContent =
      titleOverride ||
      (showStatus
        ? this.t('captcha.smartTitle')
        : this.t(descriptor?.titleKey ?? 'captcha.slideTitle'))
    if (modal) this.card.setAttribute('aria-label', this.titleEl.textContent)

    this.renderStatus(state.phase, state.error, showStatus)

    const tipVisible = Boolean(state.boardReady && (state.tip || state.phase === 'checking'))
    this.tip.hidden = !tipVisible
    if (tipVisible) {
      this.tip.textContent = state.tip || this.t('captcha.checking')
      this.tip.dataset.status =
        state.phase === 'success' ? 'success' : state.phase === 'fail' ? 'fail' : 'checking'
    }

    this.refreshBtn.setAttribute('aria-label', this.t('captcha.refresh'))
    this.closeBtn.setAttribute('aria-label', this.t('common.close'))
    this.refreshBtn.hidden = !(
      challenge &&
      state.boardReady &&
      !state.tip &&
      state.phase !== 'checking'
    )

    this.card.dataset.status =
      state.phase === 'success'
        ? 'success'
        : state.phase === 'fail'
          ? 'fail'
          : state.phase === 'checking'
            ? 'checking'
            : 'idle'

    if (challenge) {
      if (forceRenderer || challenge.challengeId !== this.rendererChallengeId) {
        this.createRenderer(challenge)
      }
      this.renderer?.setStatus?.(this.statusOf(state.phase))
    } else {
      this.destroyRenderer()
    }
  }

  private renderStatus(phase: CaptchaSessionPhase, error: string | null, show: boolean): void {
    this.status.hidden = !show
    if (!show) return

    const verified = phase === 'success'
    this.statusIcon.className = 'oc-status-icon'
    this.statusIcon.replaceChildren()

    if (error) {
      this.statusIcon.classList.add('is-error')
      this.statusIcon.append(h('span', 'oc-icon-circle'), createIcon('alert', 28))
    } else if (verified) {
      this.statusIcon.classList.add('is-success')
      this.statusIcon.append(h('span', 'oc-icon-circle'), createIcon('check', 28))
    } else {
      this.statusIcon.append(h('span', 'oc-spinner'))
    }

    this.statusTitle.textContent = verified
      ? this.t('captcha.smartSuccess')
      : error
        ? this.t('captcha.failed')
        : this.t('captcha.assessing')
    this.statusDetail.textContent = verified
      ? this.t('captcha.smartSafe')
      : error
        ? error
        : this.t('captcha.smartDetecting')
    this.retryBtn.hidden = !error
    this.retryBtn.textContent = this.t('captcha.retry')
  }

  private createRenderer(challenge: CaptchaChallenge): void {
    this.destroyRenderer()
    this.rendererChallengeId = challenge.challengeId

    const factory = getElementRenderer(challenge.type)
    if (!factory) {
      this.session?.setRendererError(this.t('captcha.misconfigured'))
      return
    }

    this.creatingRenderer = true
    try {
      this.renderer = factory({
        challenge,
        width: this.boardWidth,
        height: this.displayHeight,
        barHeight: this.barHeight,
        t: (key, params) => this.t(key, params),
        onReady: () => this.session?.markReady(),
        onSubmit: (submit) => void this.session?.submit(submit),
        onError: (message) => this.session?.setRendererError(message),
      })
      this.boardContent.replaceChildren(this.renderer.element)
    } catch {
      this.renderer = null
      this.session?.setRendererError(this.t('captcha.error'))
    } finally {
      this.creatingRenderer = false
    }

    const state = this.session?.getState()
    if (state) this.renderer?.setStatus?.(this.statusOf(state.phase))
    this.render()
  }

  private destroyRenderer(): void {
    this.renderer?.destroy()
    this.renderer = null
    this.rendererChallengeId = ''
    this.boardContent.replaceChildren()
  }

  private emit(name: string, detail: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))
  }
}
