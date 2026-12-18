<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RotateCcw as IconRotateCcw } from 'lucide-vue-next'
import type { CaptchaStatus, CaptchaSubmit, WordsChallenge } from '@opencaptcha/core'
import { useCaptchaI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    challenge: WordsChallenge
    width: number
    height: number
    barHeight: number
    status: CaptchaStatus
    disabled?: boolean
  }>(),
  { disabled: false },
)

const emit = defineEmits<{
  submit: [answer: CaptchaSubmit]
  ready: []
  error: [message: string]
}>()

const { t } = useCaptchaI18n()
const imageRef = ref<HTMLImageElement | null>(null)
const clicks = ref<Array<{ x: number; y: number; left: number; top: number }>>([])
const loaded = ref(false)
const naturalWidth = ref(0)
const naturalHeight = ref(0)

const CHIP_COLORS = ['#e11d48', '#7c3aed', '#0d9488', '#d97706', '#2563eb', '#db2777']

function dataUrlOf(base64: string, mime: string): string {
  if (base64.startsWith('data:')) return base64
  return `data:${mime};base64,${base64}`
}

const imageSrc = computed(() =>
  dataUrlOf(props.challenge.backgroundImage, props.challenge.imageMimeType),
)
const words = computed(() => props.challenge.words)
const targetCount = computed(() => props.challenge.words.length)
const prompt = computed(() => {
  const list = props.challenge.words
  if (props.challenge.type === 'icon') {
    if (props.challenge.iconImages?.length) return t('captcha.iconTitle')
    return t('captcha.iconPrompt', { words: list.join(' ') })
  }
  if (props.challenge.type === 'sentence') {
    return t('captcha.sentencePrompt', { words: list.join('') })
  }
  return t('captcha.wordsPrompt', {
    words: list.map((word) => `"${word}"`).join(' '),
  })
})
const done = computed(() => clicks.value.length === targetCount.value)
const interactive = computed(() => !props.disabled && props.status === 'idle' && loaded.value)
const canConfirm = computed(() => done.value && props.status === 'idle' && loaded.value)
const canReset = computed(() => clicks.value.length > 0 && props.status === 'idle')
const contentStyle = computed(() => {
  if (!naturalWidth.value || !naturalHeight.value) return { opacity: '0' }
  const scale = Math.min(props.width / naturalWidth.value, props.height / naturalHeight.value)
  const width = naturalWidth.value * scale
  const height = naturalHeight.value * scale
  return {
    left: `${(props.width - width) / 2}px`,
    top: `${(props.height - height) / 2}px`,
    width: `${width}px`,
    height: `${height}px`,
  }
})

function chipStyle(index: number): Record<string, string> {
  const color = CHIP_COLORS[index % CHIP_COLORS.length]
  return {
    color,
    background: `color-mix(in srgb, ${color} 10%, transparent)`,
    transform: `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
  }
}

function onImageLoad(): void {
  const image = imageRef.value
  if (!image) return
  naturalWidth.value = image.naturalWidth
  naturalHeight.value = image.naturalHeight
  loaded.value = true
  emit('ready')
}

function onImageError(): void {
  loaded.value = false
  emit('error', t('captcha.error'))
}

function onImageClick(event: MouseEvent): void {
  if (!interactive.value || done.value) return

  const image = imageRef.value
  if (!image) return
  const rect = image.getBoundingClientRect()
  const left = event.clientX - rect.left
  const top = event.clientY - rect.top
  if (left < 0 || top < 0 || left > rect.width || top > rect.height) return

  const container = event.currentTarget as HTMLElement
  const containerRect = container.getBoundingClientRect()
  const x = Math.round((left / rect.width) * naturalWidth.value)
  const y = Math.round((top / rect.height) * naturalHeight.value)

  clicks.value = [
    ...clicks.value,
    {
      x,
      y,
      left: event.clientX - containerRect.left,
      top: event.clientY - containerRect.top,
    },
  ]
}

function reset(): void {
  if (!canReset.value) return
  clicks.value = []
}

function submitAnswer(): void {
  if (!canConfirm.value) return

  emit('submit', {
    answer: { points: clicks.value.map(({ x, y }) => ({ x, y })) },
    track: [],
    trackPoints: clicks.value.length,
  })
}

watch(
  () => props.challenge.challengeId,
  () => {
    clicks.value = []
    loaded.value = false
    naturalWidth.value = 0
    naturalHeight.value = 0
  },
)
</script>

<template>
  <div class="select-none">
    <div
      class="relative overflow-hidden bg-muted"
      :style="{ width: `${props.width}px`, height: `${props.height}px` }"
      :aria-label="prompt"
      @click="onImageClick"
    >
      <img
        :src="imageSrc"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 size-full scale-110 object-cover opacity-45 blur-xl saturate-125"
        draggable="false"
      />
      <img
        ref="imageRef"
        :src="imageSrc"
        alt=""
        class="absolute block max-w-none object-fill saturate-110 transition-opacity"
        :class="!loaded && 'opacity-0'"
        :style="contentStyle"
        draggable="false"
        @load="onImageLoad"
        @error="onImageError"
      />

      <span
        v-for="(click, index) in clicks"
        :key="`${click.x}-${click.y}-${index}`"
        class="oc-marker-pop pointer-events-none absolute z-10 flex size-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[11px] font-semibold text-white"
        :class="
          props.status === 'success'
            ? 'border-white/60 bg-emerald-500 shadow-[0_6px_14px_rgba(16,185,129,0.45)]'
            : props.status === 'fail'
              ? 'border-white/60 bg-destructive shadow-[0_6px_14px_rgba(220,38,38,0.45)]'
              : 'border-white/70 bg-gradient-to-b from-[#5b9bff] to-[#2563eb] shadow-[0_6px_14px_rgba(37,99,235,0.45)]'
        "
        :style="{ left: `${click.left}px`, top: `${click.top}px` }"
      >
        {{ index + 1 }}
      </span>
    </div>

    <div
      class="flex items-center gap-2 border-t border-border/60 bg-background px-2.5"
      :style="{ height: `${props.barHeight}px` }"
    >
      <button
        type="button"
        class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-35"
        :aria-label="t('common.reset')"
        :disabled="!canReset"
        @click="reset"
      >
        <IconRotateCcw class="size-[15px]" />
      </button>

      <div class="flex min-w-0 flex-1 items-center justify-center gap-1.5 overflow-hidden">
        <span
          v-for="(word, index) in words"
          :key="`${word}-${index}`"
          class="oc-word-chip"
          :class="{ 'oc-word-chip-icon': Boolean(challenge.iconImages?.[index]) }"
          :style="chipStyle(index)"
        >
          <span
            v-if="challenge.iconImages?.[index]"
            class="oc-word-chip-icon-mark"
            :style="{ '--oc-chip-icon': `url(${challenge.iconImages[index]})` }"
          />
          <template v-else>{{ word }}</template>
        </span>
      </div>

      <button
        type="button"
        class="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-lg px-3 text-[13px] font-semibold transition-all disabled:cursor-not-allowed"
        :class="
          canConfirm
            ? 'bg-gradient-to-b from-[#4f8dfb] to-[#2563eb] text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.65),inset_0_1px_0_rgba(255,255,255,0.3)] hover:brightness-105 active:translate-y-px'
            : 'bg-muted text-muted-foreground/70'
        "
        :disabled="!canConfirm"
        @click="submitAnswer"
      >
        {{ t('common.confirm') }}
      </button>
    </div>
  </div>
</template>
