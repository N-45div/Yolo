import { useQuery } from '@tanstack/react-query'

import { apiPost } from '@/features/api/api-client'
import { mayHoldAddress } from '@/features/look/compare'
import type { SecondLook } from '@/features/look/look-types'

/** The quick check: which token is this address? Same rules as the full verdict, without the context. */
export function useIdentity(text: string) {
  return useQuery({
    enabled: mayHoldAddress(text),
    queryKey: ['identity', text],
    queryFn: () => apiPost<SecondLook>('/second-look', { text, view: 'identity' }, 15_000),
    staleTime: 5 * 60_000,
    retry: 1,
  })
}
