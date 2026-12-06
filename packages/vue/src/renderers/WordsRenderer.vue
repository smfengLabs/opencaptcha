<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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

function dataUrlOf(base64: string, mime: string): string {
  if (base64.startsWith('data:')) return base64
  return `data:${mime};base64,${base64}`
}

const imageSrc = computed(() =>
  dataUrlOf(props.challenge.backgroundImage, props.challenge.imageMimeType),
)
const targetCount = computed(() => props.challenge.words.length)
const prompt = computed(() =>
  t('captcha.wordsPrompt', {
    words: props.challenge.words.map((word) => `"${word}"`).join(' '),
  }),
)
const done = computed(() => clicks.value.length === targetCount.value)
const interactive = computed(() => !props.disabled && props.status === 'idle' && loaded.value)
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

  const next = [
    ...clicks.value,
    {
      x,
      y,
      left: event.clientX - containerRect.left,
      top: event.clientY - containerRect.top,
    },
  ]
  clicks.value = next

  // Words submit as soon as the requested targets are picked.
  if (next.length === targetCount.value) {
    submitAnswer(next)
  }
}

function submitAnswer(items = clicks.value): void {
  if (props.status !== 'idle' || !loaded.value) return

  emit('submit', {
    answer: { points: items.map(({ x, y }) => ({ x, y })) },
    track: [],
    trackPoints: items.length,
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
        class="captcha-click-marker pointer-events-none absolute z-10 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[11px] font-semibold text-white shadow-md"
        :class="
          props.status === 'success'
            ? 'border-emerald-300 bg-emerald-600'
            : props.status === 'fail'
              ? 'border-red-300 bg-destructive'
              : 'border-primary-foreground/60 bg-primary'
        "
        :style="{ left: `${click.left}px`, top: `${click.top}px` }"
      >
        {{ index + 1 }}
      </span>
    </div>

    <div
      class="flex items-center justify-center overflow-hidden border-t border-border/60 bg-background px-4"
      :style="{ height: `${props.barHeight}px` }"
    >
      <span class="truncate text-center text-[15px] font-medium leading-6 text-foreground">
        {{ prompt }}
      </span>
    </div>
  </div>
</template>
