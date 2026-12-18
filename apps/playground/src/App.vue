<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  OpenCaptcha,
  OpenCaptchaTrigger,
  createHttpAssessor,
  createHttpProvider,
  registerCaptchaLocale,
  type CaptchaLocale,
} from '@opencaptcha/vue'
import type { CaptchaMode, CaptchaSuccessPayload } from '@opencaptcha/core'
import { assessMockCaptcha, createMockCaptchaProvider } from '@opencaptcha/mock'

// Demonstrates adding a locale from application code; missing keys fall back.
registerCaptchaLocale('ja-JP', {
  'common.close': '閉じる',
  'captcha.title': 'セキュリティ認証',
  'captcha.slideTitle': 'スライダーをドラッグしてパズルを完成',
  'captcha.wordsTitle': '対象の文字を順番にクリック',
  'captcha.iconTitle': '対象のアイコンを順番にクリック',
  'captcha.sentenceTitle': '語順どおりに文字をクリック',
  'captcha.rotateTitle': '画像を正位置に回転',
  'captcha.concatTitle': '画像のずれをスライドで合わせる',
  'captcha.powTitle': 'セキュリティチェック',
  'captcha.trigger': 'クリックして認証を開始',
  'captcha.explain': '右へスライドして認証',
  'captcha.refresh': '認証を更新',
  'captcha.loading': 'スマート検出中',
  'captcha.checking': 'スマート検出中...',
  'captcha.retry': '再検出',
  'captcha.success': '認証済み',
  'captcha.failed': '認証に失敗しました。再試行してください',
  'captcha.expired': '認証コードの有効期限が切れました',
  'captcha.rateLimited': '試行回数が多すぎます。しばらくしてから再試行してください',
  'captcha.misconfigured': '認証サービスの設定に問題があります',
  'captcha.clientMismatch': 'クライアント識別子が一致しません',
  'captcha.error': '認証サービスを利用できません',
  'captcha.wordsPrompt': '{words} を順番にクリック',
  'captcha.iconPrompt': '{words} を順番にクリック',
  'captcha.sentencePrompt': '「{words}」の文字を順番にクリック',
  'captcha.rotateHint': '画像をドラッグして正位置に回転',
  'captcha.concatHint': '左右にドラッグして画像を合わせる',
  'captcha.powChecking': '見えない認証を実行中...',
  'captcha.smartTitle': 'スマート認証',
  'captcha.smartDetecting': 'ブラウザ環境とアクセスリスクを検出中...',
  'captcha.smartSuccess': '環境は安全です。認証済み',
  'captcha.smartSafe': '不審なアクセスは検出されませんでした',
  'captcha.assessing': 'スマート検出中',
})

const apiBase = import.meta.env.VITE_CAPTCHA_API_BASE
const provider = apiBase
  ? createHttpProvider({ baseURL: apiBase })
  : createMockCaptchaProvider({ assetsBaseUrl: `${import.meta.env.BASE_URL}gallery` })
const assessor = apiBase ? createHttpAssessor({ baseURL: apiBase }) : assessMockCaptcha
const mode = ref<CaptchaMode>('smart')
const locale = ref<CaptchaLocale>('zh-CN')
const verification = ref('')
const error = ref('')
const popRef = ref<InstanceType<typeof OpenCaptcha> | null>(null)

const modes: Array<{ value: CaptchaMode; label: string }> = [
  { value: 'smart', label: '智能验证' },
  { value: 'slide', label: '滑动拼图' },
  { value: 'words', label: '文字点选' },
  { value: 'icon', label: '图标点选' },
  { value: 'sentence', label: '语序点选' },
  { value: 'rotate', label: '旋转校准' },
  { value: 'concat', label: '滑动还原' },
  { value: 'pow', label: '无感校验' },
]

const locales: Array<{ value: CaptchaLocale; label: string }> = [
  { value: 'zh-CN', label: '中文' },
  { value: 'zh-TW', label: '繁中' },
  { value: 'en-US', label: 'EN' },
  { value: 'ja-JP', label: '日本語' },
]

const isSmart = computed(() => mode.value === 'smart')

function handleSuccess(payload: CaptchaSuccessPayload): void {
  verification.value = payload.verification
  error.value = ''
}

function handleError(payload: { message: string }): void {
  verification.value = ''
  error.value = payload.message
}

function openPopup(): void {
  if (mode.value === 'smart') return
  popRef.value?.show()
}
</script>

<template>
  <main class="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
    <div class="mx-auto max-w-3xl">
      <header class="mb-8">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">OpenCaptcha</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight">Vue 3 行为验证码</h1>
        <p class="mt-2 max-w-xl text-sm leading-6 text-slate-500">
          智能验证优先无感通过；不通过时从滑动拼图、文字/图标点选、语序点选、旋转校准、滑动还原与
          PoW 无感校验中出题。当前后端：{{ apiBase ? 'PHP API' : '本地 Mock' }}。
        </p>
      </header>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="item in modes"
              :key="item.value"
              type="button"
              class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors"
              :class="
                mode === item.value
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              "
              @click="mode = item.value"
            >
              {{ item.label }}
              <span
                v-if="item.value === 'smart'"
                class="rounded-full px-1.5 py-0.5 text-[10px]"
                :class="mode === item.value ? 'bg-white/15' : 'bg-blue-50 text-blue-700'"
              >
                推荐
              </span>
            </button>
          </div>

          <div class="flex overflow-hidden rounded-lg border border-slate-200 text-xs font-medium">
            <button
              v-for="item in locales"
              :key="item.value"
              type="button"
              class="h-8 cursor-pointer px-2.5 transition-colors"
              :class="
                locale === item.value
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              "
              @click="locale = item.value"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <div class="mt-6 flex flex-col items-center">
          <OpenCaptchaTrigger
            v-if="isSmart"
            :provider="provider"
            :assessor="assessor"
            :locale="locale"
            @success="handleSuccess"
            @error="handleError"
          />

          <template v-else>
            <OpenCaptcha
              mode="fixed"
              :captcha-type="mode"
              :provider="provider"
              :assessor="assessor"
              :locale="locale"
              @success="handleSuccess"
              @error="handleError"
            />
            <button
              type="button"
              class="mt-4 h-10 w-full max-w-[280px] cursor-pointer rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              @click="openPopup"
            >
              打开弹窗验证
            </button>
          </template>
        </div>

        <div
          v-if="verification"
          class="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <p class="text-xs font-semibold text-emerald-700">verification</p>
          <code class="mt-1 block break-all text-[11px] leading-5 text-emerald-800">
            {{ verification }}
          </code>
        </div>

        <p v-if="error" class="mt-4 rounded-xl bg-red-50 p-4 text-xs text-red-700">
          {{ error }}
        </p>
      </section>

      <p class="mt-6 text-xs leading-6 text-slate-400">
        前端验证码不是安全边界。challengeId、TTL、一次性
        verification、限流和二次校验必须由后端完成。
      </p>
    </div>

    <OpenCaptcha
      ref="popRef"
      :captcha-type="mode === 'smart' ? 'slide' : mode"
      :provider="provider"
      :assessor="assessor"
      :locale="locale"
      @success="handleSuccess"
      @error="handleError"
    />
  </main>
</template>
