import type { CSSProperties } from 'react'
import type {
  CaptchaAssessor,
  CaptchaI18n,
  CaptchaMode,
  CaptchaProvider,
  CaptchaSuccessPayload,
} from '@opencaptcha/core'

/** Challenge type accepted by the element, including the smart entry point. */
export type CaptchaChallengeType = CaptchaMode

/** Inline card, controlled popup or invisible programmatic mode. */
export type CaptchaDisplayMode = 'inline' | 'popup' | 'invisible'

/** Trigger visual variant. */
export type CaptchaTriggerVariant = 'button' | 'checkbox'

export interface CaptchaErrorPayload {
  message: string
}

export interface OpenCaptchaHandle {
  /** Open the challenge when `mode` is `popup`. */
  show(): void
  /** Run smart assessment and resolve with a verification payload; opens the challenge if needed. */
  execute(): Promise<CaptchaSuccessPayload>
  /** Close the popup and abort the current challenge. */
  close(): void
  /** Request a fresh challenge. */
  refresh(): void
  /** Reset the current verification state. */
  reset(): void
  /** Underlying custom element, useful for advanced integrations. */
  element(): HTMLElement | null
}

export interface OpenCaptchaTriggerHandle {
  /** Underlying custom element, useful for advanced integrations. */
  element(): HTMLElement | null
}

export interface OpenCaptchaBaseProps {
  /** Rendered width in CSS pixels. */
  width?: number
  /** Challenge board height in CSS pixels. Ignored when `square` is set. */
  height?: number
  /** Slider / hint bar height in CSS pixels. */
  barHeight?: number
  /** Keep the challenge board square. */
  square?: boolean
  /** Override the popup / card title. */
  title?: string
  /** Locale such as `zh-CN`, `zh-TW` or `en-US`. */
  locale?: string
  /** Force dark theming; otherwise it follows a `.dark` ancestor. */
  theme?: 'dark'
  /** Custom transport. Defaults to the same-origin HTTP provider. */
  provider?: CaptchaProvider
  /** Custom smart assessment. Defaults to the same-origin HTTP assessor. */
  assessor?: CaptchaAssessor
  /** Explicit i18n instance, takes precedence over `locale`. */
  i18n?: CaptchaI18n
  className?: string
  style?: CSSProperties
}

export interface OpenCaptchaProps extends OpenCaptchaBaseProps {
  /** Challenge type, `smart` lets the assessor decide. */
  type?: CaptchaChallengeType
  /** Inline card (default) or popup. */
  mode?: CaptchaDisplayMode
  onSuccess?: (payload: CaptchaSuccessPayload) => void
  onError?: (payload: CaptchaErrorPayload) => void
  onReady?: () => void
  onClose?: () => void
}

export interface OpenCaptchaTriggerProps extends OpenCaptchaBaseProps {
  /** Visual style of the trigger. Defaults to `button`. */
  variant?: CaptchaTriggerVariant
  onSuccess?: (payload: CaptchaSuccessPayload) => void
  onError?: (payload: CaptchaErrorPayload) => void
}
