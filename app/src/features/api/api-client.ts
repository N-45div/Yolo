// Talks ONLY to our OpenStock proxy. The app holds no API keys.
// Set EXPO_PUBLIC_API_URL in app/.env (see .env.example).

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8787').replace(/\/$/, '')

export async function apiGet<T>(path: string, timeoutMs = 10_000): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: controller.signal })
    if (!res.ok) throw new Error(`API ${res.status} on ${path}`)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export type MarketStatus = { wallStreetOpen: boolean; solanaOpen: boolean; etTime: string }
