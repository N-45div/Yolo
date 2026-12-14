import { address, isAddress } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { StockChoice } from '@/features/look/stock-choice'
import { shortMint } from '@/features/look/ui/look-ui-verdict-card'
import { WalletVault3D } from '@/features/look/ui/wallet-vault-3d'
import { C, F, hairline, T, TONE, YButton } from '@/features/look/ui/yolo'
import { useStockChoices } from '@/features/look/use-stock-choices'
import { useWalletCheck, type WalletHolding } from '@/features/look/use-wallet-check'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { useHasSeekerGenesisToken } from '@/features/wallet/data-access/use-has-seeker-genesis-token'
import { formatError } from '@/features/wallet/util/format-error'
import { isWalletCancel } from '@/features/wallet/util/is-wallet-cancel'

const usd = (n: number) =>
  '$' + n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 4 : 2, minimumFractionDigits: n < 1 ? 0 : 2 })
const compactUsd = (n: number) =>
  n >= 1_000_000
    ? `$${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
      ? `$${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`
      : `$${Math.round(n)}`
const amountText = (n: number) => (n >= 1 ? n.toLocaleString('en-US', { maximumFractionDigits: 4 }) : n.toPrecision(3))
const THIN_POOL_USD = 25_000

function isThinExit(h: WalletHolding): boolean {
  if (h.reserveUsd == null) return false
  if (h.reserveUsd < THIN_POOL_USD) return true
  return h.valueUsd != null && h.reserveUsd > 0 && h.valueUsd > h.reserveUsd * 0.1
}

function Holding({ choice, h }: { choice?: StockChoice; h: WalletHolding }) {
  const router = useRouter()
  const tone = TONE[h.verdict]
  const thin = isThinExit(h)
  const savedMatch = choice && h.verdict === 'REAL' ? (choice.mint === h.mint ? 'same' : 'other') : null
  return (
    <View style={{ ...hairline, gap: 8, paddingVertical: 14 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/verdict', params: { q: h.mint } })}
        style={({ pressed }) => ({ flexDirection: 'row', gap: 12, opacity: pressed ? 0.6 : 1 })}
      >
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>{h.symbol}</Text>
            <Text style={{ color: tone.color, fontFamily: F.medium, fontSize: 12 }}>{tone.text}</Text>
            {savedMatch === 'same' ? (
              <Text style={{ color: C.real, fontFamily: F.medium, fontSize: 12 }}>· Saved</Text>
            ) : null}
          </View>
          <Text numberOfLines={2} style={T.small}>
            {h.headline}
          </Text>
          {savedMatch === 'other' && choice ? (
            <Text style={[T.tiny, { color: C.warn }]}>
              Different issuer from your saved {choice.symbol} ({shortMint(choice.mint)})
            </Text>
          ) : null}
          {h.reserveUsd != null ? (
            <Text style={[T.tiny, { color: thin ? C.warn : C.faint }]}>
              {thin
                ? `Thin exit · ${compactUsd(h.reserveUsd)} pool liquidity`
                : `${compactUsd(h.reserveUsd)} Solana pool liquidity`}
            </Text>
          ) : null}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 3 }}>
          <Text style={{ color: C.ink, fontFamily: F.regular, fontSize: 15, fontVariant: ['tabular-nums'] }}>
            {h.valueUsd != null ? usd(h.valueUsd) : '—'}
          </Text>
          <Text style={T.small}>{amountText(h.amount)}</Text>
        </View>
      </Pressable>
      {h.official ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/verdict', params: { q: h.official!.solanaMint } })}
          style={{ alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' }}
        >
          <Text style={[T.small, { color: C.real }]}>
            {h.verdict === 'IMPOSTOR' ? 'The real one' : 'A listed one'}: {h.official.symbol} · {h.official.issuerName}{' '}
            ›
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
}

function Summary({ holdings, unchecked, unknown }: { holdings: WalletHolding[]; unchecked: number; unknown: number }) {
  const fakes = holdings.filter((h) => h.verdict === 'IMPOSTOR')
  const unverified = holdings.filter((h) => h.verdict === 'UNVERIFIED')
  const real = holdings.filter((h) => h.verdict === 'REAL')
  const thinReal = real.filter(isThinExit)
  const realValue = real.reduce((n, h) => n + (h.valueUsd ?? 0), 0)
  const line = fakes.length
    ? `${fakes.length} fake stock token${fakes.length === 1 ? '' : 's'}`
    : unverified.length
      ? `${unverified.length} token${unverified.length === 1 ? '' : 's'} we can’t confirm`
      : real.length
        ? unchecked
          ? 'No fakes in what we could check'
          : 'Every stock token here is real'
        : unchecked
          ? 'No stock tokens in what we could check'
          : 'No stock tokens yet'
  return (
    <View style={{ gap: 6 }}>
      <Text
        accessibilityRole="header"
        style={[T.h1, { color: fakes.length ? C.fake : unverified.length ? C.warn : C.ink }]}
      >
        {line}
      </Text>
      <Text style={T.body}>
        {real.length
          ? `${real.length} real stock token${real.length === 1 ? '' : 's'} worth ${usd(realValue)} at spot.`
          : 'Real issuer tokens you buy with Yolo show up here.'}
        {fakes.length ? ' Fakes can’t be redeemed for the stock.' : ''}
      </Text>
      {thinReal.length ? (
        <Text style={[T.small, { color: C.warn }]}>
          {thinReal.length} real holding{thinReal.length === 1 ? ' sits' : 's sit'} in a thin pool. Tap to check true
          cash-out value before selling.
        </Text>
      ) : null}
      {unchecked ? (
        <Text style={[T.small, { color: C.warn }]}>
          {unchecked} token{unchecked === 1 ? ' wasn’t' : 's weren’t'} checked, so this isn’t the full picture.
        </Text>
      ) : null}
      {unknown ? (
        <Text style={T.small}>
          CoinGecko has no data on {unknown} other token{unknown === 1 ? '' : 's'}, so Yolo can’t say what{' '}
          {unknown === 1 ? 'it is' : 'they are'}.
        </Text>
      ) : null}
    </View>
  )
}

function WalletResults({
  choices,
  onDisconnect,
  owner,
  showConnectedMeta,
}: {
  choices: StockChoice[]
  onDisconnect?: () => void
  owner: string
  showConnectedMeta: boolean
}) {
  const { data, error, isLoading, isRefetching, refetch } = useWalletCheck(owner)
  const { data: skr } = useGetPrimarySkrDomain(address(owner))
  const { data: seeker } = useHasSeekerGenesisToken(address(owner))

  const holdings = data?.holdings ?? []
  const realHoldings = holdings.filter((h) => h.verdict === 'REAL')
  const fakeCount = holdings.filter((h) => h.verdict === 'IMPOSTOR').length
  const thinCount = realHoldings.filter(isThinExit).length
  const realValue = realHoldings.reduce((n, h) => n + (h.valueUsd ?? 0), 0)

  return (
    <View style={{ gap: 20 }}>
      <WalletVault3D
        fakeCount={fakeCount}
        label={showConnectedMeta && skr ? skr : shortMint(owner)}
        onDisconnect={onDisconnect}
        realCount={realHoldings.length}
        realValueText={isLoading ? '…' : usd(realValue)}
        seekerVerified={Boolean(showConnectedMeta && seeker)}
        thinCount={thinCount}
      />

      {isLoading ? (
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
          <ActivityIndicator color={C.faint} />
          <Text style={T.small}>Reading tokens from Solana and checking each one…</Text>
        </View>
      ) : error || !data ? (
        <View style={{ gap: 10 }}>
          <Text style={[T.rowSub, { color: C.fake }]}>Couldn’t check this wallet. {error?.message ?? ''}</Text>
          <YButton onPress={() => refetch()} variant="quiet">
            Try again
          </YButton>
        </View>
      ) : (
        <View style={{ gap: 20 }}>
          <Summary holdings={data.holdings} unchecked={data.unchecked} unknown={data.unknown} />
          <View>
            {data.holdings.map((h) => (
              <Holding choice={choices.find((c) => c.stock.id === h.stock?.id)} h={h} key={h.mint} />
            ))}
            <View
              style={{ ...hairline, flexDirection: 'row', gap: 12, justifyContent: 'space-between', paddingTop: 10 }}
            >
              <Text style={[T.tiny, { flex: 1 }]}>
                {data.tokens} tokens read · {data.holdings.length} are stock tokens · {data.attribution}
              </Text>
              <Pressable accessibilityRole="button" hitSlop={10} onPress={() => refetch()}>
                <Text style={[T.tiny, { color: C.ink }]}>{isRefetching ? 'Checking…' : 'Check again'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export function LookFeatureWallet() {
  const insets = useSafeAreaInsets()
  const { account, connect, disconnect } = useMobileWallet()
  const { choices } = useStockChoices()
  const [other, setOther] = useState('')
  const [checking, setChecking] = useState<string | null>(null)
  const owner = checking ?? (account ? String(account.address) : null)
  const otherValid = isAddress(other.trim())
  const [walletError, setWalletError] = useState<string | null>(null)
  const runWallet = (action: () => Promise<unknown>) => {
    setWalletError(null)
    action().catch((e) => {
      if (!isWalletCancel(e)) setWalletError(formatError(e))
    })
  }

  return (
    <ScrollView
      contentContainerStyle={{ gap: 28, paddingBottom: 32, paddingHorizontal: 24, paddingTop: insets.top + 14 }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: C.bg, flex: 1 }}
    >
      <View style={{ gap: 10 }}>
        <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 18, letterSpacing: -0.3 }}>Check my wallet</Text>
        <Text style={T.body}>
          Every stock token you hold, checked against CoinGecko’s issuer registry. Your phone reads the wallet from
          Solana. Our server only gets token addresses.
        </Text>
      </View>

      {checking ? (
        <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={T.label}>Inspecting {shortMint(checking)}</Text>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setChecking(null)}>
            <Text style={[T.small, { color: C.ink }]}>{account ? 'Back to my wallet' : 'Clear'}</Text>
          </Pressable>
        </View>
      ) : !account ? (
        <YButton icon="wallet-outline" onPress={() => runWallet(connect)} variant="emerald">
          Connect wallet
        </YButton>
      ) : null}
      {walletError ? <Text style={[T.rowSub, { color: C.fake }]}>{walletError}</Text> : null}

      {owner ? (
        <WalletResults
          choices={checking ? [] : choices}
          onDisconnect={!checking && account ? () => runWallet(disconnect) : undefined}
          owner={owner}
          showConnectedMeta={!checking}
        />
      ) : null}

      <View style={{ gap: 10 }}>
        <Text style={T.label}>Check any wallet</Text>
        <Text style={T.small}>Before you copy a trader, see what they really hold.</Text>
        <View
          style={{
            alignItems: 'center',
            backgroundColor: C.card,
            borderColor: C.line,
            borderRadius: 12,
            borderWidth: 1,
            flexDirection: 'row',
            minHeight: 52,
            paddingLeft: 16,
            paddingRight: 4,
          }}
        >
          <TextInput
            accessibilityLabel="Wallet address to check"
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setOther}
            placeholder="Solana wallet address"
            placeholderTextColor={C.faint}
            style={{ color: C.ink, flex: 1, fontFamily: F.regular, fontSize: 15, paddingVertical: 14 }}
            value={other}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!otherValid}
            onPress={() => {
              setChecking(other.trim())
              setOther('')
            }}
            style={{ justifyContent: 'center', minHeight: 44, opacity: otherValid ? 1 : 0.35, paddingHorizontal: 12 }}
          >
            <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 14 }}>Check</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  )
}
