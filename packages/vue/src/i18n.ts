import { readonly, ref } from 'vue'

export type CaptchaLocale = 'zh-CN' | 'en-US'

const zhCN = {
  'common.close': '关闭',
  'captcha.title': '请完成安全验证',
  'captcha.slideTitle': '请拖动滑块完成拼图',
  'captcha.wordsTitle': '请依次点击目标文字',
  'captcha.trigger': '点击按钮开始验证',
  'captcha.explain': '向右滑动完成验证',
  'captcha.refresh': '刷新验证码',
  'captcha.loading': '智能检测中',
  'captcha.checking': '智能检测中...',
  'captcha.retry': '重新检测',
  'captcha.success': '验证通过',
  'captcha.failed': '验证失败，请重试',
  'captcha.expired': '验证码已过期，请重新获取',
  'captcha.rateLimited': '尝试次数过多，请稍后再试',
  'captcha.misconfigured': '验证码服务配置异常',
  'captcha.error': '验证码服务不可用，请检查后端接口',
  'captcha.wordsPrompt': '请依次点击 {words}',
  'captcha.smartTitle': '智能验证',
  'captcha.smartDetecting': '正在检测浏览器环境与访问风险，请稍候...',
  'captcha.smartSuccess': '环境安全，验证通过',
  'captcha.smartSafe': '未检测到异常访问行为',
  'captcha.assessing': '智能检测中',
} as const

type CaptchaMessageKey = keyof typeof zhCN

const enUS: Record<CaptchaMessageKey, string> = {
  'common.close': 'Close',
  'captcha.title': 'Security verification',
  'captcha.slideTitle': 'Drag the slider to finish',
  'captcha.wordsTitle': 'Click the target words in order',
  'captcha.trigger': 'Click to start verification',
  'captcha.explain': 'Slide right to verify',
  'captcha.refresh': 'Refresh captcha',
  'captcha.loading': 'Smart check in progress',
  'captcha.checking': 'Smart check in progress...',
  'captcha.retry': 'Retry',
  'captcha.success': 'Verified',
  'captcha.failed': 'Verification failed, please retry',
  'captcha.expired': 'Captcha expired, please retry',
  'captcha.rateLimited': 'Too many attempts, please try again later',
  'captcha.misconfigured': 'Captcha service is misconfigured',
  'captcha.error': 'Captcha service unavailable. Check the backend endpoint.',
  'captcha.wordsPrompt': 'Click {words} in order',
  'captcha.smartTitle': 'Smart verification',
  'captcha.smartDetecting': 'Checking browser environment and access risk...',
  'captcha.smartSuccess': 'Environment looks safe. Verified.',
  'captcha.smartSafe': 'No suspicious access detected',
  'captcha.assessing': 'Smart check in progress',
}

const messages: Record<CaptchaLocale, Record<CaptchaMessageKey, string>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
}

const locale = ref<CaptchaLocale>('zh-CN')

export function setCaptchaLocale(next: CaptchaLocale): void {
  locale.value = next
}

function translate(key: CaptchaMessageKey, params?: Record<string, string | number>): string {
  let text = messages[locale.value][key] ?? messages['zh-CN'][key] ?? key
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.split(`{${name}}`).join(String(value))
    }
  }
  return text
}

export function useCaptchaI18n() {
  return {
    locale: readonly(locale),
    setLocale: setCaptchaLocale,
    t: translate,
  }
}
