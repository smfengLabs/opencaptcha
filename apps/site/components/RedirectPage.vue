<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(defineProps<{ to: string; lang?: 'zh' | 'en' }>(), { lang: 'zh' })

const href = computed(() => withBase(props.to))
const text = computed(() => (props.lang === 'en' ? 'Redirecting…' : '正在跳转…'))

onMounted(() => {
  window.location.replace(href.value)
})
</script>

<template>
  <div class="oc-redirect-page">
    <p>{{ text }}</p>
    <a :href="href">{{ href }}</a>
  </div>
</template>
