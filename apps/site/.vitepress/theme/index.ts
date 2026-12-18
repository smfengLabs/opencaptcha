import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'
import Layout from './Layout.vue'
import HomePage from '../../components/HomePage.vue'
import DemoPage from '../../components/DemoPage.vue'
import DocsIndex from '../../components/DocsIndex.vue'
import AdaptersPage from '../../components/AdaptersPage.vue'
import GalleryPage from '../../components/GalleryPage.vue'

const revealObservers = new WeakMap<HTMLElement, IntersectionObserver>()

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
    app.component('DemoPage', DemoPage)
    app.component('DocsIndex', DocsIndex)
    app.component('AdaptersPage', AdaptersPage)
    app.component('GalleryPage', GalleryPage)

    app.directive('reveal', {
      mounted(el: HTMLElement, binding) {
        if (typeof window === 'undefined') return

        const delay = typeof binding.value === 'number' ? binding.value : 0
        el.style.setProperty('--oc-delay', `${delay}ms`)

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          el.classList.add('oc-reveal', 'is-visible')
          return
        }

        el.classList.add('oc-reveal')
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) return
            el.classList.add('is-visible')
            observer.disconnect()
            revealObservers.delete(el)
          },
          { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
        )
        observer.observe(el)
        revealObservers.set(el, observer)
      },
      unmounted(el: HTMLElement) {
        revealObservers.get(el)?.disconnect()
        revealObservers.delete(el)
      },
    })
  },
} satisfies Theme
