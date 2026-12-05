import { useQuery } from '@tanstack/react-query'

import { apiGet, type MarketStatus } from '@/features/api/api-client'

export function useMarketStatus() {
  return useQuery({
    queryKey: ['market-status'],
    queryFn: () => apiGet<MarketStatus>('/market-status'),
    refetchInterval: 60_000,
  })
}
