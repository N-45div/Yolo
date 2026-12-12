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
// Small batches keep each Worker call inside its request limit.
const BATCH = 60
const MAX_MINTS = 300

type Parsed = { info: { mint: string; tokenAmount: { uiAmount: number | null } } }

export type WalletHolding = WalletItem & { amount: number; valueUsd: number | null }

/** Reads the wallet's tokens from Solana on the phone, then asks the proxy which are stock tokens. The proxy gets mints only; the Solana RPC sees the address. */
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
      const items: WalletItem[] = []
      let failed = 0
      let unknown = 0
      for (let i = 0; i < mints.length; i += BATCH) {
        const part = await apiPost<WalletCheck>('/wallet/check', { mints: mints.slice(i, i + BATCH) }, 60_000)
        items.push(...part.items)
        failed += part.failed ?? 0
        unknown += part.unknown ?? 0
      }
      const rank = { IMPOSTOR: 0, UNVERIFIED: 1, REAL: 2 }
      items.sort((a, b) => rank[a.verdict] - rank[b.verdict])
      const holdings: WalletHolding[] = items.map((i) => {
        const amount = amounts.get(i.mint) ?? 0
        return { ...i, amount, valueUsd: i.priceUsd != null ? amount * i.priceUsd : null }
      })
      return {
        holdings,
        tokens: amounts.size,
        /** Tokens we could not check: past the cap, or a failed lookup. */
        unchecked: amounts.size - mints.length + failed,
        /** Tokens CoinGecko has no data on, so we can’t say what they are. */
        unknown,
        attribution: 'Data by CoinGecko API',
      }
    },
    staleTime: 60_000,
  })
}
