import type { CaptchaChallenge, CaptchaType } from './types.js'

/** How a challenge is presented by a UI adapter. */
export type ChallengeBoard = 'image' | 'text' | 'none'

/** Declarative answer shape, used by adapters and tooling. */
export type ChallengeAnswerSchema =
  'point' | 'points' | 'angle' | 'offset' | 'solution' | (string & {})

export interface ChallengeDescriptor<T extends string = string> {
  type: T
  board: ChallengeBoard
  needsTrack: boolean
  interactive: boolean
  answerSchema: ChallengeAnswerSchema
  /** i18n key for the popup title. */
  titleKey: string
  /** i18n key for the bar hint / prompt. */
  promptKey?: string
  /** Relative weight for random selection; defaults to 1. */
  weight?: number
}

const registry = new Map<string, ChallengeDescriptor>()

/** Register a challenge type. Safe to call multiple times; the last wins. */
export function registerChallenge<T extends string>(descriptor: ChallengeDescriptor<T>): void {
  registry.set(descriptor.type, descriptor as ChallengeDescriptor)
}

export function registerChallenges(descriptors: readonly ChallengeDescriptor[]): void {
  for (const descriptor of descriptors) registerChallenge(descriptor)
}

export function unregisterChallenge(type: string): void {
  registry.delete(type)
}

export function getChallengeDescriptor(type: string): ChallengeDescriptor | undefined {
  return registry.get(type)
}

export function listChallengeDescriptors(): ChallengeDescriptor[] {
  return [...registry.values()]
}

/** Runtime list of registered types. May include non-built-in types. */
export function listChallengeTypes(): CaptchaType[] {
  return [...registry.keys()] as CaptchaType[]
}

export function isChallengeRegistered(type: string): boolean {
  return registry.has(type)
}

export function randomChallengeType(
  pool?: readonly CaptchaType[],
  exclude?: CaptchaType | readonly CaptchaType[],
): CaptchaType {
  const all = pool && pool.length > 0 ? [...pool] : listChallengeTypes()
  if (all.length === 0) throw new Error('No captcha challenge types are registered')
  const excluded = new Set<CaptchaType>(
    exclude === undefined ? [] : Array.isArray(exclude) ? exclude : [exclude],
  )
  const candidates = all.filter((type) => !excluded.has(type))
  const types = candidates.length > 0 ? candidates : all
  return types[Math.floor(Math.random() * types.length)]!
}

export function isImageChallengeType(type: CaptchaType): boolean {
  return getChallengeDescriptor(type)?.board === 'image'
}

export function isInteractiveChallengeType(type: CaptchaType): boolean {
  return getChallengeDescriptor(type)?.interactive ?? false
}

/**
 * Lightweight structural guard for the shared fields every challenge carries.
 * Renderers can then narrow on `challenge.type` safely.
 */
export function isCaptchaChallenge(value: unknown): value is CaptchaChallenge {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    typeof record.type === 'string' &&
    typeof record.challengeId === 'string' &&
    typeof record.expiresIn === 'number'
  )
}

registerChallenges([
  {
    type: 'slide',
    board: 'image',
    needsTrack: true,
    interactive: true,
    answerSchema: 'point',
    titleKey: 'captcha.slideTitle',
    promptKey: 'captcha.explain',
  },
  {
    type: 'words',
    board: 'image',
    needsTrack: false,
    interactive: true,
    answerSchema: 'points',
    titleKey: 'captcha.wordsTitle',
    promptKey: 'captcha.wordsPrompt',
  },
  {
    type: 'icon',
    board: 'image',
    needsTrack: false,
    interactive: true,
    answerSchema: 'points',
    titleKey: 'captcha.iconTitle',
    promptKey: 'captcha.iconPrompt',
  },
  {
    type: 'sentence',
    board: 'image',
    needsTrack: false,
    interactive: true,
    answerSchema: 'points',
    titleKey: 'captcha.sentenceTitle',
    promptKey: 'captcha.sentencePrompt',
  },
  {
    type: 'rotate',
    board: 'image',
    needsTrack: false,
    interactive: true,
    answerSchema: 'angle',
    titleKey: 'captcha.rotateTitle',
    promptKey: 'captcha.rotateHint',
  },
  {
    type: 'concat',
    board: 'image',
    needsTrack: true,
    interactive: true,
    answerSchema: 'offset',
    titleKey: 'captcha.concatTitle',
    promptKey: 'captcha.concatHint',
  },
  {
    type: 'pow',
    board: 'none',
    needsTrack: false,
    interactive: false,
    answerSchema: 'solution',
    titleKey: 'captcha.powTitle',
    promptKey: 'captcha.powChecking',
  },
])

/** Built-in snapshot kept for backwards compatibility. */
export const CAPTCHA_CHALLENGE_TYPES: readonly CaptchaType[] = listChallengeTypes()

/** Dynamic list including types registered after import. */
export function listImageChallengeTypes(): CaptchaType[] {
  return listChallengeDescriptors()
    .filter((descriptor) => descriptor.board === 'image')
    .map((descriptor) => descriptor.type as CaptchaType)
}

/** Dynamic list including types registered after import. */
export function listInteractiveChallengeTypes(): CaptchaType[] {
  return listChallengeDescriptors()
    .filter((descriptor) => descriptor.interactive)
    .map((descriptor) => descriptor.type as CaptchaType)
}

/** Built-in snapshot kept for backwards compatibility. */
export const IMAGE_CHALLENGE_TYPES: readonly CaptchaType[] = listImageChallengeTypes()

/** Built-in snapshot kept for backwards compatibility. */
export const INTERACTIVE_CHALLENGE_TYPES: readonly CaptchaType[] = listInteractiveChallengeTypes()
