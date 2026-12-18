import { onBeforeUnmount, readonly, ref, type DeepReadonly, type Ref } from 'vue'
import type { CaptchaSession, CaptchaSessionState } from '@opencaptcha/core'

/**
 * Bind a framework-agnostic captcha session to Vue reactivity.
 * React would use `useSyncExternalStore(session.subscribe, session.getState)`.
 */
export function useCaptchaSessionState(
  session: CaptchaSession,
): DeepReadonly<Ref<CaptchaSessionState>> {
  const state = ref<CaptchaSessionState>(session.getState())
  const unsubscribe = session.subscribe(() => {
    state.value = session.getState()
  })
  onBeforeUnmount(unsubscribe)
  return readonly(state)
}
