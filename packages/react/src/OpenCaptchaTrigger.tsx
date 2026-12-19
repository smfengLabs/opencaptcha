'use client'

import { forwardRef, useImperativeHandle } from 'react'
import type { OpenCaptchaTriggerElement } from '@opencaptcha/elements'
import type { CaptchaSuccessPayload } from '@opencaptcha/core'
import { useCaptchaHost } from './bridge.js'
import type {
  CaptchaErrorPayload,
  OpenCaptchaTriggerHandle,
  OpenCaptchaTriggerProps,
} from './types.js'

/**
 * Smart trigger button. Silent assessment first, popup only when the backend
 * asks for a challenge.
 */
export const OpenCaptchaTrigger = forwardRef<OpenCaptchaTriggerHandle, OpenCaptchaTriggerProps>(
  function OpenCaptchaTrigger(props, ref) {
    const {
      width,
      height,
      barHeight,
      square,
      locale,
      theme,
      variant,
      provider,
      assessor,
      i18n,
      className,
      style,
      onSuccess,
      onError,
    } = props

    const { hostRef, elementRef } = useCaptchaHost<OpenCaptchaTriggerElement>(
      'oc-captcha-trigger',
      {
        attributes: {
          width,
          height,
          'bar-height': barHeight,
          square,
          locale,
          theme,
          variant,
        },
        properties: { provider, assessor, i18n },
        events: {
          success: (event) => onSuccess?.((event as CustomEvent<CaptchaSuccessPayload>).detail),
          error: (event) => onError?.((event as CustomEvent<CaptchaErrorPayload>).detail),
        },
      },
    )

    useImperativeHandle(ref, () => ({ element: () => elementRef.current }), [elementRef])

    return <div ref={hostRef} className={className} style={style} />
  },
)
