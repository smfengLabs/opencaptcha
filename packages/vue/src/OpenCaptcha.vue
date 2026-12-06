<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Loader2 as IconLoader2,
  RefreshCw as IconRefreshCw,
  ShieldAlert as IconShieldAlert,
  ShieldCheck as IconShieldCheck,
  X as IconX,
} from 'lucide-vue-next'
import {
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  openCaptchaAssessor,
  openCaptchaProvider,
  randomChallengeType,
  readCaptchaClientId,
  type CaptchaAssessor,
  type CaptchaChallenge,
  type CaptchaMode,
  type CaptchaProvider,
  type CaptchaStatus,
  type CaptchaSubmit,
  type CaptchaSuccessPayload,
  type CaptchaType,
  type WordsChallenge,
} from '@opencaptcha/core'
import SlideRenderer from './renderers/SlideRenderer.vue'
import WordsRenderer from './renderers/WordsRenderer.vue'
import { setCaptchaLocale, useCaptchaI18n, type CaptchaLocale } from './i18n'

const props = withDefaults(
  defineProps<{
    captchaType?: CaptchaMode
    mode?: 'pop' | 'fixed'
    width?: number
    height?: number
    barHeight?: number
    /** Keep the image + slider content square. `height` is ignored when true. */
    square?: boolean
    title?: string
    locale?: CaptchaLocale
    /** Replace the default HTTP provider (the demo uses a mock). */
    provider?: CaptchaProvider
    /** Replace the default smart assessor (the demo uses a mock). */
    assessor?: CaptchaAssessor
  }>(),
  {
    captchaType: 'smart',
    mode: 'pop',
    width: 380,
    height: 190,
    barHeight: 48,
    square: false,
    title: '',
    locale: 'zh-CN',
    provider: undefined,
    assessor: undefined,
  },
)

const emit = defineEmits<{
  success: [payload: CaptchaSuccessPayload]
  error: [payload: { message: string }]
  ready: []
  close: []
}>()

setCaptchaLocale(props.locale)
const { t } = useCaptchaI18n()
const resolvedProvider = computed<CaptchaProvider>(() => props.provider ?? openCaptchaProvider)
const resolvedAssessor = computed<CaptchaAssessor>(() => props.assessor ?? openCaptchaAssessor)
const CARD_BORDER = 2
const displayWidth = computed(() => props.width)
const displayHeight = computed(() =>
  props.square ? Math.max(1, props.width - props.barHeight - CARD_BORDER) : props.height,
)
const handleSize = computed(() => props.barHeight)
const cardHeight = computed(() => displayHeight.value + handleSize.value)
const boardWidth = computed(() => Math.max(1, displayWidth.value - CARD_BORDER))

const visible = ref(props.mode === 'fixed')
const loading = ref(false)
const checking = ref(false)
const boardReady = ref(false)
const verified = ref(false)
const failed = ref(false)
const error = ref('')
const tip = ref('')
const challenge = ref<CaptchaChallenge | null>(null)
const resolvedType = ref<CaptchaType | null>(null)
const challengeId = ref('')
const clientId = readCaptchaClientId()

let timer: ReturnType<typeof setTimeout> | null = null
let requestId = 0

const wordsPayload = computed<WordsChallenge | null>(() =>
  challenge.value?.type === 'words' ? challenge.value : null,
)

const status = computed<CaptchaStatus>(() => {
  if (verified.value) return 'success'
  if (failed.value) return 'fail'
  if (checking.value) return 'checking'
  return 'idle'
})

/** While any fetch / image decode is in flight, show the smart-check panel. */
const showStatusPanel = computed(() => !challenge.value || !boardReady.value)

const titleText = computed(() => {
  if (props.title) return props.title
  if (showStatusPanel.value) return t('captcha.smartTitle')
  if (challenge.value?.type === 'words') return t('captcha.wordsTitle')
  return t('captcha.slideTitle')
})

function clearTimer(): void {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

function captchaErrorMessage(reason: unknown): string {
  if (reason instanceof CaptchaError) {
    if (reason.code === CAPTCHA_ERROR_CODES.expired) return t('captcha.expired')
    if (reason.code === CAPTCHA_ERROR_CODES.rateLimited) return t('captcha.rateLimited')
    if (reason.code === CAPTCHA_ERROR_CODES.misconfigured) return t('captcha.misconfigured')
  }
  return t('captcha.failed')
}

function resetState(): void {
  loading.value = true
  error.value = ''
  verified.value = false
  failed.value = false
  checking.value = false
  boardReady.value = false
  tip.value = ''
  challengeId.value = ''
  challenge.value = null
  resolvedType.value = null
}

async function fetchChallenge(type: CaptchaType, id: number): Promise<void> {
  try {
    const result = await resolvedProvider.value.challenge({
      type,
      clientId,
      ts: Date.now(),
    })
    if (id !== requestId) return

    challenge.value = result
    resolvedType.value = result.type
    challengeId.value = result.challengeId
    boardReady.value = false
  } catch (reason) {
    if (id !== requestId) return
    error.value = reason instanceof CaptchaError ? captchaErrorMessage(reason) : t('captcha.error')
    emit('error', { message: error.value })
  } finally {
    if (id === requestId) loading.value = false
  }
}

async function refresh(): Promise<void> {
  const id = ++requestId
  clearTimer()
  resetState()

  if (props.captchaType === 'smart') {
    try {
      const result = await resolvedAssessor.value({ clientId, ts: Date.now() })
      if (id !== requestId) return

      if (result.action === 'pass') {
        verified.value = true
        tip.value = t('captcha.smartSuccess')
        emit('success', { verification: result.verification, trackPoints: 0 })
        if (props.mode === 'pop') {
          timer = setTimeout(() => close(), 1200)
        }
        return
      }

      await fetchChallenge(result.type ?? randomChallengeType(), id)
    } catch (reason) {
      if (id !== requestId) return
      error.value = captchaErrorMessage(reason)
      emit('error', { message: error.value })
    } finally {
      if (id === requestId) loading.value = false
    }
    return
  }

  await fetchChallenge(props.captchaType, id)
}

async function runCheck(answer: CaptchaSubmit): Promise<void> {
  if (checking.value || !resolvedType.value || !challenge.value) return

  const type = resolvedType.value
  const currentId = challengeId.value

  checking.value = true

  try {
    const result = await resolvedProvider.value.answer({
      type,
      challengeId: currentId,
      clientId,
      answer: answer.answer,
      track: answer.track,
      ts: Date.now(),
    })
    if (currentId !== challengeId.value) return

    verified.value = true
    failed.value = false
    tip.value = t('captcha.success')
    emit('success', { verification: result.verification, trackPoints: answer.trackPoints })

    if (props.mode === 'pop') {
      timer = setTimeout(() => close(), 900)
    }
  } catch (reason) {
    if (currentId !== challengeId.value) return
    failed.value = true
    verified.value = false
    tip.value = captchaErrorMessage(reason)
    emit('error', { message: tip.value })
    timer = setTimeout(() => void refresh(), 1000)
  } finally {
    checking.value = false
  }
}

function handleRendererError(message: string): void {
  error.value = message
}

function show(): void {
  if (props.mode !== 'pop') return
  visible.value = true
  void refresh()
}

function close(): void {
  clearTimer()
  if (props.mode !== 'pop') return
  visible.value = false
  emit('close')
}

watch(
  () => props.locale,
  (locale) => setCaptchaLocale(locale),
)

watch(
  () => [props.provider, props.assessor, props.captchaType] as const,
  () => {
    if (props.mode === 'fixed' || visible.value) void refresh()
  },
)

onMounted(() => {
  if (props.mode === 'fixed') void refresh()
})

onBeforeUnmount(clearTimer)

defineExpose({ show, close, refresh })
</script>

<template>
  <Teleport to="body" :disabled="props.mode !== 'pop'">
    <Transition name="oc-pop">
      <div
        v-if="props.mode === 'fixed' || visible"
        class="oc-root"
        :class="
          props.mode === 'pop'
            ? 'fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4'
            : ''
        "
      >
        <div
          :class="[
            props.mode === 'pop'
              ? 'w-auto max-w-[calc(100vw-1.5rem)] rounded-[calc(var(--radius)+4px)] border border-border/60 bg-card p-4 text-card-foreground shadow-2xl'
              : '',
            { 'oc-shake': status === 'fail' },
          ]"
          :role="props.mode === 'pop' ? 'dialog' : undefined"
          :aria-modal="props.mode === 'pop' ? 'true' : undefined"
          :aria-label="props.mode === 'pop' ? titleText : undefined"
        >
          <div class="select-none" :style="{ width: `${displayWidth}px` }">
            <div v-if="props.mode === 'pop'" class="mb-3 flex items-center justify-between gap-3">
              <p
                class="min-w-0 flex-1 text-left text-[15px] font-semibold leading-6 text-foreground"
              >
                {{ titleText }}
              </p>
              <button
                v-if="props.mode === 'pop'"
                type="button"
                class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                :aria-label="t('common.close')"
                @click="close"
              >
                <IconX class="size-4" />
              </button>
            </div>

            <div
              class="overflow-hidden rounded-[var(--radius)] border border-border/70 bg-muted shadow-sm"
              :style="{ width: `${displayWidth}px` }"
            >
              <div class="relative" :style="{ height: `${cardHeight}px` }">
                <SlideRenderer
                  v-if="challenge?.type === 'slide'"
                  :key="challenge.challengeId"
                  :challenge="challenge"
                  :width="boardWidth"
                  :height="displayHeight"
                  :bar-height="handleSize"
                  :status="status"
                  :disabled="loading"
                  @ready="boardReady = true"
                  @submit="runCheck"
                  @error="handleRendererError"
                />

                <WordsRenderer
                  v-else-if="wordsPayload"
                  :key="wordsPayload.challengeId"
                  :challenge="wordsPayload"
                  :width="boardWidth"
                  :height="displayHeight"
                  :bar-height="handleSize"
                  :status="status"
                  :disabled="loading"
                  @ready="boardReady = true"
                  @submit="runCheck"
                  @error="handleRendererError"
                />

                <div
                  v-if="showStatusPanel"
                  class="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 overflow-hidden bg-background bg-gradient-to-br from-primary/10 via-background to-primary/5 px-6 text-center"
                >
                  <div class="relative flex size-16 items-center justify-center">
                    <span
                      v-if="!verified && !error"
                      class="absolute inset-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary"
                    />
                    <span
                      v-else
                      class="absolute inset-0 rounded-full border"
                      :class="
                        verified
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-destructive/40 bg-destructive/10'
                      "
                    />
                    <IconLoader2 v-if="!verified && !error" class="size-7 text-primary" />
                    <IconShieldCheck v-else-if="verified" class="size-7 text-emerald-600" />
                    <IconShieldAlert v-else class="size-7 text-destructive" />
                  </div>

                  <div class="space-y-1">
                    <p class="text-sm font-semibold">
                      {{
                        verified
                          ? t('captcha.smartSuccess')
                          : error
                            ? t('captcha.failed')
                            : t('captcha.assessing')
                      }}
                    </p>
                    <p class="text-[11px] leading-4 text-muted-foreground">
                      {{
                        verified
                          ? t('captcha.smartSafe')
                          : error
                            ? error
                            : t('captcha.smartDetecting')
                      }}
                    </p>
                  </div>

                  <button
                    v-if="error"
                    type="button"
                    class="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-input bg-background px-3 text-xs font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    @click="refresh"
                  >
                    {{ t('captcha.retry') }}
                  </button>
                </div>

                <button
                  v-if="challenge && boardReady && !tip && !checking"
                  type="button"
                  class="absolute right-2 top-2 z-30 flex size-7 cursor-pointer items-center justify-center rounded-md bg-black/25 text-white transition-colors hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  :aria-label="t('captcha.refresh')"
                  @click="refresh"
                >
                  <IconRefreshCw class="size-3.5" :class="loading && 'animate-spin'" />
                </button>

                <div
                  v-if="(tip || checking) && boardReady"
                  class="absolute inset-x-0 top-0 z-20 flex h-10 items-center justify-center px-4 text-center text-[13px] font-medium tracking-wide text-white shadow-sm"
                  :class="verified ? 'bg-emerald-600' : failed ? 'bg-destructive' : 'bg-sky-600'"
                >
                  {{ tip || t('captcha.checking') }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
