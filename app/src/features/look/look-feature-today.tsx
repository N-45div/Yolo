import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native'

import type { TodayRow } from '@/features/look/look-types'
import { useToday } from '@/features/look/use-today'

const etDay = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'short' })
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Row({ row, onPress }: { row: TodayRow; onPress(): void }) {
  const up = row.gapPct >= 0
  return (
    <Pressable
      className="flex-row items-center gap-3 border-b border-gray-100 py-3 dark:border-gray-900"
      onPress={onPress}
    >
      {row.image ? (
        <Image source={{ uri: row.image }} style={{ width: 36, height: 36, borderRadius: 18 }} />
      ) : (
        <View className="h-9 w-9 rounded-full bg-gray-200" />
      )}
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900 dark:text-gray-100">{row.ticker}</Text>
        <Text className="text-xs text-gray-500" numberOfLines={1}>
          {row.symbol} · {row.issuerName}
        </Text>
      </View>
      <View className="items-end">
        <Text className="text-base font-semibold text-gray-900 dark:text-gray-100">
          {row.impliedStockPrice != null ? usd(row.impliedStockPrice) : '—'}
        </Text>
        <Text className="text-sm font-bold" style={{ color: up ? '#16A34A' : '#DC2626' }}>
          {up ? '+' : ''}
          {row.gapPct.toFixed(2)}%
        </Text>
      </View>
      <Ionicons color="#9CA3AF" name="chevron-forward" size={16} />
    </Pressable>
  )
}

export function LookFeatureToday() {
  const router = useRouter()
  const { data, error, isLoading } = useToday()

  const closed = data?.market && !data.market.wallStreetOpen
  return (
    <View className="gap-1">
      <Text className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {closed ? 'Wall Street is closed · onchain is live' : 'Onchain vs last close'}
      </Text>
      <Text className="text-sm text-gray-600 dark:text-gray-400">
        {data?.market
          ? `Where Solana prices each stock now vs the ${etDay(data.market.lastClose)} close. Real issuer tokens with real liquidity only. Tap one for its full check.`
          : 'Where Solana prices each stock now vs the last close.'}
      </Text>
      {isLoading ? (
        <View className="items-center py-6">
          <ActivityIndicator />
          <Text className="mt-2 text-xs text-gray-400">Checking the most-traded stock tokens…</Text>
        </View>
      ) : error || !data ? (
        <Text className="py-4 text-sm text-red-500">Couldn’t load today’s moves.</Text>
      ) : (
        <View>
          {data.rows.map((r) => (
            <Row key={r.id} onPress={() => router.push({ pathname: '/verdict', params: { q: r.mint } })} row={r} />
          ))}
          <Text className="pt-2 text-xs text-gray-400">
            {data.rows.length} of {data.checked} most-traded stocks with liquid Solana tokens. Not a forecast.{' '}
            {data.attribution}
          </Text>
        </View>
      )}
    </View>
  )
}
