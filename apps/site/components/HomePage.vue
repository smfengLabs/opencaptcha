<script setup lang="ts">
import { computed, ref } from 'vue'
import CaptchaDemo from './CaptchaDemo.vue'
import SiteIcon from './SiteIcon.vue'
import { homeCopy, type SiteLang } from './copy'
import { formatStarCount, useGiteeStars, useGitHubStars } from './useGitHubStars'
import { links } from '../links'

interface FeatureItem {
  icon: string
  title: string
  desc: string
  wide?: boolean
  chips?: string[]
  code?: string
}

const props = defineProps<{ lang: SiteLang }>()

const copy = computed(() => homeCopy[props.lang])
const features = computed<FeatureItem[]>(() => copy.value.features)
const marqueeItems = computed(() => [...copy.value.marquee, ...copy.value.marquee])
const base = computed(() => (props.lang === 'en' ? '/en' : ''))
const stars = useGitHubStars()
const starCount = computed(() =>
  stars.value && stars.value > 0 ? formatStarCount(stars.value) : '',
)
const giteeStars = useGiteeStars()
const giteeStarCount = computed(() =>
  giteeStars.value && giteeStars.value > 0 ? formatStarCount(giteeStars.value) : '',
)
const copied = ref(false)

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard.writeText(copy.value.quickstartCode)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="oc-home">
    <div class="oc-hero-band">
      <section class="oc-hero">
        <div class="oc-hero-copy">
          <span class="oc-badge">
            <span class="oc-pulse" />
            {{ copy.badge }}
          </span>

          <h1 class="oc-hero-title">
            <span class="oc-title-line">{{ copy.titleA }}</span>
            <span class="oc-title-line oc-gradient">{{ copy.titleB }}</span>
          </h1>

          <p class="oc-hero-sub">{{ copy.subtitle }}</p>

          <div class="oc-actions">
            <a class="oc-btn oc-btn-primary" :href="`${base}/guide/react`">
              {{ copy.primaryCta }}
              <SiteIcon name="arrow" :size="16" />
            </a>
            <a class="oc-btn oc-btn-ghost" :href="links.github" target="_blank" rel="noreferrer">
              <SiteIcon name="github" :size="16" />
              {{ copy.secondaryCta }}
              <span v-if="starCount" class="oc-btn-badge">
                <span class="oc-btn-star" aria-hidden="true">★</span>{{ starCount }}
              </span>
            </a>
            <a class="oc-btn oc-btn-ghost" :href="links.gitee" target="_blank" rel="noreferrer">
              <SiteIcon name="gitee" :size="16" />
              {{ copy.giteeCta }}
              <span v-if="giteeStarCount" class="oc-btn-badge">
                <span class="oc-btn-star" aria-hidden="true">★</span>{{ giteeStarCount }}
              </span>
            </a>
          </div>

          <div class="oc-meta-row">
            <span v-for="item in copy.meta" :key="item">
              <SiteIcon name="check" :size="14" />
              {{ item }}
            </span>
          </div>

          <div v-reveal class="oc-stats">
            <div v-for="item in copy.stats" :key="item.label" class="oc-stat">
              <strong>{{ item.value }}</strong>
              <span>{{ item.label }}</span>
            </div>
          </div>
          <p v-if="copy.statsNote" class="oc-stats-note">{{ copy.statsNote }}</p>
        </div>

        <div class="oc-hero-demo">
          <div class="oc-demo-frame">
            <div class="oc-demo-frame-head">
              <span class="oc-live"><i />{{ copy.demoLive }}</span>
              <span class="oc-demo-frame-note">{{ copy.demoHint }}</span>
            </div>
            <CaptchaDemo :lang="lang" compact />
            <div class="oc-trace" aria-hidden="true">
              <span class="oc-trace-dot" />
              <code>{{ copy.demoTrace }}</code>
              <span class="oc-trace-ok">200 OK</span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <div class="oc-home-body">
      <div class="oc-marquee" aria-hidden="true">
        <div class="oc-marquee-track">
          <span v-for="(item, index) in marqueeItems" :key="index">{{ item }}</span>
        </div>
      </div>

      <section class="oc-section">
        <div v-reveal class="oc-section-head">
          <h2>{{ copy.featuresTitle }}</h2>
          <p>{{ copy.featuresSubtitle }}</p>
        </div>
        <div class="oc-bento">
          <article
            v-for="(item, index) in features"
            :key="item.title"
            v-reveal="index * 60"
            class="oc-bento-card"
            :class="{ 'is-wide': item.wide }"
          >
            <div class="oc-bento-icon">
              <SiteIcon :name="item.icon" :size="22" />
            </div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
            <div v-if="item.chips?.length" class="oc-chips">
              <span v-for="chip in item.chips" :key="chip">{{ chip }}</span>
            </div>
            <pre v-if="item.code" class="oc-mini-code"><code>{{ item.code }}</code></pre>
          </article>
        </div>
      </section>

      <section class="oc-section">
        <div v-reveal class="oc-section-head">
          <h2>{{ copy.docsTitle }}</h2>
          <p>{{ copy.docsSubtitle }}</p>
        </div>
        <div class="oc-docs-grid">
          <a
            v-for="(item, index) in copy.docsCards"
            :key="item.title"
            v-reveal="index * 50"
            class="oc-docs-card"
            :href="`${base}${item.path}`"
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

      <section class="oc-section">
        <div v-reveal class="oc-section-head">
          <h2>{{ copy.communityTitle }}</h2>
          <p>{{ copy.communitySubtitle }}</p>
        </div>
        <div v-reveal class="oc-star-callout">
          <div class="oc-star-callout-text">
            <strong>{{ copy.starTitle }}</strong>
            <p>{{ copy.starDesc }}</p>
          </div>
          <a class="oc-btn oc-btn-primary" :href="links.github" target="_blank" rel="noreferrer">
            <SiteIcon name="github" :size="16" />
            {{ copy.starCta }}
            <span v-if="starCount" class="oc-btn-badge is-on-primary">{{ starCount }}</span>
          </a>
        </div>

        <div class="oc-community-grid">
          <a
            v-for="(item, index) in copy.community"
            :key="item.name"
            v-reveal="index * 60"
            class="oc-community-card"
            :href="item.href"
            target="_blank"
            rel="noreferrer"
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

      <section class="oc-section">
        <div class="oc-quickstart">
          <div v-reveal class="oc-quickstart-copy">
            <h2>{{ copy.quickstartTitle }}</h2>
            <p>{{ copy.quickstartDesc }}</p>
            <a class="oc-btn oc-btn-primary" :href="`${base}/guide/react`">
              {{ copy.quickstartCta }}
              <SiteIcon name="arrow" :size="16" />
            </a>
          </div>
          <div v-reveal="80" class="oc-code-card">
            <div class="oc-code-card-head">
              <span v-for="index in 3" :key="index" class="oc-code-dot" />
              <button type="button" class="oc-copy-btn" @click="copyCode">
                {{
                  copied ? (lang === 'zh' ? '已复制' : 'Copied') : lang === 'zh' ? '复制' : 'Copy'
                }}
              </button>
            </div>
            <pre><code>{{ copy.quickstartCode }}</code></pre>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
