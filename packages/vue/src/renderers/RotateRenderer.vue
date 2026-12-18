<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Check as IconCheck,
  Loader2 as IconLoader2,
  RotateCw as IconRotateCw,
  X as IconX,
} from 'lucide-vue-next'
import type { CaptchaStatus, CaptchaSubmit, RotateChallenge } from '@opencaptcha/core'
import { useCaptchaI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    challenge: RotateChallenge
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

const boardRef = ref<HTMLElement | null>(null)
const backgroundSrc = ref('')
const angle = ref(0)
const loaded = ref(false)
const dragging = ref(false)

let startAngle = 0
let lastPointerAngle: number | null = null
let loadId = 0

const circleSize = computed(() => Math.max(48, Math.min(props.width, props.height) - 20))
const circleStyle = computed(() => ({
  width: `${circleSize.value}px`,
  height: `${circleSize.value}px`,
  left: `${(props.width - circleSize.value) / 2}px`,
  top: `${(props.height - circleSize.value) / 2}px`,
}))
const imageSize = computed(() => circleSize.value * 1.8)
const rotateStyle = computed(() => ({
  width: `${imageSize.value}px`,
  height: `${imageSize.value}px`,
  transform: `translate(-50%, -50%) rotate(${angle.value}deg)`,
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

async function load(): Promise<void> {
  const id = ++loadId
  loaded.value = false
  angle.value = 0

  const source = dataUrlOf(props.challenge.backgroundImage, props.challenge.imageMimeType)

  try {
    await loadImage(source)
    if (id !== loadId) return
    backgroundSrc.value = source
    loaded.value = true
    emit('ready')
  } catch {
    if (id !== loadId) return
    emit('error', t('captcha.error'))
  }
}

function pointerAngle(event: PointerEvent): number | null {
  const el = boardRef.value
  if (!el) return null
  const rect = el.getBoundingClientRect()
  const dx = event.clientX - (rect.left + rect.width / 2)
  const dy = event.clientY - (rect.top + rect.height / 2)
  if (Math.hypot(dx, dy) < circleSize.value * 0.1) return null
  return (Math.atan2(dy, dx) * 180) / Math.PI
}

function normalize(value: number): number {
  return ((value % 360) + 360) % 360
}

function startDrag(event: PointerEvent): void {
  if (!interactive.value) return

  dragging.value = true
  startAngle = angle.value
  lastPointerAngle = pointerAngle(event)

  const el = boardRef.value
  if (el) {
    try {
      el.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort.
    }
  }
  event.preventDefault()
}

function onPointerMove(event: PointerEvent): void {
  if (!dragging.value) return

  const current = pointerAngle(event)
  if (current !== null && lastPointerAngle !== null) {
    let step = current - lastPointerAngle
    if (step > 180) step -= 360
    if (step < -180) step += 360
    angle.value += step
  }
  lastPointerAngle = current
  event.preventDefault()
}

function endDrag(event: PointerEvent): void {
  if (!dragging.value) return

  dragging.value = false
  lastPointerAngle = null

  const el = boardRef.value
  if (el) {
    try {
      el.releasePointerCapture(event.pointerId)
    } catch {
      // The pointer may already have been released.
    }
  }

  const applied = normalize(angle.value)
  const moved = Math.abs(applied - normalize(startAngle))
  const rotated = Math.min(moved, 360 - moved)
  if (rotated < 2) return

  emit('submit', {
    answer: { angle: applied },
    track: [],
    trackPoints: 0,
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
    <div
      ref="boardRef"
      class="relative touch-none overflow-hidden bg-muted"
      :style="{ height: `${props.height}px` }"
      @pointerdown="startDrag"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    >
      <img
        v-if="backgroundSrc"
        :src="backgroundSrc"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 size-full scale-110 object-cover opacity-40 blur-xl saturate-125"
        draggable="false"
      />

      <div
        class="absolute cursor-grab overflow-hidden rounded-full bg-muted shadow-lg ring-2 ring-white/70 active:cursor-grabbing"
        :class="
          props.status === 'success'
            ? 'ring-emerald-400'
            : props.status === 'fail'
              ? 'ring-red-400'
              : ''
        "
        :style="circleStyle"
      >
        <img
          v-if="loaded"
          :src="backgroundSrc"
          alt=""
          class="absolute left-1/2 top-1/2 max-w-none object-cover saturate-110"
          :style="rotateStyle"
          draggable="false"
        />
        <div v-else class="flex size-full items-center justify-center">
          <IconLoader2 class="size-6 animate-spin text-primary" />
        </div>

        <div
          class="pointer-events-none absolute inset-0 rounded-full"
          style="box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25)"
        />
      </div>

      <div
        class="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow"
        :style="{ top: `${(props.height - circleSize) / 2}px` }"
      >
        <IconRotateCw class="size-4" />
      </div>
    </div>

    <div
      class="relative flex items-center justify-center overflow-hidden rounded-b-[var(--radius)] border-t border-border/60 bg-background px-4"
      :style="{ height: `${props.barHeight}px` }"
    >
      <span class="truncate text-center text-xs text-muted-foreground">
        {{
          !loaded
            ? t('captcha.loading')
            : props.status === 'success'
              ? t('captcha.success')
              : props.status === 'fail'
                ? t('captcha.failed')
                : t('captcha.rotateHint')
        }}
      </span>

      <div class="absolute right-3 top-1/2 -translate-y-1/2">
        <IconLoader2
          v-if="!loaded || props.status === 'checking'"
          class="size-5 animate-spin text-primary"
        />
        <IconCheck v-else-if="props.status === 'success'" class="size-5 text-emerald-600" />
        <IconX v-else-if="props.status === 'fail'" class="size-5 text-destructive" />
      </div>
    </div>
  </div>
</template>
