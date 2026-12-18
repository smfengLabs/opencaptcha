import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type DefaultTheme, type HeadConfig } from 'vitepress'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { links } from '../links'

const siteUrl = (process.env.SITE_URL || 'https://oc.fastllm.cc').replace(/\/$/, '')
const defaultDescription =
  'OpenCaptcha 是面向 React 的开源自托管行为验证码，同时支持 Vue 3 与原生 HTML：智能无感、七种验证方式、主题与多语言可定制。'

const redirects: Record<string, string> = {
  'guide/index.md': '/guide/react',
  'guide/api.md': '/guide/vue/api',
  'guide/theming.md': '/guide/vue/theming',
  'guide/i18n.md': '/guide/vue/i18n',
  'guide/elements.md': '/guide/html',
  'en/guide/index.md': '/en/guide/react',
  'en/guide/api.md': '/en/guide/vue/api',
  'en/guide/theming.md': '/en/guide/vue/theming',
  'en/guide/i18n.md': '/en/guide/vue/i18n',
  'en/guide/elements.md': '/en/guide/html',
}

const giteeIcon = {
  svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#C71D23" d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296Z"/></svg>',
}

const zhDocs: DefaultTheme.NavItemWithLink[] = [
  { text: '文档首页', link: '/docs/' },
  { text: 'React 快速开始', link: '/guide/react' },
  { text: 'Vue 3 快速开始', link: '/guide/vue' },
  { text: '原生 HTML', link: '/guide/html' },
  { text: '七种题型', link: '/guide/challenges' },
  { text: '后端协议', link: '/guide/backend' },
  { text: '安全模型', link: '/guide/security' },
  { text: '部署', link: '/guide/deploy' },
  { text: '支持的框架', link: '/adapters/' },
  { text: '自定义与扩展', link: '/extend/' },
]

const enDocs: DefaultTheme.NavItemWithLink[] = [
  { text: 'Docs home', link: '/en/docs/' },
  { text: 'React quick start', link: '/en/guide/react' },
  { text: 'Vue 3 quick start', link: '/en/guide/vue' },
  { text: 'Plain HTML', link: '/en/guide/html' },
  { text: 'Challenges', link: '/en/guide/challenges' },
  { text: 'Backend protocol', link: '/en/guide/backend' },
  { text: 'Security', link: '/en/guide/security' },
  { text: 'Deploy', link: '/en/guide/deploy' },
  { text: 'Supported frameworks', link: '/en/adapters/' },
  { text: 'Customize', link: '/en/extend/' },
]

const zhNav: DefaultTheme.NavItem[] = [
  { text: '文档', items: zhDocs },
  { text: '图库', link: '/gallery/' },
  { text: '演示', link: '/demo/' },
]

const enNav: DefaultTheme.NavItem[] = [
  { text: 'Docs', items: enDocs },
  { text: 'Assets', link: '/en/gallery/' },
  { text: 'Demo', link: '/en/demo/' },
]

const zhSharedGuide: DefaultTheme.SidebarItem[] = [
  {
    text: '通用',
    items: [
      { text: '七种题型', link: '/guide/challenges' },
      { text: '后端协议', link: '/guide/backend' },
      { text: '安全模型', link: '/guide/security' },
      { text: '部署', link: '/guide/deploy' },
    ],
  },
  {
    text: '自定义',
    items: [{ text: '自定义与扩展', link: '/extend/' }],
  },
]

const enSharedGuide: DefaultTheme.SidebarItem[] = [
  {
    text: 'General',
    items: [
      { text: 'Challenges', link: '/en/guide/challenges' },
      { text: 'Backend protocol', link: '/en/guide/backend' },
      { text: 'Security model', link: '/en/guide/security' },
      { text: 'Deploy', link: '/en/guide/deploy' },
    ],
  },
  {
    text: 'Customize',
    items: [{ text: 'Customize and extend', link: '/en/extend/' }],
  },
]

const zhSidebar: DefaultTheme.Sidebar = {
  '/guide/react/': [
    {
      text: 'React',
      items: [{ text: '快速开始', link: '/guide/react' }],
    },
    ...zhSharedGuide,
  ],
  '/guide/vue/': [
    {
      text: 'Vue 3',
      items: [
        { text: '快速开始', link: '/guide/vue' },
        { text: '属性与事件', link: '/guide/vue/api' },
        { text: '主题', link: '/guide/vue/theming' },
        { text: '多语言', link: '/guide/vue/i18n' },
      ],
    },
    ...zhSharedGuide,
  ],
  '/guide/html/': [
    {
      text: '原生 HTML',
      items: [{ text: '快速开始', link: '/guide/html' }],
    },
    ...zhSharedGuide,
  ],
  '/guide/': zhSharedGuide,
  '/extend/': [
    {
      text: '自定义',
      items: [
        { text: '自定义与扩展', link: '/extend/' },
        { text: 'React 快速开始', link: '/guide/react' },
      ],
    },
  ],
}

const enSidebar: DefaultTheme.Sidebar = {
  '/en/guide/react/': [
    {
      text: 'React',
      items: [{ text: 'Quick start', link: '/en/guide/react' }],
    },
    ...enSharedGuide,
  ],
  '/en/guide/vue/': [
    {
      text: 'Vue 3',
      items: [
        { text: 'Quick start', link: '/en/guide/vue' },
        { text: 'Props and events', link: '/en/guide/vue/api' },
        { text: 'Theming', link: '/en/guide/vue/theming' },
        { text: 'i18n', link: '/en/guide/vue/i18n' },
      ],
    },
    ...enSharedGuide,
  ],
  '/en/guide/html/': [
    {
      text: 'Plain HTML',
      items: [{ text: 'Quick start', link: '/en/guide/html' }],
    },
    ...enSharedGuide,
  ],
  '/en/guide/': enSharedGuide,
  '/en/extend/': [
    {
      text: 'Customize',
      items: [
        { text: 'Customize and extend', link: '/en/extend/' },
        { text: 'React quick start', link: '/en/guide/react' },
      ],
    },
  ],
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'OpenCaptcha',
  description:
    '面向 React 的开源自托管行为验证码，同时支持 Vue 3 与原生 HTML：智能风控优先，支持滑动、文字/图标点选、语序、旋转、滑动还原与 PoW 无感验证。',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md'],
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'preconnect', href: 'https://fastly.jsdelivr.net', crossorigin: '' }],
    [
      'link',
      {
        // MiSans (Apache-2.0, subsetted by unicode-range) for the rounded display type.
        rel: 'stylesheet',
        href: 'https://fastly.jsdelivr.net/npm/misans-vf@1.0.0/lib/MiSans.min.css',
      },
    ],
    ['meta', { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#09090b', media: '(prefers-color-scheme: dark)' }],
    ['meta', { name: 'author', content: 'OpenCaptcha' }],
    ['meta', { property: 'og:site_name', content: 'OpenCaptcha' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'OpenCaptcha' }],
    [
      'meta',
      {
        property: 'og:description',
        content: defaultDescription,
      },
    ],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'OpenCaptcha',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web',
        description: defaultDescription,
        url: siteUrl,
        license: 'https://opensource.org/licenses/MIT',
        sameAs: [links.github, links.gitee, links.npm],
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      }),
    ],
  ],
  themeConfig: {
    logo: '/logo.svg',
    nav: zhNav,
    sidebar: zhSidebar,
    socialLinks: [
      { icon: 'github', link: links.github, ariaLabel: 'GitHub' },
      { icon: giteeIcon, link: links.gitee, ariaLabel: 'Gitee' },
      { icon: 'npm', link: links.npm, ariaLabel: 'npm' },
    ],
    search: { provider: 'local' },
    outline: { level: [2, 3] },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最后更新于' },
    footer: {
      message: 'Released under the MIT License.',
      copyright: '© 2026 OpenCaptcha',
    },
  },
  locales: {
    root: { label: '简体中文', lang: 'zh-CN' },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      themeConfig: {
        nav: enNav,
        sidebar: enSidebar,
        outline: { level: [2, 3] },
        docFooter: { prev: 'Previous', next: 'Next' },
        lastUpdated: { text: 'Last updated' },
        footer: {
          message: 'Released under the MIT License.',
          copyright: '© 2026 OpenCaptcha',
        },
      },
    },
  },
  sitemap: {
    hostname: siteUrl,
    transformItems(items) {
      const skip = [
        /(?:^|\/)guide\/$/,
        /(?:^|\/)guide\/(api|theming|i18n|elements)$/,
        /(?:^|\/)en\/guide\/$/,
        /(?:^|\/)en\/guide\/(api|theming|i18n|elements)$/,
        /(?:^|\/)plain-demo(?:\.html)?$/,
      ]
      return items.filter((item) => !skip.some((pattern) => pattern.test(item.url)))
    },
  },
  transformHead({ pageData }) {
    const toUrl = (path: string): string => {
      const clean = path.replace(/\.md$/, '').replace(/index$/, '')
      return clean ? `${siteUrl}/${clean}` : `${siteUrl}/`
    }
    const relative = pageData.relativePath
    const isEn = relative.startsWith('en/')
    const zhPath = isEn ? relative.slice(3) : relative
    const enPath = isEn ? relative : `en/${relative}`
    const url = toUrl(relative)
    const redirect = redirects[relative]
    const canonical = redirect ? `${siteUrl}${redirect}` : url
    const zhHref = redirect
      ? `${siteUrl}${redirect.replace(/^\/en(?=\/guide)/, '')}`
      : toUrl(zhPath)
    const enHref = redirect
      ? `${siteUrl}${redirect.startsWith('/en/') ? redirect : `/en${redirect}`}`
      : toUrl(enPath)
    const title = pageData.title || 'OpenCaptcha'
    const description = pageData.description || defaultDescription
    const image = `${siteUrl}${isEn ? '/og.png' : '/og-zh.png'}`
    const refresh: HeadConfig[] = redirect
      ? [['meta', { 'http-equiv': 'refresh', content: `0; url=${redirect}` }]]
      : []
    return [
      ...refresh,
      ['link', { rel: 'canonical', href: canonical }],
      ['link', { rel: 'alternate', hreflang: 'zh-CN', href: zhHref }],
      ['link', { rel: 'alternate', hreflang: 'en-US', href: enHref }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:locale', content: isEn ? 'en_US' : 'zh_CN' }],
      ['meta', { property: 'og:locale:alternate', content: isEn ? 'zh_CN' : 'en_US' }],
      ['meta', { property: 'og:image', content: image }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      [
        'meta',
        {
          property: 'og:image:alt',
          content: isEn
            ? 'OpenCaptcha - React-first self-hosted behavioral captcha with Vue and plain HTML support'
            : 'OpenCaptcha - 面向 React 的开源自托管验证码，同时支持 Vue 3 与原生 HTML',
        },
      ],
      ['meta', { name: 'twitter:image', content: image }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    ]
  },
  buildEnd(siteConfig) {
    const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    writeFileSync(resolve(siteConfig.outDir, 'robots.txt'), robots)
  },
  vite: {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@opencaptcha/vue': fileURLToPath(
          new URL('../../../packages/vue/src/index.ts', import.meta.url),
        ),
        '@opencaptcha/react': fileURLToPath(
          new URL('../../../packages/react/src/index.ts', import.meta.url),
        ),
        '@opencaptcha/core': fileURLToPath(
          new URL('../../../packages/core/src/index.ts', import.meta.url),
        ),
        '@opencaptcha/mock': fileURLToPath(
          new URL('../../../packages/mock/src/index.ts', import.meta.url),
        ),
        '@opencaptcha/elements': fileURLToPath(
          new URL('../../../packages/elements/src/index.ts', import.meta.url),
        ),
      },
    },
  },
})
