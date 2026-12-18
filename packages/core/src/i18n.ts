import {
  DEFAULT_CAPTCHA_LOCALE,
  builtinCaptchaLocales,
  type CaptchaMessageKey,
  type CaptchaMessages,
} from './locales.js'

export interface CaptchaI18nOptions {
  /** Initial locale. Defaults to `zh-CN`. */
  locale?: string
  /** Ordered fallback locales. Defaults to `[DEFAULT_CAPTCHA_LOCALE]`. */
  fallback?: string[]
  /** Per-instance catalog overrides. */
  messages?: Record<string, CaptchaMessages>
}

/**
 * A framework-agnostic i18n instance.
 *
 * Catalogs registered through `registerCaptchaLocale` are global and visible to
 * every instance; `registerLocale` keeps overrides local to one instance. The
 * active locale is per-instance, so two captchas on the same page can use
 * different languages without stepping on each other.
 */
export interface CaptchaI18n {
  readonly locale: string
  readonly fallback: readonly string[]
  setLocale(locale: string): void
  registerLocale(locale: string, messages: CaptchaMessages): void
  hasLocale(locale: string): boolean
  t(key: string, params?: Record<string, string | number>): string
  subscribe(listener: () => void): () => void
  dispose(): void
}

const globalCatalogs: Record<string, CaptchaMessages> = {}
for (const [locale, messages] of Object.entries(builtinCaptchaLocales)) {
  globalCatalogs[locale] = { ...messages }
}

const instances = new Set<CaptchaI18nInstance>()

class CaptchaI18nInstance implements CaptchaI18n {
  private activeLocale: string
  private readonly fallbackLocales: string[]
  private readonly localCatalogs: Record<string, CaptchaMessages> = {}
  private readonly listeners = new Set<() => void>()

  constructor(options: CaptchaI18nOptions = {}) {
    this.activeLocale = options.locale ?? DEFAULT_CAPTCHA_LOCALE
    this.fallbackLocales = options.fallback ? [...options.fallback] : [DEFAULT_CAPTCHA_LOCALE]
    if (options.messages) {
      for (const [locale, messages] of Object.entries(options.messages)) {
        this.localCatalogs[locale] = { ...messages }
      }
    }
    instances.add(this)
  }

  get locale(): string {
    return this.activeLocale
  }

  get fallback(): readonly string[] {
    return this.fallbackLocales
  }

  setLocale(locale: string): void {
    if (this.activeLocale === locale) return
    this.activeLocale = locale
    this.notify()
  }

  registerLocale(locale: string, messages: CaptchaMessages): void {
    this.localCatalogs[locale] = { ...(this.localCatalogs[locale] ?? {}), ...messages }
    this.notify()
  }

  hasLocale(locale: string): boolean {
    return Boolean(this.localCatalogs[locale] ?? globalCatalogs[locale])
  }

  t(key: string, params?: Record<string, string | number>): string {
    let text: string | undefined
    for (const locale of [this.activeLocale, ...this.fallbackLocales]) {
      const messages = this.localCatalogs[locale] ?? globalCatalogs[locale]
      if (messages && Object.prototype.hasOwnProperty.call(messages, key)) {
        text = messages[key]
        break
      }
    }

    if (text === undefined) text = key
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.split(`{${name}}`).join(String(value))
      }
    }
    return text
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  notify(): void {
    for (const listener of this.listeners) listener()
  }

  dispose(): void {
    instances.delete(this)
    this.listeners.clear()
  }
}

/** Register or extend a catalog for every instance. */
export function registerCaptchaLocale(locale: string, messages: CaptchaMessages): void {
  globalCatalogs[locale] = { ...(globalCatalogs[locale] ?? {}), ...messages }
  for (const instance of instances) instance.notify()
}

/** List locales known to the shared catalog registry. */
export function listCaptchaLocales(): string[] {
  return Object.keys(globalCatalogs)
}

export function createCaptchaI18n(options: CaptchaI18nOptions = {}): CaptchaI18n {
  return new CaptchaI18nInstance(options)
}

/** The shared default instance used when a component has no explicit i18n. */
export const captchaI18n: CaptchaI18n = createCaptchaI18n()

export function setCaptchaLocale(locale: string): void {
  captchaI18n.setLocale(locale)
}

export function getCaptchaLocale(): string {
  return captchaI18n.locale
}

export type { CaptchaMessageKey, CaptchaMessages }
