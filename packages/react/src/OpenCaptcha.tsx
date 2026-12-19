'use client'

import { forwardRef, useImperativeHandle } from 'react'
import type { OpenCaptchaElement } from '@opencaptcha/elements'
import type { CaptchaSuccessPayload } from '@opencaptcha/core'
import { useCaptchaHost } from './bridge.js'
import type { CaptchaErrorPayload, OpenCaptchaHandle, OpenCaptchaProps } from './types.js'

/**
 * Inline card or popup challenge. Renders `<oc-captcha>` from
 * `@opencaptcha/elements` and bridges typed React props and events.
 */
export const OpenCaptcha = forwardRef<OpenCaptchaHandle, OpenCaptchaProps>(
  function OpenCaptcha(props, ref) {
    const {
      type = 'smart',
      mode = 'inline',
      width = 360,
      height = 300,
      barHeight = 48,
      square,
      title,
      locale,
      theme,
      provider,
      assessor,
      i18n,
      className,
      style,
      onSuccess,
      onError,
      onReady,
      onClose,
    } = props

    const { hostRef, elementRef } = useCaptchaHost<OpenCaptchaElement>('oc-captcha', {
      attributes: {
        type,
        mode,
        width,
        height,
        'bar-height': barHeight,
        square,
        title,
        locale,
        theme,
      },
      properties: { provider, assessor, i18n },
      events: {
        success: (event) => onSuccess?.((event as CustomEvent<CaptchaSuccessPayload>).detail),
        error: (event) => onError?.((event as CustomEvent<CaptchaErrorPayload>).detail),
        ready: () => onReady?.(),
        close: () => onClose?.(),
      },
    })

    useImperativeHandle(
      ref,
      () => ({
        show: () => elementRef.current?.show(),
        execute: () =>
          elementRef.current?.execute() ?? Promise.reject(new Error('Captcha is not mounted')),
        close: () => elementRef.current?.close(),
        refresh: () => elementRef.current?.refresh(),
        reset: () => elementRef.current?.reset(),
        element: () => elementRef.current,
      }),
      [elementRef],
    )

    return <div ref={hostRef} className={className} style={style} />
  },
)
