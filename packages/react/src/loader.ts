const isBrowser = typeof window !== 'undefined' && typeof HTMLElement !== 'undefined'

let loaded: Promise<void> | null = null

/**
 * Load and register the underlying custom elements once, on the client only.
 * Importing `@opencaptcha/elements` evaluates `HTMLElement`, so it must never
 * run while rendering on a server.
 */
export function ensureElements(): Promise<void> {
  if (!isBrowser) return Promise.resolve()
  if (!loaded) {
    loaded = import('@opencaptcha/elements').then(
      () => undefined,
      (error) => {
        loaded = null
        throw error
      },
    )
  }
  return loaded
}
