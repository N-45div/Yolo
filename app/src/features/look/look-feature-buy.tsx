import Ionicons from '@expo/vector-icons/Ionicons'
import { getBase58Decoder, getBase64Encoder, getTransactionDecoder } from '@solana/kit'
import { useMutation } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { useRef, useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

import { apiPost } from '@/features/api/api-client'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { confirmSignature } from '@/features/look/confirm-signature'
import type { BuyQuote, OfficialToken, Pay } from '@/features/look/look-types'
import { LookUiSection } from '@/features/look/ui/look-ui-verdict-card'
import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'
import { formatError } from '@/features/wallet/util/format-error'

// Inline colours: uniwind does not apply class names chosen at runtime.
const BLUE = '#208AEF'
const GRAY = '#9CA3AF'
const MUTED = '#6B7280'
const RED = '#DC2626'
const GREEN = '#16A34A'
const AMOUNTS: Record<Pay, number[]> = { SOL: [0.01, 0.05, 0.1], USDC: [5, 10, 25] }
const MAINNET = 'solana:mainnet'
// Jupiter's transaction carries its own blockhash (~60-90 s); re-quote well before that.
const QUOTE_MAX_AGE_MS = 20_000
const money = (pay: Pay, n: number) => (pay === 'USDC' ? '$' + n : n + ' SOL')

function isCancel(error: unknown) {
  const code = error !== null && typeof error === 'object' && 'code' in error ? String(error.code) : ''
  const message = error instanceof Error ? error.message : ''
  return (
    code === 'ERROR_ASSOCIATION_CANCELLED' ||
    message.includes('CancellationException') ||
    message.includes('Local association cancelled by user') ||
    message.toLowerCase().includes('declined')
  )
}

export function LookFeatureBuy({ stock, token }: { stock: { id: string; name: string }; token: OfficialToken }) {
  const { account, connect, signAndSendTransaction } = useMobileWallet()
  const { cluster, setCluster } = useAppCluster()
  const [pay, setPay] = useState<Pay>('USDC')
  const [amount, setAmount] = useState(AMOUNTS.USDC[0])
  const [status, setStatus] = useState<{ kind: 'error' | 'info' | 'done'; text: string; sig?: string } | null>(null)
  // The signature survives a failed confirmation so the user can still open Solscan.
  const sentSig = useRef<string | undefined>(undefined)

  const quote = useMutation({
    mutationFn: () =>
      apiPost<BuyQuote>('/buy/quote', {
        stockId: stock.id,
        mint: token.solanaMint,
        user: account!.address,
        pay,
        amount,
      }),
    onMutate: () => setStatus(null),
    onError: (e) => setStatus({ kind: 'error', text: formatError(e) }),
  })

  const buy = useMutation({
    mutationFn: async (q: BuyQuote) => {
      const tx = getTransactionDecoder().decode(getBase64Encoder().encode(q.swapTransaction))
      const { context } = await mainnetRpc.getLatestBlockhash({ commitment: 'confirmed' }).send()
      setStatus({ kind: 'info', text: 'Approve the swap in your wallet…' })
      const sigBytes = await signAndSendTransaction(tx, context.slot)
      const signature = getBase58Decoder().decode(sigBytes)
      sentSig.current = signature
      setStatus({ kind: 'info', text: 'Sent. Waiting for confirmation…', sig: signature })
      await confirmSignature({ rpc: mainnetRpc, signature, lastValidBlockHeight: BigInt(q.lastValidBlockHeight) })
      return signature
    },
    onSuccess: (sig) => {
      setStatus({ kind: 'done', text: `Bought ${token.symbol}.`, sig })
      quote.reset()
    },
    onMutate: () => {
      sentSig.current = undefined
    },
    onError: (e) => {
      // Never resend the same signed swap: the next tap fetches a fresh quote.
      quote.reset()
      setStatus(
        isCancel(e)
          ? { kind: 'info', text: 'Cancelled in the wallet.' }
          : { kind: 'error', text: formatError(e), sig: sentSig.current },
      )
    },
  })

  const onBuy = (q: BuyQuote) => {
    if (Date.now() - quote.submittedAt > QUOTE_MAX_AGE_MS) {
      quote.mutate(undefined, {
        onSuccess: () => setStatus({ kind: 'info', text: 'Price refreshed. Check it and tap Buy again.' }),
      })
      return
    }
    buy.mutate(q)
  }

  const onMainnet = cluster.id === MAINNET
  const q = quote.data

  return (
    <LookUiSection title={`Buy the real ${token.symbol}`}>
      {!account ? (
        <Button
          onPress={() =>
            connect().catch((e) => {
              if (!isCancel(e)) setStatus({ kind: 'error', text: formatError(e) })
            })
          }
        >
          Connect wallet to buy
        </Button>
      ) : !onMainnet ? (
        <View className="gap-2">
          <Text className="text-sm text-gray-600 dark:text-gray-400">
            Tokenized stocks live on Solana mainnet. You’re on {cluster.label}.
          </Text>
          <Button variant="outline" onPress={() => setCluster(MAINNET as typeof cluster.id)}>
            Switch to Mainnet
          </Button>
        </View>
      ) : (
        <View className="gap-3">
          <View className="flex-row gap-2">
            {(['USDC', 'SOL'] as const).map((p) => (
              <Pressable
                className="rounded-full border px-4 py-1.5"
                style={{ backgroundColor: p === pay ? BLUE : 'transparent', borderColor: p === pay ? BLUE : GRAY }}
                key={p}
                onPress={() => {
                  setPay(p)
                  setAmount(AMOUNTS[p][0])
                  quote.reset()
                }}
              >
                <Text className="font-semibold" style={{ color: p === pay ? '#FFFFFF' : MUTED }}>
                  Pay with {p}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="flex-row gap-2">
            {AMOUNTS[pay].map((a) => (
              <Pressable
                className="flex-1 items-center rounded-xl border py-2"
                style={{ borderColor: a === amount ? BLUE : GRAY, borderWidth: a === amount ? 2 : 1 }}
                key={a}
                onPress={() => {
                  setAmount(a)
                  quote.reset()
                }}
              >
                <Text className="font-semibold text-gray-900 dark:text-gray-100">{money(pay, a)}</Text>
              </Pressable>
            ))}
          </View>

          {q ? (
            <View className="gap-1 rounded-xl bg-gray-50 p-3 dark:bg-gray-900">
              <Text className="text-base font-semibold text-gray-900 dark:text-gray-100">
                {money(q.pay, q.inAmount)} → ~{q.outTokens.toPrecision(4)} {q.token.symbol}
              </Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400">
                Fill ${q.priceUsd.fill} vs CoinGecko ${q.priceUsd.coingecko} ({q.deviationPct > 0 ? '+' : ''}
                {q.deviationPct}%) · impact {q.priceImpactPct}%
              </Text>
              <Text className="text-xs text-gray-400">
                Min {q.minOutTokens.toPrecision(4)} {q.token.symbol} · via {q.route.join(' → ')} · Jupiter
              </Text>
              <View className="flex-row items-center gap-1">
                <Ionicons color="#16A34A" name="shield-checkmark" size={14} />
                <Text className="text-xs text-green-700 dark:text-green-400">
                  Official {q.token.issuerName} mint · price checked against CoinGecko
                </Text>
              </View>
            </View>
          ) : null}

          {q ? (
            <Button isDisabled={buy.isPending} onPress={() => onBuy(q)}>
              {buy.isPending ? 'Working…' : `Buy with wallet`}
            </Button>
          ) : (
            <Button isDisabled={quote.isPending} variant="outline" onPress={() => quote.mutate()}>
              {quote.isPending ? 'Getting a quote…' : `Quote ${money(pay, amount)} of ${token.symbol}`}
            </Button>
          )}
        </View>
      )}

      {status ? (
        <View className="gap-1">
          <Text
            className="text-sm font-medium"
            style={{ color: status.kind === 'error' ? RED : status.kind === 'done' ? GREEN : MUTED }}
          >
            {status.text}
          </Text>
          {status.sig ? (
            <Pressable onPress={() => Linking.openURL(`https://solscan.io/tx/${status.sig}`)}>
              <Text className="text-sm text-blue-600">View on Solscan</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <Text className="text-xs text-gray-400">Information, not advice. You sign every trade in your own wallet.</Text>
    </LookUiSection>
  )
}
