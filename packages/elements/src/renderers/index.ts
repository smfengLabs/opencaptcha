import { createConcatRenderer } from './concat.js'
import { createPowRenderer } from './pow.js'
import { createRotateRenderer } from './rotate.js'
import { createSlideRenderer } from './slide.js'
import type { RendererFactory } from './types.js'
import { createWordsRenderer } from './words.js'

const registry = new Map<string, RendererFactory>()

export function registerElementRenderer(type: string, factory: RendererFactory): void {
  registry.set(type, factory)
}

export function getElementRenderer(type: string): RendererFactory | undefined {
  return registry.get(type)
}

export function listElementRenderers(): string[] {
  return [...registry.keys()]
}

registerElementRenderer('slide', createSlideRenderer)
registerElementRenderer('words', createWordsRenderer)
registerElementRenderer('icon', createWordsRenderer)
registerElementRenderer('sentence', createWordsRenderer)
registerElementRenderer('rotate', createRotateRenderer)
registerElementRenderer('concat', createConcatRenderer)
registerElementRenderer('pow', createPowRenderer)

export type { ChallengeRenderer, RendererContext, RendererFactory } from './types.js'
