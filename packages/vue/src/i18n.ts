import {
  computed,
  inject,
  onBeforeUnmount,
  provide,
  readonly,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import {
  captchaI18n,
  createCaptchaI18n,
  registerCaptchaLocale,
  setCaptchaLocale,
  type CaptchaI18n,
} from '@opencaptcha/core'

export { captchaI18n, createCaptchaI18n, registerCaptchaLocale, setCaptchaLocale }
export type { CaptchaI18n }

/** Locale identifiers are plain strings so custom locales need no type edits. */
export type CaptchaLocale = string

export const CAPTCHA_I18N_KEY: InjectionKey<MaybeRefOrGetter<CaptchaI18n>> =
  Symbol('opencaptcha-i18n')

/** Provide an i18n instance (or a ref/getter) to every descendant component. */
export function provideCaptchaI18n(i18n: MaybeRefOrGetter<CaptchaI18n>): void {
  provide(CAPTCHA_I18N_KEY, i18n)
}

export interface UseCaptchaI18nResult {
  locale: Readonly<Ref<string>>
  setLocale: (locale: string) => void
  t: (key: string, params?: Record<string, string | number>) => string
  i18n: ComputedRef<CaptchaI18n>
}

/**
 * Subscribe to an i18n instance. The source may be an instance, a ref,
 * a computed value or a getter; if omitted the injected instance (or the
 * shared default) is used.
 */
export function useCaptchaI18n(source?: MaybeRefOrGetter<CaptchaI18n>): UseCaptchaI18nResult {
  const injected = inject(CAPTCHA_I18N_KEY, captchaI18n)
  const instance = computed<CaptchaI18n>(() =>
    source === undefined ? toValue(injected) : toValue(source),
  )

  const locale = ref(instance.value.locale)
  const sync = (): void => {
    locale.value = instance.value.locale
  }
  let unsubscribe = instance.value.subscribe(sync)

  watch(instance, (next, previous) => {
    if (next === previous) return
    unsubscribe()
    unsubscribe = next.subscribe(sync)
    locale.value = next.locale
  })

  onBeforeUnmount(() => unsubscribe())

  return {
    locale: readonly(locale),
    setLocale: (value: string) => instance.value.setLocale(value),
    t: (key: string, params?: Record<string, string | number>) => instance.value.t(key, params),
    i18n: instance,
  }
}
