import { useRouter } from 'expo-router'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import type { TodayRow } from '@/features/look/look-types'
import { useToday } from '@/features/look/use-today'
import { C, F, hairline, pctColor, pctText, T } from '@/features/look/ui/yolo'

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Row({ row, onPress }: { row: TodayRow; onPress(): void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        ...hairline,
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        opacity: pressed ? 0.6 : 1,
        paddingVertical: 12,
      })}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>{row.ticker}</Text>
        <Text numberOfLines={1} style={T.small}>
          {row.symbol} · {row.issuerName}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text
          style={{ color: pctColor(row.gapPct), fontFamily: F.regular, fontSize: 15, fontVariant: ['tabular-nums'] }}
        >
          {pctText(row.gapPct)}
        </Text>
        {row.impliedStockPrice != null ? <Text style={T.small}>{usd(row.impliedStockPrice)}</Text> : null}
      </View>
    </Pressable>
  )
}

export function LookFeatureToday() {
  const router = useRouter()
  const { data, error, isLoading } = useToday()

  return (
    <View>
      <View style={{ alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 8 }}>
        <Text style={T.label}>Moving now</Text>
        <Text style={T.small}>vs last close</Text>
      </View>
      {isLoading ? (
        <View style={{ ...hairline, alignItems: 'center', gap: 8, paddingVertical: 24 }}>
          <ActivityIndicator color={C.faint} />
          <Text style={T.small}>Checking the most-traded stock tokens…</Text>
        </View>
      ) : error || !data ? (
        <Text style={[T.small, { ...hairline, paddingVertical: 16 }]}>Couldn’t load today’s moves.</Text>
      ) : (
        <View>
          {data.rows.map((r) => (
            <Row key={r.id} onPress={() => router.push({ pathname: '/verdict', params: { q: r.mint } })} row={r} />
          ))}
          <Text style={[T.tiny, { ...hairline, paddingTop: 10 }]}>
            {data.rows.length} of the {data.checked} most-traded stocks, real issuer tokens with real liquidity only.
            Where tokens trade, not a forecast. {data.attribution}
          </Text>
        </View>
      )}
    </View>
  )
}
