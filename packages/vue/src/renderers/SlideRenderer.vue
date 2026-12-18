<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
  Check as IconCheck,
  ChevronRight as IconChevronRight,
  Loader2 as IconLoader2,
  X as IconX,
} from 'lucide-vue-next'
import type {
  CaptchaStatus,
  CaptchaSubmit,
  CaptchaTrackPoint,
  SlideChallenge,
} from '@opencaptcha/core'
import { useCaptchaI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    challenge: SlideChallenge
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
const PIECE_INSET = 4

const trackRef = ref<HTMLElement | null>(null)
const backgroundSrc = ref('')
const pieceSrc = ref('')
const bgNaturalWidth = ref(0)
const bgNaturalHeight = ref(0)
const pieceNaturalWidth = ref(0)
const pieceNaturalHeight = ref(0)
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
const progress = computed(() =>
  Math.max(0, Math.min(1, handleLeft.value / Math.max(1, maxHandleLeft.value))),
)

/**
 * The square shell keeps the image at its natural aspect ratio, centered in the
 * taller area. A blurred cover copy fills the top/bottom bands, and the piece
 * strip is shifted by the same vertical offset so it stays aligned.
 */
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
const pieceStyle = computed(() => ({
  left: `${handleLeft.value + PIECE_INSET}px`,
  top: `${contentLayout.value.offsetY}px`,
  width: `${pieceNaturalWidth.value * contentLayout.value.scale}px`,
  height: `${pieceNaturalHeight.value * contentLayout.value.scale}px`,
}))
const interactive = computed(() => loaded.value && !props.disabled && props.status === 'idle')

function currentPointX(): number {
  if (!contentLayout.value.scale) return 0
  return Math.round(
    (handleLeft.value + PIECE_INSET - contentLayout.value.offsetX) / contentLayout.value.scale,
  )
}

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

function recordTrack(event?: PointerEvent): void {
  if (!bgNaturalWidth.value || track.value.length >= 240) return

  const trackEl = trackRef.value
  const y = event && trackEl ? Math.round(event.clientY - trackEl.getBoundingClientRect().top) : 0
  track.value.push({
    x: currentPointX(),
    y,
    t: Math.round(performance.now() - dragStartedAt),
  })
}

async function load(): Promise<void> {
  const id = ++loadId
  loaded.value = false
  handleLeft.value = 0
  track.value = []

  const backgroundSource = dataUrlOf(props.challenge.backgroundImage, props.challenge.imageMimeType)
  const pieceSource = dataUrlOf(props.challenge.pieceImage, 'image/png')

  try {
    const [background, piece] = await Promise.all([
      loadImage(backgroundSource),
      loadImage(pieceSource),
    ])
    if (id !== loadId) return

    backgroundSrc.value = backgroundSource
    pieceSrc.value = pieceSource
    bgNaturalWidth.value = background.naturalWidth || props.width
    bgNaturalHeight.value = background.naturalHeight || props.height
    pieceNaturalWidth.value = piece.naturalWidth || 0
    pieceNaturalHeight.value = piece.naturalHeight || 0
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
    answer: { x: currentPointX(), y: props.challenge.pieceY ?? 5 },
    track: track.value.slice(),
    trackPoints: track.value.length,
  })
}

watch(() => props.challenge.challengeId, load)
onMounted(load)
</script>

<template>
  <div class="select-none" :style="{ width: `${props.width}px`, height: `${props.height}px` }">
    <div class="relative overflow-hidden bg-muted" :style="{ height: `${props.height}px` }">
      <img
        :src="backgroundSrc"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 size-full scale-110 object-cover opacity-45 blur-xl saturate-125"
        draggable="false"
      />
      <div class="absolute" :style="contentStyle">
        <img
          :src="backgroundSrc"
          alt=""
          class="block size-full object-fill saturate-110"
          draggable="false"
        />
      </div>

      <div class="pointer-events-none absolute z-10" :style="pieceStyle">
        <img
          :src="pieceSrc"
          alt=""
          class="block size-full object-fill drop-shadow-md"
          draggable="false"
        />
      </div>
    </div>

    <div
      ref="trackRef"
      class="relative touch-none overflow-hidden rounded-b-[var(--radius)] border-t border-border/60 bg-muted shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]"
      :style="{ height: `${props.barHeight}px` }"
      @pointerdown="startDrag"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    >
      <div
        class="absolute inset-y-0 left-0 transition-[width] duration-75"
        :class="
          props.status === 'success'
            ? 'bg-gradient-to-r from-emerald-500/25 to-emerald-500/10'
            : 'bg-gradient-to-r from-primary/20 to-primary/5'
        "
        :style="{ width: `${fillWidth}px` }"
      />

      <span
        v-if="!dragging"
        class="absolute inset-0 flex items-center justify-center px-10 text-center text-[12.5px] font-medium tracking-wide text-muted-foreground"
      >
        {{
          !loaded
            ? t('captcha.loading')
            : props.status === 'success'
              ? t('captcha.success')
              : t('captcha.explain')
        }}
      </span>

      <button
        type="button"
        class="absolute flex cursor-grab touch-none items-center justify-center rounded-full transition-[background,box-shadow,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing disabled:cursor-not-allowed"
        :class="
          props.status === 'success'
            ? 'bg-emerald-500 text-white shadow-[0_10px_22px_-6px_rgba(16,185,129,0.55)]'
            : props.status === 'fail'
              ? 'bg-background text-destructive ring-1 ring-destructive/40'
              : 'bg-gradient-to-b from-[#5b9bff] to-[#2563eb] text-white shadow-[0_10px_22px_-6px_rgba(37,99,235,0.65),inset_0_1px_0_rgba(255,255,255,0.35)]'
        "
        :style="{
          left: `${handleLeft}px`,
          top: '5px',
          width: `${props.barHeight}px`,
          height: 'calc(100% - 10px)',
        }"
        :disabled="!interactive"
        :aria-label="t('captcha.explain')"
        :aria-valuenow="Math.round(progress * 100)"
        aria-valuemin="0"
        aria-valuemax="100"
        role="slider"
        @pointerdown.stop="startDrag"
      >
        <IconLoader2 v-if="!loaded || props.status === 'checking'" class="size-5 animate-spin" />
        <IconCheck v-else-if="props.status === 'success'" class="size-5" />
        <IconX v-else-if="props.status === 'fail'" class="size-5" />
        <IconChevronRight v-else class="size-5" />
      </button>
    </div>
  </div>
</template>
