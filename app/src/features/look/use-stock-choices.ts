import { getBase64Decoder } from '@solana/kit'
import { useStore } from '@nanostores/react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'

import type { Finding } from '@/features/look/look-types'
import { issuerSymbol } from '@/features/look/compare'
import { choiceMessage, isChoice, signatureFrom, type StockChoice } from '@/features/look/stock-choice'
import { verifyChoice } from '@/features/look/verify-choice'

const storage = createMMKV({ id: 'yolo-choices' })
const KEY = 'choices'

function load(): StockChoice[] {
  try {
    const list: unknown = JSON.parse(storage.getString(KEY) ?? '[]')
    return Array.isArray(list) ? list.filter(isChoice) : []
  } catch {
    return []
  }
}

const $choices = atom<StockChoice[]>(load())
const write = (list: StockChoice[]) => {
  storage.set(KEY, JSON.stringify(list))
  $choices.set(list)
}
const sameSlot = (a: StockChoice, owner: string, stockId: string) => a.owner === owner && a.stock.id === stockId

/** The connected wallet's saved stock tokens. Each signature is checked again before it is trusted. */
export function useStockChoices() {
  const { account, signMessages } = useMobileWallet()
  const all = useStore($choices)
  const owner = account ? String(account.address) : undefined
  const mine = all.filter((c) => c.owner === owner)

  const verified = useQuery({
    enabled: mine.length > 0,
    queryKey: ['stock-choices', owner, mine.map((c) => c.signature).join()],
    queryFn: async () => {
      const ok = await Promise.all(mine.map(verifyChoice))
      return mine.filter((_, i) => ok[i])
    },
    staleTime: Infinity,
  })

  const save = useMutation({
    mutationFn: async (f: Finding) => {
      const token = f.officialToken
      // Only an address CoinGecko lists for an issuer can be remembered.
      if (!owner || f.verdict !== 'REAL' || !f.stock || !token) throw new Error('Only an official token can be saved.')
      const record: Omit<StockChoice, 'signature'> = {
        v: 1,
        owner,
        stock: { id: f.stock.id, ticker: f.stock.ticker, name: f.stock.name },
        issuer: { id: token.issuerId, name: token.issuerName },
        symbol: issuerSymbol(token.symbol, f.stock.ticker),
        mint: token.solanaMint,
        savedAt: new Date().toISOString(),
      }
      const message = new TextEncoder().encode(choiceMessage(record))
      const signature = signatureFrom(await signMessages(message), message)
      const choice: StockChoice = { ...record, signature: signature ? getBase64Decoder().decode(signature) : '' }
      if (!(await verifyChoice(choice)))
        throw new Error('The wallet’s signature didn’t check out, so nothing was saved.')
      write([...$choices.get().filter((c) => !sameSlot(c, owner, choice.stock.id)), choice])
      return choice
    },
  })

  return {
    choices: owner ? (verified.data ?? []) : [],
    forget: (c: StockChoice) => write($choices.get().filter((x) => !sameSlot(x, c.owner, c.stock.id))),
    save,
  }
}
