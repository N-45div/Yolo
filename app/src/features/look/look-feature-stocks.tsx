import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useMarketStatus } from '@/features/api/use-market-status'
import type { StockSummary } from '@/features/look/look-types'
import { C, F, hairline, T, YButton } from '@/features/look/ui/yolo'
import { useStockChoices } from '@/features/look/use-stock-choices'
import { useStocks } from '@/features/look/use-stocks'

type Filter = 'all' | 'long-tail' | 'saved'

const LONG_TAIL_MAX_VOL = 500_000

const priceText = (n: number | null) =>
  n == null
    ? '—'
    : '$' + n.toLocaleString('en-US', { minimumFractionDigits: n < 10 ? 2 : 2, maximumFractionDigits: n < 1 ? 4 : 2 })

const volText = (n: number | null) => {
  if (n == null || n <= 0) return 'Thin volume'
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M 24h`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k 24h`
  return `$${Math.round(n)} 24h`
}

function StockRow({ onPress, savedSymbol, stock }: { onPress(): void; savedSymbol?: string; stock: StockSummary }) {
  return (
    <Pressable
      accessibilityLabel={`${stock.ticker}, ${stock.name}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        ...hairline,
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        minHeight: 62,
        opacity: pressed ? 0.6 : 1,
        paddingVertical: 10,
      })}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
          <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>${stock.ticker}</Text>
          {savedSymbol ? (
            <Text style={{ color: C.real, fontFamily: F.medium, fontSize: 12 }}>· Saved ({savedSymbol})</Text>
          ) : null}
        </View>
        <Text numberOfLines={1} style={T.small}>
          {stock.name}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text style={{ color: C.ink, fontFamily: F.regular, fontSize: 15, fontVariant: ['tabular-nums'] }}>
          {priceText(stock.tokenizedPriceUsd)}
        </Text>
        <Text style={T.tiny}>{volText(stock.tokenizedVolume24hUsd)}</Text>
      </View>
      <Ionicons color={C.faint} name="chevron-forward" size={15} />
    </Pressable>
  )
}

export function LookFeatureStocks() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { data, error, isLoading, isRefetching, refetch } = useStocks()
  const market = useMarketStatus()
  const { choices } = useStockChoices()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const choiceById = useMemo(() => new Map(choices.map((c) => [c.stock.id, c])), [choices])

  const filtered = useMemo(() => {
    const all = data?.stocks ?? []
    const q = query.trim().toLowerCase()
    return all
      .filter((s) => {
        if (filter === 'saved') return choiceById.has(s.id)
        if (filter === 'long-tail') {
          const v = s.tokenizedVolume24hUsd ?? 0
          return v > 0 && v < LONG_TAIL_MAX_VOL
        }
        return true
      })
      .filter((s) => !q || s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
      .slice(0, 60)
  }, [choiceById, data?.stocks, filter, query])

  const marketLabel = market.error
    ? 'Offline'
    : !market.data
      ? ''
      : market.data.wallStreetOpen
        ? 'Wall Street open'
        : 'After hours · Solana live'

  return (
    <ScrollView
      contentContainerStyle={{ gap: 20, paddingBottom: 32, paddingHorizontal: 24, paddingTop: insets.top + 14 }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: C.bg, flex: 1 }}
    >
      <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 18, letterSpacing: -0.3 }}>Stocks</Text>
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
          <View style={{ backgroundColor: market.error ? C.fake : C.real, borderRadius: 3, height: 6, width: 6 }} />
          <Text style={T.small}>{marketLabel}</Text>
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={[T.h1, { fontSize: 24, lineHeight: 30 }]}>
          Tokenized stocks on CoinGecko
        </Text>
        <Text style={T.body}>
          Tap any stock to inspect its official Solana issuers, live Wall Street gap, and 48-hour onchain chart.
        </Text>
      </View>

      <View
        style={{
          alignItems: 'center',
          backgroundColor: C.card,
          borderColor: C.line,
          borderRadius: 12,
          borderWidth: 1,
          flexDirection: 'row',
          minHeight: 48,
          paddingHorizontal: 14,
        }}
      >
        <Ionicons color={C.faint} name="search-outline" size={16} />
        <TextInput
          accessibilityLabel="Filter tokenized stocks"
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setQuery}
          placeholder="Search ticker or company (TSLA, NVDA, SPY…)"
          placeholderTextColor={C.faint}
          style={{ color: C.ink, flex: 1, fontFamily: F.regular, fontSize: 15, marginLeft: 8, paddingVertical: 12 }}
          value={query}
        />
        {query ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setQuery('')}>
            <Ionicons color={C.faint} name="close-circle" size={17} />
          </Pressable>
        ) : null}
      </View>

      <View style={{ backgroundColor: C.seg, borderRadius: 10, flexDirection: 'row', gap: 2, padding: 3 }}>
        {(
          [
            { id: 'all', label: 'Most traded' },
            { id: 'long-tail', label: 'Long tail' },
            { id: 'saved', label: choices.length ? `Saved (${choices.length})` : 'Saved' },
          ] as const
        ).map((tab) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: filter === tab.id }}
            key={tab.id}
            onPress={() => setFilter(tab.id)}
            style={{
              alignItems: 'center',
              backgroundColor: filter === tab.id ? C.card : 'transparent',
              borderRadius: 8,
              flex: 1,
              paddingVertical: 8,
            }}
          >
            <Text
              style={{
                color: filter === tab.id ? C.ink : C.sub,
                fontFamily: filter === tab.id ? F.medium : F.regular,
                fontSize: 13,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 32 }}>
          <ActivityIndicator color={C.faint} />
          <Text style={T.small}>Loading CoinGecko’s tokenized stock list…</Text>
        </View>
      ) : error ? (
        <View style={{ gap: 10 }}>
          <Text style={[T.rowSub, { color: C.fake }]}>Couldn’t load tokenized stocks. {error.message}</Text>
          <YButton onPress={() => refetch()} variant="quiet">
            Try again
          </YButton>
        </View>
      ) : filtered.length === 0 ? (
        <Text style={T.body}>
          {filter === 'saved'
            ? 'No saved stock tokens yet. Open any real stock token and tap “Sign my choice”.'
            : 'No tokenized stocks match that search.'}
        </Text>
      ) : (
        <View>
          {filtered.map((s) => {
            const saved = choiceById.get(s.id)
            return (
              <StockRow
                key={s.id}
                onPress={() =>
                  router.push({ pathname: '/verdict', params: { q: saved ? saved.mint : `$${s.ticker}` } })
                }
                savedSymbol={saved?.symbol}
                stock={s}
              />
            )
          })}
          <View style={{ ...hairline, flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12 }}>
            <Text style={T.tiny}>
              Showing {filtered.length} of {data?.count ?? filtered.length} ·{' '}
              {data?.attribution ?? 'Data by CoinGecko API'}
            </Text>
            <Pressable accessibilityRole="button" hitSlop={10} onPress={() => refetch()}>
              <Text style={[T.tiny, { color: C.ink }]}>{isRefetching ? 'Refreshing…' : 'Refresh'}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  )
}
