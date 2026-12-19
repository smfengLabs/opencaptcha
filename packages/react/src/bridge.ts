import { useEffect, useRef } from 'react'
import { ensureElements } from './loader.js'

export type AttributeValue = string | number | boolean | null | undefined

export type CaptchaEventMap = Record<string, ((event: Event) => void) | undefined>

export interface ElementBridge {
  attributes?: Record<string, AttributeValue>
  properties?: Record<string, unknown>
  events?: CaptchaEventMap
}

function applyAttributes(
  element: HTMLElement,
  attributes: Record<string, AttributeValue> = {},
): void {
  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value === null || value === undefined) {
      if (element.hasAttribute(name)) element.removeAttribute(name)
      continue
    }
    const next = value === true ? '' : String(value)
    if (element.getAttribute(name) !== next) element.setAttribute(name, next)
  }
}

function applyProperties(element: HTMLElement, properties: Record<string, unknown> = {}): void {
  const target = element as unknown as Record<string, unknown>
  for (const [name, value] of Object.entries(properties)) {
    if (target[name] !== value) target[name] = value
  }
}

/**
 * Mount a custom element imperatively so it is fully configured before it is
 * connected. Setting attributes and object properties on a tag React already
 * inserted would let `connectedCallback` fetch a challenge with the defaults.
 */
export function useCaptchaHost<T extends HTMLElement>(tag: string, bridge: ElementBridge) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const elementRef = useRef<T | null>(null)
  const latest = useRef(bridge)
  latest.current = bridge

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let disposed = false
    let created: T | null = null
    let bound: Array<[string, EventListener]> = []

    void ensureElements().then(() => {
      if (disposed || !host.isConnected) return

      const element = document.createElement(tag) as T
      applyAttributes(element, latest.current.attributes)
      applyProperties(element, latest.current.properties)

      for (const name of Object.keys(latest.current.events ?? {})) {
        const listener: EventListener = (event) => latest.current.events?.[name]?.(event)
        element.addEventListener(name, listener)
        bound.push([name, listener])
      }

      created = element
      elementRef.current = element
      host.replaceChildren(element)
    })

    return () => {
      disposed = true
      if (created) {
        for (const [name, listener] of bound) created.removeEventListener(name, listener)
        created.remove()
      }
      bound = []
      created = null
      elementRef.current = null
    }
  }, [tag])

  // Keep attributes and object properties in sync with later renders.
  useEffect(() => {
    const element = elementRef.current
    if (!element) return
    applyAttributes(element, latest.current.attributes)
    applyProperties(element, latest.current.properties)
  })

  return { hostRef, elementRef }
}
