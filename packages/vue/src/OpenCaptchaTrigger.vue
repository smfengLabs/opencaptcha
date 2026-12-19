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
  captchaI18n,
  createCaptchaI18n,
  openCaptchaAssessor,
  openCaptchaProvider,
  randomChallengeType,
  readCaptchaClientId,
  type CaptchaAssessor,
  type CaptchaI18n,
  type CaptchaProvider,
  type CaptchaSuccessPayload,
  type CaptchaType,
} from '@opencaptcha/core'
import OpenCaptcha from './OpenCaptcha.vue'
import { useCaptchaI18n, type CaptchaLocale } from './i18n'

const props = withDefaults(
  defineProps<{
    provider?: CaptchaProvider
    assessor?: CaptchaAssessor
    locale?: CaptchaLocale
    /** Explicit i18n instance. Takes precedence over `locale`. */
    i18n?: CaptchaI18n
    /** Visual variant of the trigger. */
    variant?: 'button' | 'checkbox'
  }>(),
  {
    provider: undefined,
    assessor: undefined,
    locale: undefined,
    i18n: undefined,
    variant: 'button',
  },
)

const emit = defineEmits<{
  success: [payload: CaptchaSuccessPayload]
  error: [payload: { message: string }]
}>()

const localI18n = ref<CaptchaI18n | null>(
  props.locale ? createCaptchaI18n({ locale: props.locale }) : null,
)
const resolvedI18n = computed<CaptchaI18n>(() => props.i18n ?? localI18n.value ?? captchaI18n)
const { t } = useCaptchaI18n(() => resolvedI18n.value)
const clientId = readCaptchaClientId()
const phase = ref<'idle' | 'checking' | 'success'>('idle')
let lastChallengeType: CaptchaType | null = null
const popRef = ref<InstanceType<typeof OpenCaptcha> | null>(null)
const resolvedProvider = computed<CaptchaProvider>(() => props.provider ?? openCaptchaProvider)
const resolvedAssessor = computed<CaptchaAssessor>(() => props.assessor ?? openCaptchaAssessor)

watch(
  () => props.locale,
  (locale) => {
    if (!locale) return
    if (!localI18n.value) localI18n.value = createCaptchaI18n({ locale })
    else localI18n.value.setLocale(locale)
  },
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
    const previousType = lastChallengeType ?? undefined
    const result = await resolvedAssessor.value({
      clientId,
      ts: Date.now(),
      previousType,
    })
    if (result.action === 'pass') {
      lastChallengeType = null
      markSuccess({ verification: result.verification, trackPoints: 0 })
      return
    }

    const type = result.type ?? randomChallengeType(undefined, previousType)
    lastChallengeType = type
    phase.value = 'idle'
    await nextTick()
    popRef.value?.show(type)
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

onBeforeUnmount(() => {
  clearReset()
  localI18n.value?.dispose()
})
</script>

<template>
  <button
    type="button"
    class="oc-root relative flex w-full items-center overflow-hidden rounded-[var(--radius)] border bg-card px-4 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait"
    :class="[
      variant === 'checkbox'
        ? 'h-[65px] max-w-[300px] justify-start gap-3 rounded-[4px] text-left'
        : 'h-12 max-w-72 justify-center gap-2',
      phase === 'success'
        ? 'border-emerald-500/60 text-emerald-700 dark:text-emerald-300'
        : 'border-border/70 text-foreground hover:border-primary/50',
    ]"
    :role="variant === 'checkbox' ? 'checkbox' : undefined"
    :aria-checked="variant === 'checkbox' ? phase === 'success' : undefined"
    :disabled="phase !== 'idle'"
    @click="run"
  >
    <span
      v-if="variant === 'checkbox'"
      class="flex size-6 shrink-0 items-center justify-center rounded border-2"
      :class="
        phase === 'success'
          ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'border-border'
      "
    >
      <IconLoader2 v-if="phase === 'checking'" class="size-4 animate-spin text-primary" />
      <IconCheck v-else-if="phase === 'success'" class="size-4" />
    </span>
    <template v-else>
      <IconLoader2 v-if="phase === 'checking'" class="size-4 shrink-0 animate-spin text-primary" />
      <IconCheck v-else-if="phase === 'success'" class="size-4 shrink-0" />
      <IconShieldCheck v-else class="size-4 shrink-0" />
    </template>

    <span class="truncate" :class="variant === 'checkbox' ? 'text-left' : 'text-center'">
      {{
        phase === 'checking'
          ? t('captcha.assessing')
          : phase === 'success'
            ? t('captcha.success')
            : variant === 'checkbox'
              ? t('captcha.checkboxLabel')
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
    captcha-type="smart"
    :i18n="resolvedI18n"
    :provider="resolvedProvider"
    :assessor="resolvedAssessor"
    @success="onChallengeSuccess"
    @error="onChallengeError"
  />
</template>
