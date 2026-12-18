<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { SiteLang } from '../components/copy'

interface BackgroundAsset {
  id: string
  name: { zh: string; en: string }
  file: string
  tags: string[]
  width: number
  height: number
  source?: string
  license?: string
}

interface IconAsset {
  id: string
  name: string
  label?: { zh: string; en: string }
  png: string
  svg: string
}

interface AssetManifest {
  backgrounds: BackgroundAsset[]
  icons: IconAsset[]
}

const props = defineProps<{ lang: SiteLang }>()

const manifest = ref<AssetManifest | null>(null)
const error = ref('')

onMounted(async () => {
  try {
    const response = await fetch(withBase('/gallery/manifest.json'))
    if (!response.ok) throw new Error(String(response.status))
    manifest.value = (await response.json()) as AssetManifest
  } catch {
    error.value = props.lang === 'zh' ? '图库加载失败。' : 'Failed to load the gallery.'
  }
})

const copy = computed(() =>
  props.lang === 'zh'
    ? {
        title: '图库',
        subtitle: '开箱即用的默认素材，独立安装，不增加前端核心包体积。',
        note: '素材库与验证码运行时分开安装：前端只负责交互，后端生成挑战时按 id 读取背景和图标。本站演示与图库使用同一套素材。',
        backgrounds: '背景图库',
        icons: '图标图库',
        install: '安装',
        usage: '后端使用',
        browser: '浏览器',
        installCode: 'pnpm add @opencaptcha/assets',
        usageCode: `import { randomBackground, randomIcons } from '@opencaptcha/assets'
import { backgroundPath, iconPath } from '@opencaptcha/assets/node'

const bg = randomBackground()
const icons = randomIcons(4)
const file = backgroundPath(bg.id)
const icon = iconPath(icons[0].id)`,
        browserCode: `import { backgroundUrl, iconUrl } from '@opencaptcha/assets'

const bg = backgroundUrl('desert-road', '/gallery')
const icon = iconUrl('star', '/gallery')`,
        count: (backgrounds: number, icons: number) => `${backgrounds} 张背景 · ${icons} 个图标`,
        credit: '背景来自 Unsplash（Unsplash License），图标来自 Lucide（ISC）。',
      }
    : {
        title: 'Assets',
        subtitle:
          'Default artwork for OpenCaptcha, installed separately so the runtime stays small.',
        note: 'The asset pack is independent from the captcha runtime. The backend reads backgrounds and icons by id when it builds a challenge. The demo on this site uses the same pack.',
        backgrounds: 'Backgrounds',
        icons: 'Icons',
        install: 'Install',
        usage: 'Use in a backend',
        browser: 'Use in a browser',
        installCode: 'pnpm add @opencaptcha/assets',
        usageCode: `import { randomBackground, randomIcons } from '@opencaptcha/assets'
import { backgroundPath, iconPath } from '@opencaptcha/assets/node'

const bg = randomBackground()
const icons = randomIcons(4)
const file = backgroundPath(bg.id)
const icon = iconPath(icons[0].id)`,
        browserCode: `import { backgroundUrl, iconUrl } from '@opencaptcha/assets'

const bg = backgroundUrl('desert-road', '/gallery')
const icon = iconUrl('star', '/gallery')`,
        count: (backgrounds: number, icons: number) =>
          `${backgrounds} backgrounds · ${icons} icons`,
        credit: 'Backgrounds from Unsplash (Unsplash License), icons from Lucide (ISC).',
      },
)
</script>

<template>
  <div class="oc-docs-page oc-gallery-page">
    <div class="oc-section-head">
      <h1>{{ copy.title }}</h1>
      <p>{{ copy.subtitle }}</p>
    </div>

    <p v-if="manifest" class="oc-gallery-count">
      {{ copy.count(manifest.backgrounds.length, manifest.icons.length) }}
    </p>
    <p v-if="manifest" class="oc-gallery-credit">{{ copy.credit }}</p>
    <p v-if="error" class="oc-gallery-count is-error">{{ error }}</p>

    <template v-if="manifest">
      <section class="oc-gallery-section">
        <h2>{{ copy.backgrounds }}</h2>
        <div class="oc-gallery-backgrounds">
          <figure v-for="item in manifest.backgrounds" :key="item.id" class="oc-gallery-background">
            <img
              :src="withBase(`/gallery/backgrounds/${item.file}`)"
              :alt="item.name[lang]"
              :width="item.width"
              :height="item.height"
              loading="lazy"
            />
            <figcaption>
              <strong>{{ item.name[lang] }}</strong>
              <span
                >{{ item.id }} · {{ item.tags.join(' / ')
                }}<template v-if="item.source"> · {{ item.source }}</template></span
              >
            </figcaption>
          </figure>
        </div>
      </section>

      <section class="oc-gallery-section">
        <h2>{{ copy.icons }}</h2>
        <div class="oc-gallery-icons">
          <div v-for="item in manifest.icons" :key="item.id" class="oc-gallery-icon">
            <span
              class="oc-gallery-icon-mark"
              role="img"
              :aria-label="item.label?.[lang] ?? item.name"
              :style="{ '--oc-icon-url': `url(${withBase(`/gallery/icons/${item.svg}`)})` }"
            />
            <span class="oc-gallery-icon-name" :title="item.name">{{
              item.label?.[lang] ?? item.name
            }}</span>
          </div>
        </div>
      </section>

      <section class="oc-gallery-section oc-gallery-usage">
        <p class="oc-gallery-note">{{ copy.note }}</p>
        <div class="oc-gallery-code">
          <h3>{{ copy.install }}</h3>
          <pre><code>{{ copy.installCode }}</code></pre>
        </div>
        <div class="oc-gallery-code">
          <h3>{{ copy.usage }}</h3>
          <pre><code>{{ copy.usageCode }}</code></pre>
        </div>
        <div class="oc-gallery-code">
          <h3>{{ copy.browser }}</h3>
          <pre><code>{{ copy.browserCode }}</code></pre>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.oc-gallery-count {
  margin: 0 0 8px;
  color: var(--vp-c-text-3);
  font-size: 12px;
  letter-spacing: 0.02em;
}

.oc-gallery-count.is-error {
  color: var(--vp-c-danger-1);
}

.oc-gallery-credit {
  margin: 0 0 8px;
  color: var(--vp-c-text-3);
  font-size: 11px;
}

.oc-gallery-section {
  margin-top: 42px;
}

.oc-gallery-section h2 {
  margin: 0 0 16px;
  border: 0;
  padding: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.oc-gallery-backgrounds {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.oc-gallery-background {
  overflow: hidden;
  margin: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.oc-gallery-background img {
  display: block;
  width: 100%;
  aspect-ratio: 620 / 517;
  object-fit: cover;
}

.oc-gallery-background figcaption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
}

.oc-gallery-background strong {
  font-size: 13px;
  font-weight: 600;
}

.oc-gallery-background span {
  overflow: hidden;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.oc-gallery-icons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 12px;
}

.oc-gallery-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 8px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  transition:
    border-color 150ms cubic-bezier(0.2, 0, 0, 1),
    background-color 150ms cubic-bezier(0.2, 0, 0, 1);
}

.oc-gallery-icon:hover {
  border-color: #d4d4d8;
  background: var(--vp-c-bg-alt);
}

.oc-gallery-icon-mark {
  width: 34px;
  height: 34px;
  background-color: var(--vp-c-text-1);
  -webkit-mask: var(--oc-icon-url) center / contain no-repeat;
  mask: var(--oc-icon-url) center / contain no-repeat;
}

.oc-gallery-icon-name {
  color: var(--vp-c-text-3);
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
}

.dark .oc-gallery-icon {
  background: var(--vp-c-bg-alt);
}

.dark .oc-gallery-icon:hover {
  border-color: #3f3f46;
  background: #18181b;
}

.dark .oc-gallery-icon-name {
  color: var(--vp-c-text-3);
}

.oc-gallery-usage {
  padding-top: 8px;
}

.oc-gallery-note {
  max-width: 760px;
  margin: 0 0 18px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.75;
}

.oc-gallery-code {
  margin-top: 14px;
}

.oc-gallery-code h3 {
  margin: 0 0 8px;
  border: 0;
  padding: 0;
  font-size: 13px;
  font-weight: 600;
}

.oc-gallery-code pre {
  overflow: auto;
  margin: 0;
  padding: 16px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-code-block-bg);
  color: var(--vp-code-block-color);
  font-size: 12px;
  line-height: 1.7;
}

.dark .oc-gallery-code pre {
  border-color: #27272a;
}

@media (max-width: 960px) {
  .oc-gallery-backgrounds {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .oc-gallery-backgrounds {
    grid-template-columns: 1fr;
  }
}
</style>
