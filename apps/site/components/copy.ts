import { links } from '../links'

export type SiteLang = 'zh' | 'en'

export const demoTypes = ['slide', 'words', 'icon', 'sentence', 'rotate', 'concat', 'pow'] as const

export type DemoType = (typeof demoTypes)[number]

export const demoTypeLabels: Record<DemoType, { zh: string; en: string }> = {
  slide: { zh: '滑动拼图', en: 'Slide' },
  words: { zh: '文字点选', en: 'Words' },
  icon: { zh: '图标点选', en: 'Icons' },
  sentence: { zh: '语序点选', en: 'Sentence' },
  rotate: { zh: '旋转校准', en: 'Rotate' },
  concat: { zh: '滑动还原', en: 'Align' },
  pow: { zh: '无感验证', en: 'Auto' },
}

export const demoTypeDescriptions: Record<DemoType, { zh: string; en: string }> = {
  slide: {
    zh: '拖动拼图块到缺口，服务端校验坐标与拖动轨迹。',
    en: 'Drag the piece into the gap; coordinates and drag track are verified server-side.',
  },
  words: {
    zh: '按顺序点击目标文字，适合快速交互。',
    en: 'Click the requested characters in order.',
  },
  icon: {
    zh: '按顺序点击目标图标，复用文字点选的答案结构。',
    en: 'Click the requested icons in order, sharing the point answer shape.',
  },
  sentence: {
    zh: '按语序点击组成短语的字。',
    en: 'Click the characters that spell the requested phrase.',
  },
  rotate: {
    zh: '拖动旋转图片至正位，角度已烘焙进图片。',
    en: 'Rotate the image upright; the angle is baked into the image.',
  },
  concat: {
    zh: '左右拖动对齐图片接缝，按自然像素判分。',
    en: 'Drag the seam back into alignment; judged in natural pixels.',
  },
  pow: {
    zh: '无需操作，自动完成一轮轻量校验。',
    en: 'No interaction: a lightweight check runs automatically.',
  },
}

export const homeCopy = {
  zh: {
    badge: 'React 优先 · 开源自托管 · Vue 3 / HTML',
    titleA: '验证码，',
    titleB: '现在可以更简单',
    subtitle:
      '为 React 项目提供开箱即用的验证码：正常访问自动通过，可疑访问才出题；Vue 3 与原生 HTML 也可直接接入。七种验证方式、主题与多语言可定制，开源、自托管，不绑定第三方服务。',
    primaryCta: 'React 快速开始',
    secondaryCta: 'GitHub',
    giteeCta: 'Gitee',
    meta: ['MIT License', 'React 优先', '7 种题型', '自托管'],
    demoTitle: '在线试一下',
    demoHint: '切换题型、主题和语言，看看真实交互。',
    demoLive: '在线演示',
    demoTrace: '安全验证 · 已完成',
    marquee: [
      '智能无感',
      '滑动拼图',
      '文字点选',
      '图标点选',
      '语序点选',
      '旋转校准',
      '滑动还原',
      '自动校验',
      '主题可定制',
      '中英繁',
      'MIT 开源',
    ],
    stats: [
      { value: '18.7 kB', label: 'gzip 体积（React）' },
      { value: '7', label: '验证方式' },
      { value: '3', label: '内置语言' },
      { value: 'MIT', label: '开源许可' },
    ],
    statsNote: 'React 适配层 gzip，不含 React 本身；Vue 3 版 15.7 kB，原生 HTML 版 17.5 kB。',
    featuresTitle: '接入简单，该有的都有',
    featuresSubtitle: '一个组件覆盖常见验证场景，样式、语言和文案都能按你的产品调整。',
    features: [
      {
        icon: 'puzzle',
        title: '七种验证方式',
        desc: '滑动、文字/图标点选、语序、旋转、滑动还原，以及无需操作的自动校验。',
        wide: true,
        chips: ['滑动拼图', '文字点选', '图标点选', '语序点选', '旋转校准', '滑动还原', '自动校验'],
      },
      {
        icon: 'shield',
        title: '正常用户少打扰',
        desc: '先做智能判断：环境正常的访问直接通过，可疑访问才展示验证。',
      },
      {
        icon: 'zap',
        title: '自动校验兜底',
        desc: '无需用户操作，自动完成一轮轻量校验，作为风险判断的补充。',
      },
      {
        icon: 'code',
        title: '一行接入',
        desc: 'React 组件开箱即用；Vue 3 与原生标签也能直接接入，后端接你自己的服务。',
        wide: true,
        code: '<OpenCaptchaTrigger onSuccess={onSuccess} />',
      },
      {
        icon: 'palette',
        title: '主题与语言',
        desc: '亮色/暗色、主题色和中英繁文案都可调整。',
        chips: ['zh-CN', 'zh-TW', 'en-US'],
      },
      {
        icon: 'layers',
        title: '按需扩展',
        desc: '题型、语言和接入方式都留有扩展空间，不会被锁死。',
      },
    ],
    docsTitle: '文档按任务整理',
    docsSubtitle: '从第一次接入到样式、语言和后端联调，每一页都能独立阅读。',
    docsCards: [
      {
        tag: 'React',
        title: 'React 快速开始',
        desc: '安装组件，接上你的后端。',
        path: '/guide/react',
      },
      {
        tag: 'Vue',
        title: 'Vue 3 快速开始',
        desc: '组件、样式与事件。',
        path: '/guide/vue',
      },
      {
        tag: '原生',
        title: '普通 HTML',
        desc: '不安装构建工具，直接用标签。',
        path: '/guide/html',
      },
      {
        tag: '参考',
        title: '七种题型',
        desc: '交互方式、答案结构与校验建议。',
        path: '/guide/challenges',
      },
      { tag: '后端', title: '接入后端', desc: '验证流程与接口说明。', path: '/guide/backend' },
      { tag: '扩展', title: '扩展指南', desc: '新增题型、语言与适配。', path: '/extend/' },
    ],
    starTitle: '如果 OpenCaptcha 帮你省了时间',
    starDesc: '给我们点个 Star，就是最直接的支持。',
    starCta: '去 GitHub 点 Star',
    communityTitle: '开源、可自托管、社区共建',
    communitySubtitle: '代码、Issue 与发布包都在公开仓库里。',
    community: [
      { name: 'GitHub', desc: '主仓库、Issue 与 Discussions', href: links.github, icon: 'github' },
      { name: 'Gitee', desc: '国内镜像与同步发布', href: links.gitee, icon: 'gitee' },
      { name: 'npm', desc: '安装包与版本记录', href: links.npm, icon: 'npm' },
    ],
    quickstartTitle: '五分钟接入 React',
    quickstartDesc: '安装组件，放进表单，接上你的后端即可。Vue 3 与原生 HTML 也有同样的能力。',
    quickstartCode: `pnpm add @opencaptcha/react

# App.tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'

<OpenCaptchaTrigger onSuccess={onSuccess} />`,
    quickstartCta: '阅读 React 接入指南',
  },
  en: {
    badge: 'React-first · open source · Vue 3 / HTML',
    titleA: 'Captcha,',
    titleB: 'but simpler',
    subtitle:
      'A drop-in captcha for React: normal visitors pass automatically, suspicious ones get a challenge. Vue 3 and plain HTML are supported too. Seven verification styles, theming and localization included. Open source, self-hosted, no lock-in.',
    primaryCta: 'Start with React',
    secondaryCta: 'GitHub',
    giteeCta: 'Gitee',
    meta: ['MIT License', 'React-first', '7 challenge types', 'Self-hosted'],
    demoTitle: 'Try it live',
    demoHint: 'Switch types, theme and language to see the real interaction.',
    demoLive: 'Live demo',
    demoTrace: 'Security check · complete',
    marquee: [
      'Smart pass',
      'Slide',
      'Word click',
      'Icon click',
      'Sentence order',
      'Rotate',
      'Align',
      'Auto check',
      'Themeable',
      'i18n',
      'MIT',
    ],
    stats: [
      { value: '18.7 kB', label: 'gzip (React)' },
      { value: '7', label: 'verification styles' },
      { value: '3', label: 'built-in locales' },
      { value: 'MIT', label: 'license' },
    ],
    statsNote:
      'React adapter gzip, excluding React itself. Vue 3 is 15.7 kB; plain HTML is 17.5 kB.',
    featuresTitle: 'Simple to add, complete where it matters',
    featuresSubtitle:
      'One component covers the common verification cases, with styling, language and copy you can adapt.',
    features: [
      {
        icon: 'puzzle',
        title: 'Seven verification styles',
        desc: 'Slide, word/icon click, sentence order, rotate, align, plus an automatic check with no interaction.',
        wide: true,
        chips: [
          'Slide',
          'Word click',
          'Icon click',
          'Sentence order',
          'Rotate',
          'Align',
          'Auto check',
        ],
      },
      {
        icon: 'shield',
        title: 'Less friction for real users',
        desc: 'Assess the environment first: normal visits pass, suspicious ones see a challenge.',
      },
      {
        icon: 'zap',
        title: 'Automatic fallback',
        desc: 'A lightweight check runs without user interaction, adding one more risk signal.',
      },
      {
        icon: 'code',
        title: 'One-line integration',
        desc: 'A React component out of the box; Vue 3 and plain HTML tags work too. Point it at your own backend.',
        wide: true,
        code: '<OpenCaptchaTrigger onSuccess={onSuccess} />',
      },
      {
        icon: 'palette',
        title: 'Theme & language',
        desc: 'Light and dark mode, brand colors, and built-in Chinese/English copy.',
        chips: ['zh-CN', 'zh-TW', 'en-US'],
      },
      {
        icon: 'layers',
        title: 'Extensible when needed',
        desc: 'Challenge types, locales and integration styles have room to grow.',
      },
    ],
    docsTitle: 'Docs organized by task',
    docsSubtitle:
      'From the first install to styling, localization and backend integration, each page stands alone.',
    docsCards: [
      {
        tag: 'React',
        title: 'React quick start',
        desc: 'Install the component and connect your backend.',
        path: '/guide/react',
      },
      {
        tag: 'Vue',
        title: 'Vue 3 quick start',
        desc: 'Components, styles and events.',
        path: '/guide/vue',
      },
      {
        tag: 'HTML',
        title: 'Plain HTML',
        desc: 'Use the tags without a build tool.',
        path: '/guide/html',
      },
      {
        tag: 'Reference',
        title: 'Challenge types',
        desc: 'Interaction, answer shapes and validation notes.',
        path: '/guide/challenges',
      },
      {
        tag: 'Backend',
        title: 'Connect a backend',
        desc: 'Verification flow and endpoints.',
        path: '/guide/backend',
      },
      {
        tag: 'Extend',
        title: 'Extension guide',
        desc: 'Add challenge types, locales and adapters.',
        path: '/extend/',
      },
    ],
    starTitle: 'If OpenCaptcha saved you time',
    starDesc: 'A star is the simplest way to support the project.',
    starCta: 'Star on GitHub',
    communityTitle: 'Open source, self-hosted, community built',
    communitySubtitle: 'Code, issues and packages live in public repositories.',
    community: [
      {
        name: 'GitHub',
        desc: 'Main repository, issues and discussions',
        href: links.github,
        icon: 'github',
      },
      {
        name: 'Gitee',
        desc: 'China mirror and synchronized releases',
        href: links.gitee,
        icon: 'gitee',
      },
      { name: 'npm', desc: 'Packages and release notes', href: links.npm, icon: 'npm' },
    ],
    quickstartTitle: 'Ship React in five minutes',
    quickstartDesc:
      'Install the component, drop it into your form, and connect your backend. Vue 3 and plain HTML work the same way.',
    quickstartCode: `pnpm add @opencaptcha/react

# App.tsx
import { OpenCaptchaTrigger } from '@opencaptcha/react'

<OpenCaptchaTrigger onSuccess={onSuccess} />`,
    quickstartCta: 'Read the React guide',
  },
}

export const demoCopy = {
  zh: {
    title: '在线演示',
    subtitle: '七种验证方式都可以直接试。切换题型、主题或语言，看看真实交互。',
    note: '演示数据在浏览器本地生成，仅用于体验；上线时请接入你的后端。',
  },
  en: {
    title: 'Live demo',
    subtitle:
      'Try all seven verification styles. Switch type, theme or language to see the real interaction.',
    note: 'Demo data is generated in the browser for evaluation only. Connect your backend before going live.',
  },
}

export const adaptersCopy = {
  zh: {
    title: '支持的框架',
    subtitle: 'React 为首选，同时可以在 Vue 3 或原生 HTML 中使用。',
    note: '按项目选择一种接入方式即可，功能与样式保持一致。',
    statusAvailable: '可用',
    statusPlanned: '计划中',
    adapters: [
      {
        id: 'react',
        name: 'React',
        pkg: '@opencaptcha/react',
        status: 'available',
        desc: '组件、类型化事件与 ref 方法，适合 React 18/19 项目。',
        href: '/guide/react',
      },
      {
        id: 'vue',
        name: 'Vue 3',
        pkg: '@opencaptcha/vue',
        status: 'available',
        desc: '组件、样式与完整事件，适合 Vue 3 项目。',
        href: '/guide/vue',
      },
      {
        id: 'javascript',
        name: '原生 HTML / JavaScript',
        pkg: '@opencaptcha/elements',
        status: 'available',
        desc: '两个 script 标签即可使用，不需要构建工具。',
        href: '/guide/html',
      },
    ],
  },
  en: {
    title: 'Supported frameworks',
    subtitle: 'React-first, with Vue 3 and plain HTML fully supported.',
    note: 'Pick the integration that matches your project. Features and styling stay the same.',
    statusAvailable: 'Available',
    statusPlanned: 'Planned',
    adapters: [
      {
        id: 'react',
        name: 'React',
        pkg: '@opencaptcha/react',
        status: 'available',
        desc: 'Components, typed events and refs for React 18/19 projects.',
        href: '/guide/react',
      },
      {
        id: 'vue',
        name: 'Vue 3',
        pkg: '@opencaptcha/vue',
        status: 'available',
        desc: 'Components, styles and full event support for Vue 3 projects.',
        href: '/guide/vue',
      },
      {
        id: 'javascript',
        name: 'Plain HTML / JavaScript',
        pkg: '@opencaptcha/elements',
        status: 'available',
        desc: 'Two script tags and you are done. No build tool required.',
        href: '/guide/html',
      },
    ],
  },
}

export const docsCopy = {
  zh: {
    title: '文档',
    subtitle:
      '按「开始 → 定制 → 集成 → 扩展」组织。以 React 为主，同时提供 Vue 3 与原生 HTML 文档。',
    sections: [
      {
        title: '开始',
        items: [
          {
            title: 'React 快速开始',
            desc: '安装组件，接上你的后端。',
            path: '/guide/react',
            tag: 'React',
          },
          {
            title: 'Vue 3 快速开始',
            desc: '安装、接入与最小示例。',
            path: '/guide/vue',
            tag: 'Vue',
          },
          {
            title: '普通 HTML',
            desc: '不安装构建工具，直接用标签。',
            path: '/guide/html',
            tag: 'HTML',
          },
          {
            title: 'Vue 3 属性与事件',
            desc: 'Vue 3 常用属性、事件与方法。',
            path: '/guide/vue/api',
            tag: 'Vue',
          },
          {
            title: '七种题型',
            desc: '交互方式、答案结构与校验建议。',
            path: '/guide/challenges',
            tag: 'Reference',
          },
        ],
      },
      {
        title: '定制',
        items: [
          {
            title: 'Vue 3 主题与暗色',
            desc: 'Vue 3 CSS 变量、暗色模式与样式隔离。',
            path: '/guide/vue/theming',
            tag: 'Vue',
          },
          {
            title: 'Vue 3 多语言',
            desc: '内置语言、运行时注册与实例级配置。',
            path: '/guide/vue/i18n',
            tag: 'Vue',
          },
        ],
      },
      {
        title: '集成',
        items: [
          {
            title: '后端协议',
            desc: 'assess / challenge / answer / verify 的完整字段。',
            path: '/guide/backend',
            tag: 'Protocol',
          },
          {
            title: '安全模型',
            desc: 'TTL、一次性票据、原子消费、限流与轨迹。',
            path: '/guide/security',
            tag: 'Security',
          },
          {
            title: '部署',
            desc: '静态站点、自托管后端与边缘部署。',
            path: '/guide/deploy',
            tag: 'Deploy',
          },
        ],
      },
      {
        title: '扩展',
        items: [
          {
            title: '扩展指南',
            desc: '新增题型、语言与框架适配。',
            path: '/extend/',
            tag: 'Extend',
          },
        ],
      },
    ],
    communityTitle: '社区',
    community: [
      { name: 'GitHub', desc: '主仓库与 Issue', href: links.github, icon: 'github' },
      { name: 'Gitee', desc: '国内镜像', href: links.gitee, icon: 'gitee' },
      { name: 'npm', desc: '安装包', href: links.npm, icon: 'box' },
    ],
  },
  en: {
    title: 'Documentation',
    subtitle:
      'Organized as Start → Customize → Integrate → Extend. React is the primary path, with Vue 3 and plain HTML docs included.',
    sections: [
      {
        title: 'Start',
        items: [
          {
            title: 'React quick start',
            desc: 'Install the component and connect your backend.',
            path: '/guide/react',
            tag: 'React',
          },
          {
            title: 'Vue 3 quick start',
            desc: 'Install, integrate and run.',
            path: '/guide/vue',
            tag: 'Vue',
          },
          {
            title: 'Plain HTML',
            desc: 'Use the tags without a build tool.',
            path: '/guide/html',
            tag: 'HTML',
          },
          {
            title: 'Vue 3 props and events',
            desc: 'Vue 3 props, events and methods.',
            path: '/guide/vue/api',
            tag: 'Vue',
          },
          {
            title: 'Seven types',
            desc: 'Interaction, answer shape and validation notes.',
            path: '/guide/challenges',
            tag: 'Reference',
          },
        ],
      },
      {
        title: 'Customize',
        items: [
          {
            title: 'Vue 3 theming',
            desc: 'Vue 3 CSS variables, dark mode and isolation.',
            path: '/guide/vue/theming',
            tag: 'Vue',
          },
          {
            title: 'Vue 3 i18n',
            desc: 'Built-in locales and runtime registration.',
            path: '/guide/vue/i18n',
            tag: 'Vue',
          },
        ],
      },
      {
        title: 'Integrate',
        items: [
          {
            title: 'Backend protocol',
            desc: 'Full fields for assess / challenge / answer / verify.',
            path: '/guide/backend',
            tag: 'Protocol',
          },
          {
            title: 'Security model',
            desc: 'TTL, one-time tokens, atomic consumption, limits and tracks.',
            path: '/guide/security',
            tag: 'Security',
          },
          {
            title: 'Deploy',
            desc: 'Static sites, self-hosted backends and edge deployment.',
            path: '/guide/deploy',
            tag: 'Deploy',
          },
        ],
      },
      {
        title: 'Extend',
        items: [
          {
            title: 'Extension guide',
            desc: 'Add challenge types, locales and framework adapters.',
            path: '/extend/',
            tag: 'Extend',
          },
        ],
      },
    ],
    communityTitle: 'Community',
    community: [
      { name: 'GitHub', desc: 'Main repository and issues', href: links.github, icon: 'github' },
      { name: 'Gitee', desc: 'China mirror', href: links.gitee, icon: 'gitee' },
      { name: 'npm', desc: 'Published packages', href: links.npm, icon: 'box' },
    ],
  },
}
