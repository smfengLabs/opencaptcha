<script setup lang="ts">
import { computed } from 'vue'
import SiteIcon from './SiteIcon.vue'
import { adaptersCopy, type SiteLang } from './copy'

interface AdapterItem {
  id: string
  name: string
  pkg: string
  status: string
  desc: string
  href?: string
}

const props = defineProps<{ lang: SiteLang }>()

const copy = computed(() => adaptersCopy[props.lang])
const adapters = computed<AdapterItem[]>(() => copy.value.adapters as AdapterItem[])
const base = computed(() => (props.lang === 'en' ? '/en' : ''))

function onSpotlight(event: PointerEvent): void {
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  el.style.setProperty('--my', `${event.clientY - rect.top}px`)
}
</script>

<template>
  <div class="oc-docs-page oc-adapters-page">
    <div v-reveal class="oc-section-head">
      <h1>{{ copy.title }}</h1>
      <p>{{ copy.subtitle }}</p>
    </div>

    <p class="oc-adapters-note">{{ copy.note }}</p>

    <div class="oc-docs-grid">
      <a
        v-for="(item, index) in adapters"
        :id="item.id"
        :key="item.id"
        v-reveal="index * 50"
        class="oc-docs-card oc-adapter-card oc-spotlight"
        :href="`${base}${item.href}`"
        @pointermove="onSpotlight"
      >
        <span class="oc-adapter-top">
          <span class="oc-adapter-pkg">{{ item.pkg }}</span>
        </span>
        <h3>{{ item.name }}</h3>
        <p>{{ item.desc }}</p>
        <span class="oc-docs-link">
          <SiteIcon name="arrow" :size="15" />
        </span>
      </a>
    </div>
  </div>
</template>
