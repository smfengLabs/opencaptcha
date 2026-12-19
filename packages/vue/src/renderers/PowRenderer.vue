<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import {
  Loader2 as IconLoader2,
  ShieldAlert as IconShieldAlert,
  ShieldCheck as IconShieldCheck,
} from 'lucide-vue-next'
import type { CaptchaStatus, CaptchaSubmit, PowChallenge } from '@opencaptcha/core'
import { useCaptchaI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    challenge: PowChallenge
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
const MAX_ATTEMPTS = 2_000_000

let runId = 0

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function solve(): Promise<void> {
  const id = ++runId
  const challenge = props.challenge
  if (challenge.type !== 'pow') return

  emit('ready')

  const subtle = globalThis.crypto?.subtle
  if (!subtle) {
    emit('error', t('captcha.error'))
    return
  }

  const difficulty = challenge.difficulty
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
    emit('error', t('captcha.misconfigured'))
    return
  }

  const target = '0'.repeat(difficulty)
  const encoder = new TextEncoder()
  let nonce = 0

  while (runId === id && nonce <= MAX_ATTEMPTS) {
    const digest = await subtle.digest('SHA-256', encoder.encode(challenge.salt + nonce))
    if (runId !== id) return

    if (toHex(digest).startsWith(target)) {
      emit('submit', {
        answer: { solution: String(nonce) },
        track: [],
        trackPoints: 0,
      })
      return
    }

    nonce += 1
    if (nonce % 256 === 0) {
      // Yield so the UI stays responsive while hashing.
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  }

  if (runId === id) emit('error', t('captcha.error'))
}

watch(() => props.challenge.challengeId, solve)
onMounted(solve)
onBeforeUnmount(() => {
  runId += 1
})
</script>

<template>
  <div class="select-none" :style="{ width: `${props.width}px`, height: `${props.height}px` }">
    <div
      class="relative flex items-center justify-center overflow-hidden bg-background bg-gradient-to-br from-primary/10 via-background to-primary/5"
      :style="{ height: `${props.height}px` }"
    >
      <div class="flex flex-col items-center gap-3 px-6 text-center">
        <div class="relative flex size-16 items-center justify-center">
          <span
            v-if="props.status !== 'success' && props.status !== 'fail'"
            class="absolute inset-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary"
          />
          <span
            v-else
            class="absolute inset-0 rounded-full border"
            :class="
              props.status === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-destructive/40 bg-destructive/10'
            "
          />
          <IconLoader2
            v-if="props.status !== 'success' && props.status !== 'fail'"
            class="size-7 text-primary"
          />
          <IconShieldCheck v-else-if="props.status === 'success'" class="size-7 text-emerald-600" />
          <IconShieldAlert v-else class="size-7 text-destructive" />
        </div>

        <div class="space-y-1">
          <p class="text-sm font-semibold">
            {{
              props.status === 'success'
                ? t('captcha.powSuccess')
                : props.status === 'fail'
                  ? t('captcha.failed')
                  : t('captcha.powChecking')
            }}
          </p>
          <p class="text-[11px] leading-4 text-muted-foreground">
            {{
              props.status === 'success'
                ? t('captcha.powSuccessDetail')
                : props.status === 'fail'
                  ? t('captcha.failed')
                  : t('captcha.powDetecting')
            }}
          </p>
        </div>
      </div>
    </div>

    <div
      class="relative flex items-center justify-center overflow-hidden rounded-b-[var(--radius)] border-t border-border/60 bg-background px-4"
      :style="{ height: `${props.barHeight}px` }"
    >
      <span class="truncate text-center text-xs text-muted-foreground">
        {{
          props.status === 'success'
            ? t('captcha.success')
            : props.status === 'fail'
              ? t('captcha.failed')
              : t('captcha.powChecking')
        }}
      </span>
    </div>
  </div>
</template>
