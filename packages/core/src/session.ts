import { randomChallengeType, isCaptchaChallenge } from './challenges.js'
import {
  CAPTCHA_ERROR_CODES,
  CaptchaError,
  type CaptchaAssessor,
  type CaptchaChallenge,
  type CaptchaMode,
  type CaptchaProvider,
  type CaptchaSubmit,
  type CaptchaSuccessPayload,
  type CaptchaType,
} from './types.js'

export type CaptchaSessionPhase =
  'idle' | 'assessing' | 'loading' | 'board' | 'checking' | 'success' | 'fail' | 'closed'

export interface CaptchaSessionState {
  phase: CaptchaSessionPhase
  challenge: CaptchaChallenge | null
  resolvedType: CaptchaType | null
  boardReady: boolean
  verification: string | null
  trackPoints: number
  error: string | null
  tip: string | null
}

export interface CaptchaSessionEvents {
  success: CaptchaSuccessPayload
  error: { message: string }
  ready: undefined
  close: undefined
}

export interface CaptchaSessionOptions {
  getProvider: () => CaptchaProvider
  getAssessor: () => CaptchaAssessor
  getMode: () => CaptchaMode
  clientId: string
  /** Current translator. Read lazily so locale changes apply immediately. */
  t: (key: string, params?: Record<string, string | number>) => string
  /** Auto-close delay after success. 0 disables. Can be a getter. */
  autoCloseMs?: number | (() => number)
  /** Delay before retrying after a wrong answer. 0 disables. */
  retryDelayMs?: number
  /** Injectable clock for tests. */
  now?: () => number
}

/**
 * Framework-agnostic captcha flow: assess → challenge → answer → verification.
 *
 * Vue, React or any other adapter only needs to subscribe to state changes and
 * forward the events; the whole flow (race protection, retries, auto close)
 * lives here.
 */
export interface CaptchaSession {
  getState(): CaptchaSessionState
  subscribe(listener: () => void): () => void
  on<K extends keyof CaptchaSessionEvents>(
    event: K,
    handler: (payload: CaptchaSessionEvents[K]) => void,
  ): () => void
  refresh(initialType?: CaptchaType): Promise<void>
  execute(): Promise<CaptchaSuccessPayload>
  submit(input: CaptchaSubmit): Promise<void>
  markReady(): void
  setRendererError(message: string): void
  close(): void
  destroy(): void
}

const INITIAL_STATE: CaptchaSessionState = {
  phase: 'idle',
  challenge: null,
  resolvedType: null,
  boardReady: false,
  verification: null,
  trackPoints: 0,
  error: null,
  tip: null,
}

export function createCaptchaSession(options: CaptchaSessionOptions): CaptchaSession {
  let state: CaptchaSessionState = { ...INITIAL_STATE }
  let lastResolvedType: CaptchaType | null = null
  let requestId = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  const listeners = new Set<() => void>()
  const handlers = new Map<string, Set<(payload: unknown) => void>>()
  let pendingExecute: {
    promise: Promise<CaptchaSuccessPayload>
    resolve: (payload: CaptchaSuccessPayload) => void
    reject: (reason: unknown) => void
  } | null = null

  function resolveExecute(payload: CaptchaSuccessPayload): void {
    const pending = pendingExecute
    if (!pending) return
    pendingExecute = null
    pending.resolve(payload)
  }

  function rejectExecute(reason: unknown): void {
    const pending = pendingExecute
    if (!pending) return
    pendingExecute = null
    pending.reject(reason)
  }

  function setState(patch: Partial<CaptchaSessionState>): void {
    state = { ...state, ...patch }
    for (const listener of listeners) listener()
  }

  function emit<K extends keyof CaptchaSessionEvents>(
    event: K,
    payload: CaptchaSessionEvents[K],
  ): void {
    const set = handlers.get(event as string)
    if (!set) return
    for (const handler of set) (handler as (value: CaptchaSessionEvents[K]) => void)(payload)
  }

  function on<K extends keyof CaptchaSessionEvents>(
    event: K,
    handler: (payload: CaptchaSessionEvents[K]) => void,
  ): () => void {
    let set = handlers.get(event as string)
    if (!set) {
      set = new Set()
      handlers.set(event as string, set)
    }
    set.add(handler as (payload: unknown) => void)
    return () => {
      set!.delete(handler as (payload: unknown) => void)
    }
  }

  function now(): number {
    return options.now ? options.now() : Date.now()
  }

  function clearTimer(): void {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function autoClose(): void {
    const ms =
      typeof options.autoCloseMs === 'function' ? options.autoCloseMs() : (options.autoCloseMs ?? 0)
    if (ms <= 0) return
    clearTimer()
    timer = setTimeout(() => close(), ms)
  }

  function scheduleRetry(): void {
    const ms = options.retryDelayMs ?? 0
    if (ms <= 0) return
    clearTimer()
    timer = setTimeout(() => {
      void refresh()
    }, ms)
  }

  function translateError(reason: unknown, fallbackKey = 'captcha.failed'): string {
    if (reason instanceof CaptchaError) {
      if (reason.code === CAPTCHA_ERROR_CODES.expired) return options.t('captcha.expired')
      if (reason.code === CAPTCHA_ERROR_CODES.rateLimited) return options.t('captcha.rateLimited')
      if (reason.code === CAPTCHA_ERROR_CODES.clientMismatch) {
        return options.t('captcha.clientMismatch')
      }
      if (reason.code === CAPTCHA_ERROR_CODES.misconfigured) {
        return options.t('captcha.misconfigured')
      }
      if (reason.code === CAPTCHA_ERROR_CODES.unavailable) return options.t('captcha.error')
    }
    return options.t(fallbackKey)
  }

  async function fetchChallenge(type: CaptchaType, id: number): Promise<void> {
    try {
      const challenge = await options.getProvider().challenge({
        type,
        clientId: options.clientId,
        ts: now(),
      })
      if (id !== requestId) return
      if (!isCaptchaChallenge(challenge)) {
        throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid challenge payload')
      }

      lastResolvedType = challenge.type
      setState({
        phase: 'board',
        challenge,
        resolvedType: challenge.type,
        boardReady: false,
      })
    } catch (reason) {
      if (id !== requestId) return
      const message = translateError(reason, 'captcha.error')
      setState({
        phase: 'fail',
        challenge: null,
        resolvedType: null,
        boardReady: false,
        error: message,
      })
      emit('error', { message })
      rejectExecute(
        reason instanceof CaptchaError
          ? reason
          : new CaptchaError(CAPTCHA_ERROR_CODES.unavailable, message),
      )
    }
  }

  async function refresh(initialType?: CaptchaType): Promise<void> {
    const id = ++requestId
    clearTimer()

    const mode = options.getMode()
    setState({
      phase: mode === 'smart' ? 'assessing' : 'loading',
      challenge: null,
      resolvedType: null,
      boardReady: false,
      verification: null,
      trackPoints: 0,
      error: null,
      tip: null,
    })

    if (mode === 'smart') {
      if (initialType) {
        await fetchChallenge(initialType, id)
        return
      }
      try {
        const previousType = lastResolvedType ?? undefined
        const result = await options.getAssessor()({
          clientId: options.clientId,
          ts: now(),
          previousType,
        })
        if (id !== requestId) return

        if (result.action === 'pass') {
          if (typeof result.verification !== 'string' || result.verification.length === 0) {
            throw new CaptchaError(
              CAPTCHA_ERROR_CODES.misconfigured,
              'Assessor returned an empty verification token',
            )
          }
          lastResolvedType = null
          const payload = { verification: result.verification, trackPoints: 0 }
          setState({
            phase: 'success',
            verification: result.verification,
            trackPoints: 0,
            tip: options.t('captcha.smartSuccess'),
          })
          resolveExecute(payload)
          emit('success', payload)
          autoClose()
          return
        }

        if (result.action !== 'challenge') {
          throw new CaptchaError(CAPTCHA_ERROR_CODES.misconfigured, 'Invalid assess action')
        }

        await fetchChallenge(result.type ?? randomChallengeType(undefined, previousType), id)
      } catch (reason) {
        if (id !== requestId) return
        const message = translateError(reason)
        setState({ phase: 'fail', error: message })
        emit('error', { message })
        rejectExecute(
          reason instanceof CaptchaError
            ? reason
            : new CaptchaError(CAPTCHA_ERROR_CODES.unavailable, message),
        )
      }
      return
    }

    await fetchChallenge(mode, id)
  }

  function execute(): Promise<CaptchaSuccessPayload> {
    if (pendingExecute) return pendingExecute.promise

    let resolveFn!: (payload: CaptchaSuccessPayload) => void
    let rejectFn!: (reason: unknown) => void
    const promise = new Promise<CaptchaSuccessPayload>((resolve, reject) => {
      resolveFn = resolve
      rejectFn = reject
    })
    pendingExecute = { promise, resolve: resolveFn, reject: rejectFn }
    void refresh()
    return promise
  }

  async function submit(input: CaptchaSubmit): Promise<void> {
    if (state.phase === 'checking') return

    const challenge = state.challenge
    const type = state.resolvedType
    if (!challenge || !type) return

    setState({ phase: 'checking', error: null, tip: null })

    try {
      const result = await options.getProvider().answer({
        type,
        challengeId: challenge.challengeId,
        clientId: options.clientId,
        answer: input.answer,
        track: input.track,
        ts: now(),
      })
      if (state.phase === 'closed') return
      if (challenge.challengeId !== state.challenge?.challengeId) return
      if (typeof result.verification !== 'string' || result.verification.length === 0) {
        throw new CaptchaError(
          CAPTCHA_ERROR_CODES.misconfigured,
          'Provider returned an empty verification token',
        )
      }

      const payload = { verification: result.verification, trackPoints: input.trackPoints }
      setState({
        phase: 'success',
        verification: result.verification,
        trackPoints: input.trackPoints,
        tip: options.t('captcha.success'),
      })
      resolveExecute(payload)
      emit('success', payload)
      autoClose()
    } catch (reason) {
      if (state.phase === 'closed') return
      if (challenge.challengeId !== state.challenge?.challengeId) return
      const message = translateError(reason)
      setState({ phase: 'fail', error: message, tip: message })
      emit('error', { message })
      scheduleRetry()
    }
  }

  function markReady(): void {
    if (state.boardReady) return
    setState({ boardReady: true })
    emit('ready', undefined)
  }

  function setRendererError(message: string): void {
    setState({ phase: 'fail', error: message, boardReady: false })
    emit('error', { message })
  }

  function close(): void {
    clearTimer()
    if (state.phase === 'closed') return
    requestId += 1
    setState({
      phase: 'closed',
      challenge: null,
      resolvedType: null,
      boardReady: false,
    })
    rejectExecute(new CaptchaError(CAPTCHA_ERROR_CODES.cancelled, 'Captcha cancelled'))
    emit('close', undefined)
  }

  function destroy(): void {
    clearTimer()
    requestId += 1
    rejectExecute(new CaptchaError(CAPTCHA_ERROR_CODES.cancelled, 'Captcha cancelled'))
    listeners.clear()
    handlers.clear()
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    on,
    refresh,
    execute,
    submit,
    markReady,
    setRendererError,
    close,
    destroy,
  }
}
