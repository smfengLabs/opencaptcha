<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Loader2 as IconLoader2,
  RefreshCw as IconRefreshCw,
  ShieldAlert as IconShieldAlert,
  ShieldCheck as IconShieldCheck,
  X as IconX,
} from 'lucide-vue-next'
import {
  captchaI18n,
  createCaptchaI18n,
  createCaptchaSession,
  getChallengeDescriptor,
  openCaptchaAssessor,
  openCaptchaProvider,
  readCaptchaClientId,
  type CaptchaAssessor,
  type CaptchaI18n,
  type CaptchaMode,
  type CaptchaProvider,
  type CaptchaStatus,
  type CaptchaSuccessPayload,
  type CaptchaType,
} from '@opencaptcha/core'
import { getCaptchaRenderer } from './renderers'
import { provideCaptchaI18n, useCaptchaI18n, type CaptchaLocale } from './i18n'
import { useCaptchaSessionState } from './session'

const props = withDefaults(
  defineProps<{
    captchaType?: CaptchaMode
    /** `inline`, `popup` or `invisible`. Legacy `fixed` / `pop` are aliases. */
    mode?: 'inline' | 'popup' | 'invisible' | 'fixed' | 'pop'
    width?: number
    height?: number
    barHeight?: number
    /** Keep the image + slider content square. `height` is ignored when true. */
    square?: boolean
    title?: string
    /** Locale for this instance. Falls back to the shared default locale. */
    locale?: CaptchaLocale
    /** Explicit i18n instance. Takes precedence over `locale`. */
    i18n?: CaptchaI18n
    /** Replace the default HTTP provider (the demo uses a mock). */
    provider?: CaptchaProvider
    /** Replace the default smart assessor (the demo uses a mock). */
    assessor?: CaptchaAssessor
  }>(),
  {
    captchaType: 'smart',
    mode: 'popup',
    width: 360,
    height: 300,
    barHeight: 48,
    square: false,
    title: '',
    locale: undefined,
    i18n: undefined,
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

// A per-instance locale wins over the shared default; an explicit i18n wins
// over both. This keeps instances independent while preserving the global API.
const localI18n = ref<CaptchaI18n | null>(
  props.locale ? createCaptchaI18n({ locale: props.locale }) : null,
)
const resolvedI18n = computed<CaptchaI18n>(() => props.i18n ?? localI18n.value ?? captchaI18n)
provideCaptchaI18n(resolvedI18n)
const { t } = useCaptchaI18n(() => resolvedI18n.value)

watch(
  () => props.locale,
  (locale) => {
    if (!locale) return
    if (!localI18n.value) localI18n.value = createCaptchaI18n({ locale })
    else localI18n.value.setLocale(locale)
  },
)

const resolvedProvider = (): CaptchaProvider => props.provider ?? openCaptchaProvider
const resolvedAssessor = (): CaptchaAssessor => props.assessor ?? openCaptchaAssessor
const CARD_BORDER = 2
const displayWidth = computed(() => props.width)
const displayHeight = computed(() =>
  props.square ? Math.max(1, props.width - props.barHeight - CARD_BORDER) : props.height,
)
const handleSize = computed(() => props.barHeight)
const cardHeight = computed(() => displayHeight.value + handleSize.value)
const boardWidth = computed(() => Math.max(1, displayWidth.value - CARD_BORDER))

const normalizedMode = computed<'inline' | 'popup' | 'invisible'>(() => {
  if (props.mode === 'inline' || props.mode === 'fixed') return 'inline'
  if (props.mode === 'invisible') return 'invisible'
  return 'popup'
})
const clientId = readCaptchaClientId()
const visible = ref(normalizedMode.value === 'inline')
const dialogRef = ref<HTMLElement | null>(null)
const closeBtnRef = ref<HTMLButtonElement | null>(null)
let previouslyFocused: HTMLElement | null = null

function focusableInDialog(): HTMLElement[] {
  const root = dialogRef.value
  if (!root) return []
  const selectors =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  return Array.from(root.querySelectorAll<HTMLElement>(selectors)).filter(
    (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement,
  )
}

function isModalOpen(): boolean {
  if (normalizedMode.value === 'popup') return visible.value
  if (normalizedMode.value === 'invisible') {
    return Boolean(state.value.challenge) && state.value.phase !== 'closed'
  }
  return false
}

function onKeydown(event: KeyboardEvent): void {
  if (!isModalOpen()) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key !== 'Tab') return
  const items = focusableInDialog()
  if (items.length === 0) {
    event.preventDefault()
    dialogRef.value?.focus()
    return
  }
  const first = items[0]!
  const last = items[items.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

const session = createCaptchaSession({
  getProvider: resolvedProvider,
  getAssessor: resolvedAssessor,
  getMode: () => props.captchaType,
  clientId,
  t: (key, params) => t(key, params),
  autoCloseMs: () => (normalizedMode.value === 'inline' ? 0 : 900),
  retryDelayMs: 1000,
})
const state = useCaptchaSessionState(session)

const challenge = computed(() => state.value.challenge)
const boardReady = computed(() => state.value.boardReady)
const error = computed(() => state.value.error ?? '')
const tip = computed(() => state.value.tip ?? '')
const verified = computed(() => state.value.phase === 'success')
const failed = computed(() => state.value.phase === 'fail')
const checking = computed(() => state.value.phase === 'checking')
const loading = computed(() => state.value.phase === 'assessing' || state.value.phase === 'loading')
const renderer = computed(() => (challenge.value ? getCaptchaRenderer(challenge.value.type) : null))
const status = computed<CaptchaStatus>(() => {
  if (verified.value) return 'success'
  if (failed.value) return 'fail'
  if (checking.value) return 'checking'
  return 'idle'
})
const showStatusPanel = computed(() => !challenge.value || !boardReady.value)
const titleText = computed(() => {
  if (props.title) return props.title
  if (showStatusPanel.value) return t('captcha.smartTitle')
  const descriptor = challenge.value ? getChallengeDescriptor(challenge.value.type) : null
  return t(descriptor?.titleKey ?? 'captcha.slideTitle')
})

// A server may return a type this build has no renderer for. Fail visibly
// instead of leaving the status panel spinning forever.
watch(challenge, (value) => {
  if (value && !getCaptchaRenderer(value.type)) {
    session.setRendererError(t('captcha.misconfigured'))
  }
})

function show(initialType?: CaptchaType): void {
  if (normalizedMode.value !== 'popup') return
  visible.value = true
  void session.refresh(initialType)
}

function execute(): Promise<CaptchaSuccessPayload> {
  if (normalizedMode.value === 'popup' && !visible.value) {
    previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    visible.value = true
  }
  return session.execute()
}

function close(): void {
  if (normalizedMode.value === 'inline') return
  session.close()
}

function refresh(): void {
  void session.refresh()
}

function reset(): void {
  if (normalizedMode.value === 'invisible') session.close()
  else refresh()
}

const modalOpen = computed(() => isModalOpen())

const offSuccess = session.on('success', (payload) => emit('success', payload))
const offError = session.on('error', (payload) => emit('error', payload))
const offReady = session.on('ready', () => emit('ready'))
const offClose = session.on('close', () => {
  if (normalizedMode.value === 'popup') visible.value = false
  emit('close')
})

watch(
  () => [props.provider, props.assessor, props.captchaType] as const,
  () => {
    if (normalizedMode.value === 'inline' || visible.value) void session.refresh()
  },
)

onMounted(() => {
  if (normalizedMode.value !== 'inline') document.addEventListener('keydown', onKeydown)
  if (normalizedMode.value === 'inline') void session.refresh()
})

watch(modalOpen, async (isOpen) => {
  if (normalizedMode.value === 'inline') return
  if (isOpen) {
    previouslyFocused =
      previouslyFocused ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    await nextTick()
    ;(closeBtnRef.value ?? dialogRef.value)?.focus()
  } else {
    previouslyFocused?.focus?.()
    previouslyFocused = null
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  offSuccess()
  offError()
  offReady()
  offClose()
  session.destroy()
  localI18n.value?.dispose()
})

defineExpose({ show, close, refresh, execute, reset })
</script>

<template>
  <Teleport to="body" :disabled="normalizedMode === 'inline'">
    <Transition name="oc-pop">
      <div
        v-if="normalizedMode === 'inline' || modalOpen"
        class="oc-root"
        :class="
          normalizedMode !== 'inline'
            ? 'fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4'
            : 'w-fit max-w-full'
        "
      >
        <div
          ref="dialogRef"
          tabindex="-1"
          :class="[
            normalizedMode !== 'inline'
              ? 'w-auto max-w-[calc(100vw-1.5rem)] rounded-[calc(var(--radius)+8px)] border border-border/60 bg-card p-5 text-card-foreground shadow-[0_24px_70px_-24px_rgba(15,23,42,0.45)] focus:outline-none'
              : '',
            { 'oc-shake': status === 'fail' },
          ]"
          :role="normalizedMode !== 'inline' ? 'dialog' : undefined"
          :aria-modal="normalizedMode !== 'inline' ? 'true' : undefined"
          :aria-label="normalizedMode !== 'inline' ? titleText : undefined"
        >
          <div class="select-none" :style="{ width: `${displayWidth}px` }">
            <div class="mb-3 flex items-center justify-between gap-3">
              <p
                class="min-w-0 flex-1 text-left text-[15px] font-semibold leading-6 text-foreground"
              >
                {{ titleText }}
              </p>
              <div class="flex shrink-0 items-center gap-1">
                <button
                  v-if="challenge && boardReady && !tip && !checking"
                  type="button"
                  class="flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  :aria-label="t('captcha.refresh')"
                  @click="refresh"
                >
                  <IconRefreshCw class="size-4" :class="loading && 'animate-spin'" />
                </button>
                <button
                  v-if="normalizedMode !== 'inline'"
                  ref="closeBtnRef"
                  type="button"
                  class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  :aria-label="t('common.close')"
                  @click="close"
                >
                  <IconX class="size-4" />
                </button>
              </div>
            </div>

            <div
              class="overflow-hidden rounded-[calc(var(--radius)+2px)] border border-border/70 bg-muted shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
              :style="{ width: `${displayWidth}px` }"
            >
              <div class="relative" :style="{ height: `${cardHeight}px` }">
                <component
                  :is="renderer"
                  v-if="challenge && renderer"
                  :key="challenge.challengeId"
                  :challenge="challenge"
                  :width="boardWidth"
                  :height="displayHeight"
                  :bar-height="handleSize"
                  :status="status"
                  :disabled="loading"
                  @ready="session.markReady()"
                  @submit="session.submit"
                  @error="session.setRendererError"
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

                  <div class="space-y-1" role="status" aria-live="polite">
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

                <div
                  v-if="(tip || checking) && boardReady"
                  role="status"
                  aria-live="polite"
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
