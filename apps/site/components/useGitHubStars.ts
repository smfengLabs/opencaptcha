import { onMounted, ref } from 'vue'

const REPO = 'smfengLabs/opencaptcha'
const TTL = 60 * 60 * 1000

type Platform = 'github' | 'gitee'

const sources: Record<Platform, { url: string; key: string; headers?: Record<string, string> }> = {
  github: {
    url: `https://api.github.com/repos/${REPO}`,
    key: 'oc:github-stars',
    headers: { Accept: 'application/vnd.github+json' },
  },
  gitee: {
    url: `https://gitee.com/api/v5/repos/${REPO}`,
    key: 'oc:gitee-stars',
  },
}

export function formatStarCount(value: number): string {
  if (value >= 10000) return `${Math.round(value / 1000)}k`
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(value)
}

function createStars(platform: Platform) {
  const source = sources[platform]
  let memory: { value: number; at: number } | null = null
  let pending: Promise<number | null> | null = null

  function readCache(): number | null {
    if (typeof window === 'undefined') return null
    if (memory && Date.now() - memory.at < TTL) return memory.value

    try {
      const raw = localStorage.getItem(source.key)
      if (!raw) return null
      const parsed = JSON.parse(raw) as { value?: unknown; at?: unknown }
      if (
        typeof parsed.value === 'number' &&
        typeof parsed.at === 'number' &&
        Date.now() - parsed.at < TTL
      ) {
        memory = { value: parsed.value, at: parsed.at }
        return parsed.value
      }
    } catch {
      // Private mode or blocked storage: fall back to a fresh request.
    }

    return null
  }

  async function load(): Promise<number | null> {
    if (typeof window === 'undefined') return null

    const cached = readCache()
    if (cached !== null) return cached
    if (pending) return pending

    pending = fetch(source.url, source.headers ? { headers: source.headers } : undefined)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { stargazers_count?: unknown } | null) =>
        typeof data?.stargazers_count === 'number' ? data.stargazers_count : null,
      )
      .catch(() => null)
      .finally(() => {
        pending = null
      })

    const value = await pending
    if (value !== null) {
      memory = { value, at: Date.now() }
      try {
        localStorage.setItem(source.key, JSON.stringify(memory))
      } catch {
        // Best effort; the in-memory cache still works for this visit.
      }
    }

    return value
  }

  return function useStars() {
    const stars = ref<number | null>(readCache())

    onMounted(async () => {
      const value = await load()
      if (value !== null) stars.value = value
    })

    return stars
  }
}

export const useGitHubStars = createStars('github')
export const useGiteeStars = createStars('gitee')
