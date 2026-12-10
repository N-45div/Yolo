import { useQuery } from '@tanstack/react-query'

import { apiGet } from '@/features/api/api-client'
import type { StockChart } from '@/features/look/look-types'

export function useStockChart(stockId: string | undefined) {
  return useQuery({
    enabled: Boolean(stockId),
    queryKey: ['stock-chart', stockId],
    queryFn: () => apiGet<StockChart>(`/stock/${stockId}/chart`, 30_000),
    staleTime: 5 * 60_000,
  })
}
