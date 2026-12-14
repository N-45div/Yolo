import { useQuery } from '@tanstack/react-query'

import { apiGet } from '@/features/api/api-client'
import type { StocksList } from '@/features/look/look-types'

export function useStocks() {
  return useQuery({
    queryKey: ['stocks'],
    queryFn: () => apiGet<StocksList>('/stocks', 20_000),
    staleTime: 5 * 60_000,
  })
}
