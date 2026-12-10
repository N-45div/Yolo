import { useQuery } from '@tanstack/react-query'

import { apiGet } from '@/features/api/api-client'
import type { Today } from '@/features/look/look-types'

// The proxy checks the 25 most-traded stocks in 5 parts (a Worker call has a
// small outbound-request budget), so fetch them in parallel and merge.
const PARTS = 5
const SHOWN = 12

async function fetchToday(): Promise<Today> {
  const settled = await Promise.allSettled(
    Array.from({ length: PARTS }, (_, part) => apiGet<Today>(`/today?part=${part}`, 60_000)),
  )
  const parts = settled.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
  if (!parts.length) throw (settled[0] as PromiseRejectedResult).reason
  const seen = new Set<string>()
  const rows = parts
    .flatMap((p) => p.rows)
    .filter((r) => !seen.has(r.id) && seen.add(r.id))
    .sort((a, b) => Math.abs(b.gapPct) - Math.abs(a.gapPct))
    .slice(0, SHOWN)
  return {
    market: parts.find((p) => p.market)?.market ?? null,
    rows,
    checked: parts.reduce((n, p) => n + p.checked, 0),
    generatedAt: parts[0].generatedAt,
    attribution: 'Data by CoinGecko API',
  }
}

export function useToday() {
  return useQuery({
    queryKey: ['today'],
    queryFn: fetchToday,
    staleTime: 2 * 60_000,
    refetchInterval: 5 * 60_000,
  })
}
