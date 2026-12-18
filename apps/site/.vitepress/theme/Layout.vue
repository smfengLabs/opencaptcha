<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import FrameworkSwitcher from '../../components/FrameworkSwitcher.vue'

const { page } = useData()
const showSwitcher = computed(() => /^(en\/)?guide\//.test(page.value.relativePath))
</script>

<template>
  <DefaultTheme.Layout>
    <template #sidebar-nav-before>
      <FrameworkSwitcher v-if="showSwitcher" />
    </template>
  </DefaultTheme.Layout>
</template>
