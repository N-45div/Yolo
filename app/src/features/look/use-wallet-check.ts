import { address, isAddress } from '@solana/kit'
import { useQuery } from '@tanstack/react-query'

import { apiPost } from '@/features/api/api-client'
import type { WalletCheck, WalletItem } from '@/features/look/look-types'
import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'

const TOKEN_PROGRAMS = [
  address('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'),
  // xStocks and other issuer tokens use Token-2022.
  address('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'),
]
const MAX_MINTS = 150

type Parsed = { info: { mint: string; tokenAmount: { uiAmount: number | null } } }

export type WalletHolding = WalletItem & { amount: number; valueUsd: number | null }

/** Reads the wallet's tokens from Solana on the phone, then asks the proxy which are stock tokens. Only mints leave the phone. */
export function useWalletCheck(owner: string | undefined) {
  return useQuery({
    enabled: Boolean(owner && isAddress(owner)),
    queryKey: ['wallet-check', owner],
    queryFn: async () => {
      const amounts = new Map<string, number>()
      for (const programId of TOKEN_PROGRAMS) {
        const res = await mainnetRpc
          .getTokenAccountsByOwner(address(owner!), { programId }, { encoding: 'jsonParsed' })
          .send()
        for (const a of res.value) {
          const info = (a.account.data as unknown as { parsed: Parsed }).parsed.info
          const n = info.tokenAmount.uiAmount ?? 0
          if (n > 0) amounts.set(info.mint, (amounts.get(info.mint) ?? 0) + n)
        }
      }
      const mints = [...amounts.keys()].slice(0, MAX_MINTS)
      const check = mints.length
        ? await apiPost<WalletCheck>('/wallet/check', { mints }, 60_000)
        : { items: [], checked: 0, unknown: 0, attribution: 'Data by CoinGecko API' }
      const holdings: WalletHolding[] = check.items.map((i) => {
        const amount = amounts.get(i.mint) ?? 0
        return { ...i, amount, valueUsd: i.priceUsd != null ? amount * i.priceUsd : null }
      })
      return { ...check, holdings, tokens: amounts.size }
    },
    staleTime: 60_000,
  })
}
