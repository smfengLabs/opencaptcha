<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { OpenCaptcha } from '@opencaptcha/vue'
import { createMockCaptchaProvider } from '@opencaptcha/mock'
import type { CaptchaSuccessPayload } from '@opencaptcha/core'
import { demoTypeLabels, demoTypes, type DemoType, type SiteLang } from './copy'

const props = withDefaults(
  defineProps<{
    lang?: SiteLang
    type?: DemoType
    compact?: boolean
    showTabs?: boolean
  }>(),
  { lang: 'zh', type: 'slide', compact: false, showTabs: true },
)

const provider = createMockCaptchaProvider({
  assetsBaseUrl: withBase('/gallery'),
})
const activeType = ref<DemoType>(props.type)
const verification = ref('')
const error = ref('')

watch(
  () => props.type,
  (value) => {
    activeType.value = value
  },
)

watch(activeType, () => {
  verification.value = ''
  error.value = ''
})

const locale = computed(() => (props.lang === 'zh' ? 'zh-CN' : 'en-US'))

function onSuccess(payload: CaptchaSuccessPayload): void {
  verification.value = payload.verification
  error.value = ''
}

function onError(payload: { message: string }): void {
  error.value = payload.message
  verification.value = ''
}
</script>

<template>
  <div>
    <div v-if="showTabs" class="oc-demo-tabs">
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

    <div class="oc-demo-body">
      <OpenCaptcha
        :key="activeType"
        mode="fixed"
        :captcha-type="activeType"
        :provider="provider"
        :locale="locale"
        :width="compact ? 320 : 360"
        :height="compact ? 268 : 300"
        :bar-height="compact ? 44 : 48"
        @success="onSuccess"
        @error="onError"
      />
    </div>

    <div v-if="verification" class="oc-demo-result is-success">
      verification · {{ verification }}
    </div>
    <div v-else-if="error" class="oc-demo-result is-error">{{ error }}</div>
  </div>
</template>
