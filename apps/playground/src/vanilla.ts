import '@opencaptcha/elements'
import type { OpenCaptchaElement, OpenCaptchaTriggerElement } from '@opencaptcha/elements'
import { createMockCaptchaProvider } from '@opencaptcha/mock'
import type { CaptchaSuccessPayload } from '@opencaptcha/core'

const types = ['slide', 'words', 'icon', 'sentence', 'rotate', 'concat', 'pow'] as const
const labels: Record<(typeof types)[number], string> = {
  slide: '滑动拼图',
  words: '文字点选',
  icon: '图标点选',
  sentence: '语序点选',
  rotate: '旋转校准',
  concat: '滑动还原',
  pow: 'PoW 无感',
}

const provider = createMockCaptchaProvider({
  assetsBaseUrl: `${import.meta.env.BASE_URL}gallery`,
})
const triggerHost = document.querySelector<HTMLElement>('#trigger')
const triggerResult = document.querySelector<HTMLElement>('#trigger-result')

if (triggerHost) {
  const trigger = document.createElement('oc-captcha-trigger') as OpenCaptchaTriggerElement
  trigger.provider = provider
  trigger.assessor = async () => ({ action: 'challenge', type: 'slide' })

  trigger.addEventListener('success', (event) => {
    const payload = (event as unknown as CustomEvent<CaptchaSuccessPayload>).detail
    if (triggerResult) {
      triggerResult.className = 'result success'
      triggerResult.textContent = `verification: ${payload.verification}`
    }
  })

  trigger.addEventListener('error', (event) => {
    const payload = (event as unknown as CustomEvent<{ message: string }>).detail
    if (triggerResult) {
      triggerResult.className = 'result error'
      triggerResult.textContent = payload.message
    }
  })

  triggerHost.append(trigger)
}

const grid = document.querySelector<HTMLElement>('#grid')

if (grid) {
  for (const type of types) {
    const card = document.createElement('div')
    card.className = 'card'

    const heading = document.createElement('h2')
    heading.textContent = labels[type]

    const captcha = document.createElement('oc-captcha') as OpenCaptchaElement
    captcha.setAttribute('type', type)
    captcha.setAttribute('width', '340')
    captcha.setAttribute('height', '284')
    captcha.setAttribute('bar-height', '42')
    captcha.provider = provider

    const result = document.createElement('p')
    result.className = 'result'

    captcha.addEventListener('success', (event) => {
      const payload = (event as unknown as CustomEvent<CaptchaSuccessPayload>).detail
      result.className = 'result success'
      result.textContent = `verification: ${payload.verification}`
    })

    captcha.addEventListener('error', (event) => {
      const payload = (event as unknown as CustomEvent<{ message: string }>).detail
      result.className = 'result error'
      result.textContent = payload.message
    })

    card.append(heading, captcha, result)
    grid.append(card)
  }
}
