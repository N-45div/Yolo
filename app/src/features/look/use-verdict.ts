import { useQuery } from '@tanstack/react-query'

import { apiPost } from '@/features/api/api-client'
import type { VerdictCard } from '@/features/look/look-types'

export function useVerdict(text: string | undefined) {
  return useQuery({
    enabled: Boolean(text?.trim()),
    queryKey: ['verdict', text],
    queryFn: () => apiPost<VerdictCard>('/verdict', { text }, 25_000),
    staleTime: 60_000,
    retry: 1,
  })
}
