<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Check as IconCheck,
  Loader2 as IconLoader2,
  MoveHorizontal as IconMoveHorizontal,
  X as IconX,
} from 'lucide-vue-next'
import type {
  CaptchaStatus,
  CaptchaSubmit,
  CaptchaTrackPoint,
  ConcatChallenge,
} from '@opencaptcha/core'
import { useCaptchaI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    challenge: ConcatChallenge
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

const trackRef = ref<HTMLElement | null>(null)
const backgroundSrc = ref('')
const bgNaturalWidth = ref(0)
const bgNaturalHeight = ref(0)
const handleLeft = ref(0)
const dragging = ref(false)
const loaded = ref(false)
const track = ref<CaptchaTrackPoint[]>([])

let startClientX = 0
let startHandleLeft = 0
let dragStartedAt = 0
let loadId = 0

const innerWidth = computed(() => Math.max(1, props.width))
const maxHandleLeft = computed(() => Math.max(1, innerWidth.value - props.barHeight))
const fillWidth = computed(() => handleLeft.value + props.barHeight)
const seam = computed(() => Math.min(0.75, Math.max(0.25, props.challenge.seam ?? 0.5)))
const leftClip = computed(() => `inset(0 ${(1 - seam.value) * 100}% 0 0)`)
const rightClip = computed(() => `inset(0 0 0 ${seam.value * 100}%)`)

const contentLayout = computed(() => {
  if (!bgNaturalWidth.value || !bgNaturalHeight.value) {
    return { scale: 0, offsetX: 0, offsetY: 0, width: 0, height: 0 }
  }
  const scale = Math.min(props.width / bgNaturalWidth.value, props.height / bgNaturalHeight.value)
  const width = bgNaturalWidth.value * scale
  const height = bgNaturalHeight.value * scale
  return {
    scale,
    offsetX: (props.width - width) / 2,
    offsetY: (props.height - height) / 2,
    width,
    height,
  }
})
const contentStyle = computed(() => ({
  left: `${contentLayout.value.offsetX}px`,
  top: `${contentLayout.value.offsetY}px`,
  width: `${contentLayout.value.width}px`,
  height: `${contentLayout.value.height}px`,
}))
const rightImageStyle = computed(() => ({
  transform: `translateX(${-handleLeft.value}px)`,
}))
const interactive = computed(() => loaded.value && !props.disabled && props.status === 'idle')

function dataUrlOf(base64: string, mime: string): string {
  if (base64.startsWith('data:')) return base64
  return `data:${mime};base64,${base64}`
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Captcha image failed to load'))
    image.src = src
  })
}

function offsetInNaturalPixels(): number {
  if (!contentLayout.value.scale) return 0
  return handleLeft.value / contentLayout.value.scale
}

function recordTrack(event?: PointerEvent): void {
  if (!bgNaturalWidth.value || track.value.length >= 240) return

  const trackEl = trackRef.value
  const y = event && trackEl ? Math.round(event.clientY - trackEl.getBoundingClientRect().top) : 0
  track.value.push({
    x: Math.round(offsetInNaturalPixels()),
    y,
    t: Math.round(performance.now() - dragStartedAt),
  })
}

async function load(): Promise<void> {
  const id = ++loadId
  loaded.value = false
  handleLeft.value = 0
  track.value = []

  const source = dataUrlOf(props.challenge.backgroundImage, props.challenge.imageMimeType)

  try {
    const background = await loadImage(source)
    if (id !== loadId) return

    backgroundSrc.value = source
    bgNaturalWidth.value = background.naturalWidth || props.width
    bgNaturalHeight.value = background.naturalHeight || props.height
    loaded.value = true
    emit('ready')
  } catch {
    if (id !== loadId) return
    emit('error', t('captcha.error'))
  }
}

function startDrag(event: PointerEvent): void {
  if (!interactive.value) return

  dragging.value = true
  startClientX = event.clientX
  startHandleLeft = handleLeft.value
  dragStartedAt = performance.now()
  track.value = []
  recordTrack(event)

  const trackEl = trackRef.value
  if (trackEl) {
    try {
      trackEl.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort.
    }
  }
  event.preventDefault()
}

function onPointerMove(event: PointerEvent): void {
  if (!dragging.value) return

  const next = startHandleLeft + (event.clientX - startClientX)
  handleLeft.value = Math.min(maxHandleLeft.value, Math.max(0, next))
  recordTrack(event)
  event.preventDefault()
}

function endDrag(event: PointerEvent): void {
  if (!dragging.value) return

  dragging.value = false
  const trackEl = trackRef.value
  if (trackEl) {
    try {
      trackEl.releasePointerCapture(event.pointerId)
    } catch {
      // The pointer may already have been released.
    }
  }
  recordTrack(event)

  if (handleLeft.value < 2) {
    handleLeft.value = 0
    return
  }

  emit('submit', {
    answer: { offset: Math.round(offsetInNaturalPixels()) },
    track: track.value.slice(),
    trackPoints: track.value.length,
  })
}

watch(() => props.challenge.challengeId, load)
onMounted(load)
onBeforeUnmount(() => {
  loadId += 1
})
</script>

<template>
  <div class="select-none" :style="{ width: `${props.width}px`, height: `${props.height}px` }">
    <div class="relative overflow-hidden bg-muted" :style="{ height: `${props.height}px` }">
      <img
        v-if="backgroundSrc"
        :src="backgroundSrc"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 size-full scale-110 object-cover opacity-45 blur-xl saturate-125"
        draggable="false"
      />

      <div class="absolute" :style="contentStyle">
        <div class="absolute inset-0 overflow-hidden" :style="{ clipPath: leftClip }">
          <img
            :src="backgroundSrc"
            alt=""
            class="block size-full object-fill saturate-110"
            draggable="false"
          />
        </div>
        <div class="absolute inset-0 overflow-hidden" :style="{ clipPath: rightClip }">
          <img
            :src="backgroundSrc"
            alt=""
            class="block size-full object-fill saturate-110"
            :style="rightImageStyle"
            draggable="false"
          />
        </div>
      </div>
    </div>

    <div
      ref="trackRef"
      class="relative touch-none overflow-hidden rounded-b-[var(--radius)] border-t border-border/60 bg-background"
      :style="{ height: `${props.barHeight}px` }"
      @pointerdown="startDrag"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    >
      <div
        class="absolute inset-y-0 left-0 transition-[width] duration-75"
        :class="props.status === 'success' ? 'bg-emerald-500/20' : 'bg-primary/15'"
        :style="{ width: `${fillWidth}px` }"
      />

      <span
        v-if="!dragging"
        class="absolute inset-0 flex items-center justify-center px-10 text-center text-xs text-muted-foreground"
      >
        {{
          !loaded
            ? t('captcha.loading')
            : props.status === 'success'
              ? t('captcha.success')
              : props.status === 'fail'
                ? t('captcha.failed')
                : t('captcha.concatHint')
        }}
      </span>

      <button
        type="button"
        class="absolute flex cursor-grab touch-none items-center justify-center border bg-background shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing disabled:cursor-not-allowed"
        :class="
          props.status === 'success'
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : props.status === 'fail'
              ? 'border-destructive/50 bg-background text-destructive'
              : 'border-border text-muted-foreground'
        "
        :style="{
          left: `${handleLeft}px`,
          top: '0px',
          width: `${props.barHeight}px`,
          height: '100%',
        }"
        :disabled="!interactive"
        :aria-label="t('captcha.concatHint')"
        role="slider"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round((handleLeft / maxHandleLeft) * 100)"
        @pointerdown.stop="startDrag"
      >
        <IconLoader2 v-if="!loaded || props.status === 'checking'" class="size-5 animate-spin" />
        <IconCheck v-else-if="props.status === 'success'" class="size-5" />
        <IconX v-else-if="props.status === 'fail'" class="size-5" />
        <IconMoveHorizontal v-else class="size-5" />
      </button>
    </div>
  </div>
</template>
