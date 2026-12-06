<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  Check as IconCheck,
  Loader2 as IconLoader2,
  ShieldCheck as IconShieldCheck,
} from 'lucide-vue-next'
import {
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  openCaptchaAssessor,
  openCaptchaProvider,
  randomChallengeType,
  readCaptchaClientId,
  type CaptchaAssessor,
  type CaptchaProvider,
  type CaptchaSuccessPayload,
  type CaptchaType,
} from '@opencaptcha/core'
import OpenCaptcha from './OpenCaptcha.vue'
import { setCaptchaLocale, useCaptchaI18n, type CaptchaLocale } from './i18n'

const props = withDefaults(
  defineProps<{
    provider?: CaptchaProvider
    assessor?: CaptchaAssessor
    locale?: CaptchaLocale
  }>(),
  { provider: undefined, assessor: undefined, locale: 'zh-CN' },
)

const emit = defineEmits<{
  success: [payload: CaptchaSuccessPayload]
  error: [payload: { message: string }]
}>()

setCaptchaLocale(props.locale)
const { t } = useCaptchaI18n()
const clientId = readCaptchaClientId()
const phase = ref<'idle' | 'checking' | 'success'>('idle')
const challengeMode = ref<CaptchaType>('slide')
const popRef = ref<InstanceType<typeof OpenCaptcha> | null>(null)
const resolvedProvider = computed<CaptchaProvider>(() => props.provider ?? openCaptchaProvider)
const resolvedAssessor = computed<CaptchaAssessor>(() => props.assessor ?? openCaptchaAssessor)

watch(
  () => props.locale,
  (locale) => setCaptchaLocale(locale),
)

let resetTimer: ReturnType<typeof setTimeout> | null = null

function clearReset(): void {
  if (resetTimer) {
    clearTimeout(resetTimer)
    resetTimer = null
  }
}

function markSuccess(payload: CaptchaSuccessPayload): void {
  clearReset()
  phase.value = 'success'
  emit('success', payload)
  resetTimer = setTimeout(() => {
    phase.value = 'idle'
  }, 2200)
}

async function run(): Promise<void> {
  if (phase.value !== 'idle') return

  clearReset()
  phase.value = 'checking'

  try {
    const result = await resolvedAssessor.value({ clientId, ts: Date.now() })
    if (result.action === 'pass') {
      markSuccess({ verification: result.verification, trackPoints: 0 })
      return
    }

    phase.value = 'idle'
    challengeMode.value = result.type ?? randomChallengeType()
    await nextTick()
    popRef.value?.show()
  } catch (reason) {
    phase.value = 'idle'
    const limited =
      reason instanceof CaptchaError && reason.code === CAPTCHA_ERROR_CODES.rateLimited
    emit('error', { message: limited ? t('captcha.rateLimited') : t('captcha.error') })
  }
}

function onChallengeSuccess(payload: CaptchaSuccessPayload): void {
  markSuccess(payload)
}

function onChallengeError(payload: { message: string }): void {
  emit('error', payload)
}

onBeforeUnmount(clearReset)
</script>

<template>
  <button
    type="button"
    class="oc-root relative flex h-12 w-full max-w-72 items-center justify-center gap-2 overflow-hidden rounded-[var(--radius)] border bg-card px-4 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait"
    :class="
      phase === 'success'
        ? 'border-emerald-500/60 text-emerald-700 dark:text-emerald-300'
        : 'border-border/70 text-foreground hover:border-primary/50'
    "
    :disabled="phase !== 'idle'"
    @click="run"
  >
    <IconLoader2 v-if="phase === 'checking'" class="size-4 shrink-0 animate-spin text-primary" />
    <IconCheck v-else-if="phase === 'success'" class="size-4 shrink-0" />
    <IconShieldCheck v-else class="size-4 shrink-0" />

    <span class="truncate text-center">
      {{
        phase === 'checking'
          ? t('captcha.assessing')
          : phase === 'success'
            ? t('captcha.success')
            : t('captcha.trigger')
      }}
    </span>

    <span
      v-if="phase === 'checking'"
      class="absolute inset-x-0 bottom-0 h-0.5 animate-pulse bg-gradient-to-r from-transparent via-primary to-transparent"
    />
  </button>

  <OpenCaptcha
    ref="popRef"
    :captcha-type="challengeMode"
    :locale="props.locale"
    :provider="resolvedProvider"
    :assessor="resolvedAssessor"
    @success="onChallengeSuccess"
    @error="onChallengeError"
  />
</template>
