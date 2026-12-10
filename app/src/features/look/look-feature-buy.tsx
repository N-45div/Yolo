import { getBase58Decoder, getBase64Encoder, getTransactionDecoder } from '@solana/kit'
import { useMutation } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRef, useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

import { apiPost } from '@/features/api/api-client'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { confirmSignature } from '@/features/look/confirm-signature'
import type { BuyQuote, OfficialToken, Pay } from '@/features/look/look-types'
import { C, F, T, YButton, YRow, YSection } from '@/features/look/ui/yolo'
import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'
import { formatError } from '@/features/wallet/util/format-error'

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
    <YSection
      right={
        account && onMainnet ? (
          <View style={{ backgroundColor: C.seg, borderRadius: 8, flexDirection: 'row', gap: 2, padding: 2 }}>
            {(['USDC', 'SOL'] as const).map((p) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: p === pay }}
                key={p}
                onPress={() => {
                  setPay(p)
                  setAmount(AMOUNTS[p][0])
                  quote.reset()
                }}
                style={{
                  backgroundColor: p === pay ? C.card : 'transparent',
                  borderRadius: 6,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }}
              >
                <Text style={{ color: p === pay ? C.ink : C.sub, fontFamily: F.regular, fontSize: 13 }}>{p}</Text>
              </Pressable>
            ))}
          </View>
        ) : undefined
      }
      title={`Buy ${token.symbol}`}
    >
      {!account ? (
        <YButton
          onPress={() =>
            connect().catch((e) => {
              if (!isCancel(e)) setStatus({ kind: 'error', text: formatError(e) })
            })
          }
        >
          Connect wallet to buy
        </YButton>
      ) : !onMainnet ? (
        <View style={{ gap: 10 }}>
          <Text style={T.rowSub}>Tokenized stocks live on Solana mainnet. You’re on {cluster.label}.</Text>
          <YButton onPress={() => setCluster(MAINNET as typeof cluster.id)} variant="quiet">
            Switch to Mainnet
          </YButton>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {AMOUNTS[pay].map((a) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: a === amount }}
                key={a}
                onPress={() => {
                  setAmount(a)
                  quote.reset()
                }}
                style={{
                  alignItems: 'center',
                  backgroundColor: C.card,
                  borderColor: a === amount ? C.ink : C.line,
                  borderRadius: 999,
                  borderWidth: 1,
                  flex: 1,
                  height: 44,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: C.ink, fontFamily: F.regular, fontSize: 14 }}>{money(pay, a)}</Text>
              </Pressable>
            ))}
          </View>

          {q ? (
            <View>
              <YRow label="You get about" value={`${q.outTokens.toPrecision(4)} ${q.token.symbol}`} />
              <YRow
                label="Price vs CoinGecko"
                value={`$${q.priceUsd.fill} · ${q.deviationPct > 0 ? '+' : ''}${q.deviationPct}%`}
              />
              <YRow label="Route" value={`${q.route.join(' → ')} via Jupiter`} />
              <YRow label="At worst you get" value={`${q.minOutTokens.toPrecision(4)} ${q.token.symbol}`} />
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={q ? buy.isPending : quote.isPending}
            onPress={() => (q ? onBuy(q) : quote.mutate())}
            style={({ pressed }) => ({
              alignItems: 'center',
              backgroundColor: q ? C.real : C.ink,
              borderRadius: 999,
              height: 52,
              justifyContent: 'center',
              opacity: pressed || buy.isPending || quote.isPending ? 0.7 : 1,
            })}
          >
            <Text style={{ color: '#FFFFFF', fontFamily: F.medium, fontSize: 16 }}>
              {q
                ? buy.isPending
                  ? 'Working…'
                  : `Buy ${token.symbol} with ${q.pay}`
                : quote.isPending
                  ? 'Getting a price…'
                  : `Get a price for ${money(pay, amount)}`}
            </Text>
          </Pressable>
          <Text style={[T.tiny, { textAlign: 'center' }]}>
            Official {token.issuerName} mint only · stops if the price drifts over 3% from CoinGecko
          </Text>
        </View>
      )}

      {status ? (
        <View style={{ gap: 4 }}>
          <Text
            style={{
              color: status.kind === 'error' ? C.fake : status.kind === 'done' ? C.real : C.sub,
              fontFamily: F.regular,
              fontSize: 14,
            }}
          >
            {status.text}
          </Text>
          {status.sig ? (
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`https://solscan.io/tx/${status.sig}`)}>
              <Text style={[T.row, { textDecorationLine: 'underline' }]}>View on Solscan</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <Text style={T.tiny}>Information, not advice. You sign every trade in your own wallet.</Text>
    </YSection>
  )
}
