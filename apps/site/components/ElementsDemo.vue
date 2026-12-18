<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { createMockCaptchaProvider } from '@opencaptcha/mock'
import type { CaptchaSuccessPayload } from '@opencaptcha/core'
import type { OpenCaptchaElement, OpenCaptchaTriggerElement } from '@opencaptcha/elements'
import { demoTypeLabels, demoTypes, type DemoType, type SiteLang } from './copy'

const props = withDefaults(defineProps<{ lang?: SiteLang }>(), { lang: 'zh' })

const provider = createMockCaptchaProvider({ assetsBaseUrl: withBase('/gallery') })
const stage = ref<HTMLElement | null>(null)
const triggerStage = ref<HTMLElement | null>(null)
const activeType = ref<DemoType>('slide')
const verification = ref('')
const triggerResult = ref('')
const error = ref('')

const locale = computed(() => (props.lang === 'zh' ? 'zh-CN' : 'en-US'))
const labels = computed(() => ({
  trigger: props.lang === 'zh' ? '智能触发按钮' : 'Smart trigger',
  triggerNote:
    props.lang === 'zh'
      ? '点击按钮，元素先做无感评估再决定是否弹出题型。'
      : 'Click the button: the element assesses silently before showing a challenge.',
  reset: props.lang === 'zh' ? '重置' : 'Reset',
}))

let captcha: OpenCaptchaElement | null = null
let trigger: OpenCaptchaTriggerElement | null = null
let moduleLoaded = false

function mountCaptcha(): void {
  const host = stage.value
  if (!host || !moduleLoaded) return

  captcha?.remove()
  verification.value = ''
  error.value = ''

  const element = document.createElement('oc-captcha')
  element.setAttribute('type', activeType.value)
  element.setAttribute('locale', locale.value)
  element.setAttribute('width', '360')
  element.setAttribute('height', '300')
  element.setAttribute('bar-height', '48')
  element.provider = provider
  element.addEventListener('success', (event) => {
    verification.value = (event as CustomEvent<CaptchaSuccessPayload>).detail.verification
    error.value = ''
  })
  element.addEventListener('error', (event) => {
    error.value = (event as unknown as CustomEvent<{ message: string }>).detail.message
  })
  host.replaceChildren(element)
  captcha = element
}

function mountTrigger(): void {
  const host = triggerStage.value
  if (!host || !moduleLoaded) return

  trigger?.remove()
  const element = document.createElement('oc-captcha-trigger')
  element.setAttribute('locale', locale.value)
  element.provider = provider
  element.assessor = async () => ({ action: 'challenge', type: activeType.value })
  element.addEventListener('success', (event) => {
    triggerResult.value = (event as CustomEvent<CaptchaSuccessPayload>).detail.verification
  })
  host.replaceChildren(element)
  trigger = element
}

onMounted(async () => {
  await import('@opencaptcha/elements')
  moduleLoaded = true
  mountCaptcha()
  mountTrigger()
})

onBeforeUnmount(() => {
  captcha?.remove()
  trigger?.remove()
  captcha = null
  trigger = null
})

watch(activeType, () => {
  mountCaptcha()
})

watch(locale, () => {
  mountCaptcha()
  triggerResult.value = ''
  mountTrigger()
})

function resetTrigger(): void {
  triggerResult.value = ''
  mountTrigger()
}
</script>

<template>
  <div class="oc-elements-demo">
    <div class="oc-demo-tabs">
      <button
        v-for="item in demoTypes"
        :key="item"
        type="button"
        class="oc-demo-tab"
        :class="{ 'is-active': activeType === item }"
        @click="activeType = item"
      >
        {{ demoTypeLabels[item][props.lang] }}
      </button>
    </div>

    <div ref="stage" class="oc-elements-stage" />

    <div v-if="verification" class="oc-demo-result is-success">
      verification · {{ verification }}
    </div>
    <div v-else-if="error" class="oc-demo-result is-error">{{ error }}</div>

    <div class="oc-elements-trigger">
      <div class="oc-elements-trigger-head">
        <strong>{{ labels.trigger }}</strong>
        <button type="button" class="oc-elements-reset" @click="resetTrigger">
          {{ labels.reset }}
        </button>
      </div>
      <p>{{ labels.triggerNote }}</p>
      <div ref="triggerStage" class="oc-elements-trigger-stage" />
      <div v-if="triggerResult" class="oc-demo-result is-success">
        verification · {{ triggerResult }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.oc-elements-demo {
  margin: 24px 0 32px;
}

.oc-elements-stage {
  display: flex;
  justify-content: center;
  padding: 24px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}

.oc-elements-trigger {
  margin-top: 20px;
  padding: 16px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
}

.oc-elements-trigger-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.oc-elements-trigger p {
  margin: 6px 0 14px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.oc-elements-trigger-stage {
  max-width: 288px;
}

.oc-elements-reset {
  padding: 4px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  background: transparent;
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}

.oc-elements-reset:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-brand-1);
}
</style>
