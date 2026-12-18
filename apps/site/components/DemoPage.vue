<script setup lang="ts">
import { computed, ref } from 'vue'
import CaptchaDemo from './CaptchaDemo.vue'
import SiteIcon from './SiteIcon.vue'
import {
  demoCopy,
  demoTypeDescriptions,
  demoTypeLabels,
  demoTypes,
  type DemoType,
  type SiteLang,
} from './copy'

const props = defineProps<{ lang: SiteLang }>()

const activeType = ref<DemoType>('slide')
const copy = computed(() => demoCopy[props.lang])
const base = computed(() => (props.lang === 'en' ? '/en' : ''))
const activeLabel = computed(() => demoTypeLabels[activeType.value][props.lang])
const activeDescription = computed(() => demoTypeDescriptions[activeType.value][props.lang])
</script>

<template>
  <div class="oc-demo-page">
    <div class="oc-section-head">
      <h1>{{ copy.title }}</h1>
      <p>{{ copy.subtitle }}</p>
    </div>

    <div class="oc-demo-layout">
      <aside class="oc-type-list">
        <button
          v-for="item in demoTypes"
          :key="item"
          type="button"
          class="oc-type-button"
          :class="{ 'is-active': activeType === item }"
          @click="activeType = item"
        >
          <strong>{{ demoTypeLabels[item][props.lang] }}</strong>
          <span>{{ demoTypeDescriptions[item][props.lang] }}</span>
        </button>
      </aside>

      <main class="oc-demo-main">
        <div class="oc-demo-shell">
          <h2 style="margin-top: 0">{{ activeLabel }}</h2>
          <p style="margin-top: 6px; color: var(--vp-c-text-2); font-size: 13px">
            {{ activeDescription }}
          </p>
          <CaptchaDemo :lang="lang" :type="activeType" :show-tabs="false" />
        </div>

        <p class="oc-demo-result">{{ copy.note }}</p>

        <p style="margin-top: 24px">
          <a class="oc-btn oc-btn-primary" :href="`${base}/guide/react`">
            {{ lang === 'zh' ? '开始接入' : 'Get started' }}
            <SiteIcon name="arrow" :size="16" />
          </a>
        </p>
      </main>
    </div>
  </div>
</template>
