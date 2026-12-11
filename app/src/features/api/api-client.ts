// Talks ONLY to the Yolo proxy. The app holds no API keys.
// Dev builds use EXPO_PUBLIC_API_URL from app/.env (see .env.example), usually a local proxy.
// Release builds always use the deployed Worker, unless EXPO_PUBLIC_RELEASE_API_URL overrides it,
// so a local .env can never ship inside the APK.
const RELEASE_API_URL = 'https://yolo-proxy.ndivij2004.workers.dev'

export const API_URL = (
  __DEV__
    ? (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8787')
    : (process.env.EXPO_PUBLIC_RELEASE_API_URL ?? RELEASE_API_URL)
).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

async function request<T>(path: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal })
    const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null
    if (!res.ok) throw new ApiError(body?.error ?? `API ${res.status} on ${path}`, res.status)
    return body as T
  } finally {
    clearTimeout(timer)
  }
}

export function apiGet<T>(path: string, timeoutMs = 10_000): Promise<T> {
  return request<T>(path, {}, timeoutMs)
}

export function apiPost<T>(path: string, body: unknown, timeoutMs = 20_000): Promise<T> {
  return request<T>(
    path,
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
    timeoutMs,
  )
}

export type MarketStatus = {
  wallStreetOpen: boolean
  solanaOpen: boolean
  lastClose: string
  lastCloseDate: string
  nextOpen: string
}
