import { useQuery } from '@tanstack/react-query'

import { apiGet } from '@/features/api/api-client'
import type { Today } from '@/features/look/look-types'

export function useToday() {
  return useQuery({
    queryKey: ['today'],
    queryFn: () => apiGet<Today>('/today', 60_000),
    staleTime: 2 * 60_000,
    refetchInterval: 5 * 60_000,
  })
}
