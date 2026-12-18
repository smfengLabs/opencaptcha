<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { SiteLang } from './copy'

const props = withDefaults(defineProps<{ lang?: SiteLang }>(), { lang: 'zh' })

const host = ref<HTMLElement | null>(null)
let unmount: (() => void) | null = null

onMounted(async () => {
  const container = host.value
  if (!container) return
  const { mountReactDemo } = await import('./react-demo')
  unmount = mountReactDemo(container, props.lang)
})

onBeforeUnmount(() => {
  unmount?.()
  unmount = null
})
</script>

<template>
  <div ref="host" class="oc-react-demo" />
</template>

<style scoped>
.oc-react-demo {
  margin: 24px 0 32px;
}
</style>
