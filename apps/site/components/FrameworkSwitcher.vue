<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import SiteIcon from './SiteIcon.vue'

interface FrameworkOption {
  id: string
  label: string
  href: string
}

const { lang, page } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const frameworks = computed<FrameworkOption[]>(() => {
  const prefix = isEn.value ? '/en' : ''
  return [
    { id: 'react', label: 'React', href: `${prefix}/guide/react` },
    { id: 'vue', label: 'Vue 3', href: `${prefix}/guide/vue` },
    { id: 'html', label: 'HTML', href: `${prefix}/guide/html` },
  ]
})

const active = computed(() => {
  const path = page.value.relativePath.replace(/^en\//, '')
  if (path.startsWith('guide/react')) return 'react'
  if (path.startsWith('guide/vue')) return 'vue'
  if (path.startsWith('guide/html')) return 'html'
  return ''
})

const current = computed(() => frameworks.value.find((item) => item.id === active.value))
const label = computed(() => (isEn.value ? 'Framework' : '框架'))
const placeholder = computed(() => (isEn.value ? 'Choose framework' : '选择框架'))

function toggle(): void {
  open.value = !open.value
}

function onDocumentClick(event: MouseEvent): void {
  if (!root.value?.contains(event.target as Node)) open.value = false
}

watch(
  () => page.value.relativePath,
  () => {
    open.value = false
  },
)

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="root" class="oc-sidebar-framework">
    <span class="oc-sidebar-framework-label">{{ label }}</span>
    <button
      type="button"
      class="oc-sidebar-framework-trigger"
      :aria-expanded="open"
      aria-haspopup="menu"
      @click="toggle"
    >
      <SiteIcon name="layers" :size="15" />
      <span class="oc-sidebar-framework-current">{{ current?.label ?? placeholder }}</span>
      <span class="oc-sidebar-framework-caret" :class="{ 'is-open': open }">▾</span>
    </button>

    <div v-if="open" class="oc-sidebar-framework-menu" role="menu">
      <a
        v-for="item in frameworks"
        :key="item.id"
        class="oc-sidebar-framework-item"
        :class="{ 'is-active': active === item.id }"
        :href="withBase(item.href)"
        role="menuitem"
      >
        <span>{{ item.label }}</span>
        <SiteIcon v-if="active === item.id" name="check" :size="14" />
      </a>
    </div>
  </div>
</template>
