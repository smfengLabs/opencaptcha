const CLIENT_ID_KEY = 'opencaptcha.client-id'

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `opencaptcha-${Math.random().toString(36).slice(2)}-${Date.now()}`
}

/** Read or create a session-scoped client id used for risk assessment. */
export function readCaptchaClientId(): string {
  try {
    const stored = sessionStorage.getItem(CLIENT_ID_KEY)
    if (stored) return stored
    const next = randomId()
    sessionStorage.setItem(CLIENT_ID_KEY, next)
    return next
  } catch {
    return randomId()
  }
}
