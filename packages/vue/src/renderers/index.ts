import type { Component } from 'vue'
import SlideRenderer from './SlideRenderer.vue'
import WordsRenderer from './WordsRenderer.vue'
import RotateRenderer from './RotateRenderer.vue'
import ConcatRenderer from './ConcatRenderer.vue'
import PowRenderer from './PowRenderer.vue'

/**
 * Renderer registry. A new challenge type only needs a descriptor in
 * `@opencaptcha/core` plus `registerCaptchaRenderer(type, component)` here.
 * Third-party types can register without editing this file.
 */
const renderers = new Map<string, Component>()

export function registerCaptchaRenderer(type: string, component: Component): void {
  renderers.set(type, component)
}

export function getCaptchaRenderer(type: string): Component | undefined {
  return renderers.get(type)
}

export function listCaptchaRenderers(): string[] {
  return [...renderers.keys()]
}

registerCaptchaRenderer('slide', SlideRenderer)
registerCaptchaRenderer('words', WordsRenderer)
registerCaptchaRenderer('icon', WordsRenderer)
registerCaptchaRenderer('sentence', WordsRenderer)
registerCaptchaRenderer('rotate', RotateRenderer)
registerCaptchaRenderer('concat', ConcatRenderer)
registerCaptchaRenderer('pow', PowRenderer)
