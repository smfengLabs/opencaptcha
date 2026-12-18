<script setup lang="ts">
import { computed } from 'vue'
import SiteIcon from './SiteIcon.vue'
import FrameworkSwitcher from './FrameworkSwitcher.vue'
import { docsCopy, type SiteLang } from './copy'

const props = defineProps<{ lang: SiteLang }>()

const copy = computed(() => docsCopy[props.lang])
const base = computed(() => (props.lang === 'en' ? '/en' : ''))

function onSpotlight(event: PointerEvent): void {
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  el.style.setProperty('--my', `${event.clientY - rect.top}px`)
}
</script>

<template>
  <div class="oc-docs-page">
    <FrameworkSwitcher />
    <div v-reveal class="oc-section-head">
      <h1>{{ copy.title }}</h1>
      <p>{{ copy.subtitle }}</p>
    </div>

    <section v-for="section in copy.sections" :key="section.title" class="oc-docs-section">
      <h2>{{ section.title }}</h2>
      <div class="oc-docs-grid">
        <a
          v-for="(item, index) in section.items"
          :key="item.title"
          v-reveal="index * 50"
          class="oc-docs-card oc-spotlight"
          :href="`${base}${item.path}`"
          @pointermove="onSpotlight"
        >
          <span class="oc-docs-tag">{{ item.tag }}</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.desc }}</p>
          <span class="oc-docs-link">
            <SiteIcon name="arrow" :size="15" />
          </span>
        </a>
      </div>
    </section>

    <section class="oc-docs-section">
      <h2>{{ copy.communityTitle }}</h2>
      <div class="oc-community-grid">
        <a
          v-for="item in copy.community"
          :key="item.name"
          class="oc-community-card oc-spotlight"
          :href="item.href"
          target="_blank"
          rel="noreferrer"
          @pointermove="onSpotlight"
        >
          <span class="oc-community-icon">
            <SiteIcon :name="item.icon" :size="20" />
          </span>
          <span class="oc-community-text">
            <strong>{{ item.name }}</strong>
            <span>{{ item.desc }}</span>
          </span>
          <SiteIcon name="arrow" :size="16" class="oc-community-arrow" />
        </a>
      </div>
    </section>
  </div>
</template>
