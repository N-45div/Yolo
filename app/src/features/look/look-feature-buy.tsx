import { address, getBase58Decoder, getBase64Encoder, getTransactionDecoder } from '@solana/kit'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRef, useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

import { apiPost } from '@/features/api/api-client'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { confirmSignature } from '@/features/look/confirm-signature'
import { issuerSymbol } from '@/features/look/compare'
import type { BuyQuote, OfficialToken, Pay, SellQuote } from '@/features/look/look-types'
import { C, F, T, YButton, YRow, YSection } from '@/features/look/ui/yolo'
import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'
import { formatError } from '@/features/wallet/util/format-error'
import { isWalletCancel } from '@/features/wallet/util/is-wallet-cancel'

const AMOUNTS: Record<Pay, number[]> = { SOL: [0.01, 0.05, 0.1], USDC: [5, 10, 25] }
const SELL_PCTS = [25, 50, 100] as const
const MAINNET = 'solana:mainnet'
// Jupiter's transaction carries its own blockhash (~60-90 s); re-quote well before that.
const QUOTE_MAX_AGE_MS = 20_000
const money = (pay: Pay, n: number) => (pay === 'USDC' ? '$' + n : n + ' SOL')
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const qty = (n: number) => (n >= 1 ? n.toLocaleString('en-US', { maximumFractionDigits: 4 }) : n.toPrecision(4))

type Mode = 'buy' | 'sell'
type ParsedTokenAcc = { info: { tokenAmount: { uiAmount: number | null } } }

function useTokenBalance(owner: string | undefined, mint: string) {
  return useQuery({
    enabled: Boolean(owner),
    queryKey: ['token-balance', owner, mint],
    queryFn: async () => {
      const res = await mainnetRpc
        .getTokenAccountsByOwner(address(owner!), { mint: address(mint) }, { encoding: 'jsonParsed' })
        .send()
      let total = 0
      for (const a of res.value) {
        const info = (a.account.data as unknown as { parsed: ParsedTokenAcc }).parsed.info
        total += info.tokenAmount.uiAmount ?? 0
      }
      return total
    },
    staleTime: 30_000,
  })
}

export function LookFeatureBuy({
  stock,
  token,
}: {
  stock: { id: string; name: string; ticker: string }
  token: OfficialToken
}) {
  const symbol = issuerSymbol(token.symbol, stock.ticker)
  const { account, connect, signAndSendTransaction } = useMobileWallet()
  const { cluster, setCluster } = useAppCluster()
  const [mode, setMode] = useState<Mode>('buy')
  const [pay, setPay] = useState<Pay>('USDC')
  const [amount, setAmount] = useState(AMOUNTS.USDC[0])
  const [sellPct, setSellPct] = useState<(typeof SELL_PCTS)[number]>(100)
  const [status, setStatus] = useState<{ kind: 'error' | 'info' | 'done'; text: string; sig?: string } | null>(null)
  // The signature survives a failed confirmation so the user can still open Solscan.
  const sentSig = useRef<string | undefined>(undefined)

  const balance = useTokenBalance(account ? String(account.address) : undefined, token.solanaMint)
  const held = balance.data ?? 0
  const sellTokens = held > 0 ? Math.max(0, (held * sellPct) / 100) : 0

  const buyQuoteMut = useMutation({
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

  const sellQuoteMut = useMutation({
    mutationFn: () =>
      apiPost<SellQuote>('/sell/quote', {
        stockId: stock.id,
        mint: token.solanaMint,
        user: account!.address,
        receive: pay,
        amount: sellTokens,
      }),
    onMutate: () => setStatus(null),
    onError: (e) => setStatus({ kind: 'error', text: formatError(e) }),
  })

  const sendSwap = useMutation({
    mutationFn: async (q: { swapTransaction: string; lastValidBlockHeight: number; doneText: string }) => {
      const tx = getTransactionDecoder().decode(getBase64Encoder().encode(q.swapTransaction))
      const { context } = await mainnetRpc.getLatestBlockhash({ commitment: 'confirmed' }).send()
      setStatus({ kind: 'info', text: 'Approve the swap in your wallet…' })
      const sigBytes = await signAndSendTransaction(tx, context.slot)
      const signature = getBase58Decoder().decode(sigBytes)
      sentSig.current = signature
      setStatus({ kind: 'info', text: 'Sent. Waiting for confirmation…', sig: signature })
      await confirmSignature({ rpc: mainnetRpc, signature, lastValidBlockHeight: BigInt(q.lastValidBlockHeight) })
      return { signature, doneText: q.doneText }
    },
    onSuccess: ({ signature, doneText }) => {
      setStatus({ kind: 'done', text: doneText, sig: signature })
      buyQuoteMut.reset()
      sellQuoteMut.reset()
      balance.refetch()
    },
    onMutate: () => {
      sentSig.current = undefined
    },
    onError: (e) => {
      // Never resend the same signed swap: the next tap fetches a fresh quote.
      buyQuoteMut.reset()
      sellQuoteMut.reset()
      setStatus(
        isWalletCancel(e)
          ? { kind: 'info', text: 'Cancelled in the wallet.' }
          : { kind: 'error', text: formatError(e), sig: sentSig.current },
      )
    },
  })

  const onConfirmBuy = (q: BuyQuote) => {
    if (Date.now() - buyQuoteMut.submittedAt > QUOTE_MAX_AGE_MS) {
      buyQuoteMut.mutate(undefined, {
        onSuccess: () => setStatus({ kind: 'info', text: 'Price refreshed. Check it and tap Buy again.' }),
      })
      return
    }
    sendSwap.mutate({
      swapTransaction: q.swapTransaction,
      lastValidBlockHeight: q.lastValidBlockHeight,
      doneText: `Bought ${symbol}.`,
    })
  }

  const onConfirmSell = (q: SellQuote) => {
    if (Date.now() - sellQuoteMut.submittedAt > QUOTE_MAX_AGE_MS) {
      sellQuoteMut.mutate(undefined, {
        onSuccess: () => setStatus({ kind: 'info', text: 'Cash-out quote refreshed. Check it and tap Sell again.' }),
      })
      return
    }
    sendSwap.mutate({
      swapTransaction: q.swapTransaction,
      lastValidBlockHeight: q.lastValidBlockHeight,
      doneText: `Cashed out ${qty(q.inTokens)} ${symbol} to ${q.receive}.`,
    })
  }

  const onMainnet = cluster.id === MAINNET
  const bq = buyQuoteMut.data
  const sq = sellQuoteMut.data

  const switchMode = (next: Mode) => {
    setMode(next)
    setStatus(null)
    buyQuoteMut.reset()
    sellQuoteMut.reset()
  }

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
                  buyQuoteMut.reset()
                  sellQuoteMut.reset()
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
      title={mode === 'buy' ? `Buy ${symbol}` : `Cash out ${symbol}`}
    >
      {!account ? (
        <YButton
          onPress={() =>
            connect().catch((e) => {
              if (!isWalletCancel(e)) setStatus({ kind: 'error', text: formatError(e) })
            })
          }
        >
          Connect wallet to trade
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
          <View style={{ backgroundColor: C.seg, borderRadius: 10, flexDirection: 'row', gap: 2, padding: 3 }}>
            {(
              [
                { id: 'buy', label: 'Buy' },
                { id: 'sell', label: held > 0 ? `Cash out (${qty(held)})` : 'Cash out' },
              ] as const
            ).map((tab) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: mode === tab.id }}
                key={tab.id}
                onPress={() => switchMode(tab.id)}
                style={{
                  alignItems: 'center',
                  backgroundColor: mode === tab.id ? C.card : 'transparent',
                  borderRadius: 8,
                  flex: 1,
                  paddingVertical: 8,
                }}
              >
                <Text
                  style={{
                    color: mode === tab.id ? C.ink : C.sub,
                    fontFamily: mode === tab.id ? F.medium : F.regular,
                    fontSize: 13,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'buy' ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {AMOUNTS[pay].map((a) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: a === amount }}
                    key={a}
                    onPress={() => {
                      setAmount(a)
                      buyQuoteMut.reset()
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

              {bq ? (
                <View>
                  <YRow
                    label="You get about"
                    value={`${bq.outTokens.toPrecision(4)} ${issuerSymbol(bq.token.symbol, stock.ticker)}`}
                  />
                  <YRow
                    label="Price vs CoinGecko"
                    value={`$${bq.priceUsd.fill} · ${bq.deviationPct > 0 ? '+' : ''}${bq.deviationPct}%`}
                  />
                  <YRow label="Route" value={`${bq.route.join(' → ')} via Jupiter`} />
                  <YRow
                    label="At worst you get"
                    value={`${bq.minOutTokens.toPrecision(4)} ${issuerSymbol(bq.token.symbol, stock.ticker)}`}
                  />
                </View>
              ) : null}

              <YButton
                loading={bq ? sendSwap.isPending : buyQuoteMut.isPending}
                onPress={() => (bq ? onConfirmBuy(bq) : buyQuoteMut.mutate())}
                variant={bq ? 'emerald' : 'primary'}
              >
                {bq
                  ? sendSwap.isPending
                    ? 'Working…'
                    : `Buy ${symbol} with ${bq.pay}`
                  : buyQuoteMut.isPending
                    ? 'Getting a price…'
                    : `Get a price for ${money(pay, amount)}`}
              </YButton>
            </>
          ) : held <= 0 ? (
            <Text style={T.rowSub}>
              {balance.isLoading
                ? `Checking your ${symbol} balance on Solana…`
                : `You don’t hold ${symbol} in this wallet yet. Once you hold it, you can check its true cash-out value and exit to ${pay} here.`}
            </Text>
          ) : (
            <>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {SELL_PCTS.map((p) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: p === sellPct }}
                    key={p}
                    onPress={() => {
                      setSellPct(p)
                      sellQuoteMut.reset()
                    }}
                    style={{
                      alignItems: 'center',
                      backgroundColor: C.card,
                      borderColor: p === sellPct ? C.ink : C.line,
                      borderRadius: 999,
                      borderWidth: 1,
                      flex: 1,
                      height: 44,
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: C.ink, fontFamily: F.regular, fontSize: 14 }}>{p}%</Text>
                  </Pressable>
                ))}
              </View>

              {sq ? (
                <View>
                  <YRow label="Paper value (CoinGecko)" value={usd(sq.paperValueUsd)} />
                  <YRow
                    label={`True cash-out (${sq.receive})`}
                    value={`${usd(sq.realizableUsd)} (${sq.deviationPct > 0 ? '+' : ''}${sq.deviationPct}%)`}
                    valueColor={sq.deviationPct < -1 ? C.warn : C.real}
                  />
                  <YRow label="Price impact" value={`${sq.priceImpactPct}%`} />
                  <YRow label="Route" value={`${sq.route.join(' → ')} via Jupiter`} />
                  <YRow label="At worst you get" value={usd(sq.minRealizableUsd)} />
                </View>
              ) : null}

              <YButton
                loading={sq ? sendSwap.isPending : sellQuoteMut.isPending}
                onPress={() => (sq ? onConfirmSell(sq) : sellQuoteMut.mutate())}
                variant={sq ? 'emerald' : 'primary'}
              >
                {sq
                  ? sendSwap.isPending
                    ? 'Working…'
                    : `Cash out to ${sq.receive}`
                  : sellQuoteMut.isPending
                    ? 'Checking exit route…'
                    : `Check cash-out for ${qty(sellTokens)} ${symbol}`}
              </YButton>
            </>
          )}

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
