import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, View } from 'react-native'

import type { StockChoice } from '@/features/look/stock-choice'
import { shortMint } from '@/features/look/ui/look-ui-verdict-card'
import { C, F, T } from '@/features/look/ui/yolo'

/** The tokens this person chose. Tapping one checks it against CoinGecko again. */
export function LookFeatureMyStocks({ choices, onOpen }: { choices: StockChoice[]; onOpen(mint: string): void }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={[T.h1, { fontSize: 21, lineHeight: 27 }]}>
          My vaulted stocks
        </Text>
        <Text style={T.rowSub}>Every link you check is compared with these signed addresses.</Text>
      </View>
      <View style={{ gap: 10 }}>
        {choices.map((c) => (
          <Pressable
            accessibilityLabel={`${c.symbol}, ${c.stock.name} from ${c.issuer.name}, address ${shortMint(c.mint)}`}
            accessibilityRole="button"
            key={c.stock.id}
            onPress={() => onOpen(c.mint)}
            style={({ pressed }) => ({
              alignItems: 'center',
              backgroundColor: C.card,
              borderColor: C.lineHi,
              borderRadius: 16,
              borderWidth: 1,
              flexDirection: 'row',
              gap: 12,
              minHeight: 68,
              opacity: pressed ? 0.72 : 1,
              paddingHorizontal: 15,
              paddingVertical: 12,
            })}
          >
            <View
              style={{
                alignItems: 'center',
                backgroundColor: C.goldDim,
                borderColor: C.gold,
                borderRadius: 11,
                borderWidth: 1,
                height: 36,
                justifyContent: 'center',
                width: 36,
              }}
            >
              <Ionicons color={C.gold} name="shield-checkmark" size={17} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
                <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>{c.symbol}</Text>
                <Text style={{ color: C.gold, fontFamily: F.medium, fontSize: 10, letterSpacing: 0.6 }}>SIGNED</Text>
              </View>
              <Text style={T.small}>
                {c.stock.name} · {c.issuer.name}
              </Text>
            </View>
            <Text style={T.mono}>{shortMint(c.mint)}</Text>
            <Ionicons color={C.faint} name="chevron-forward" size={15} />
          </Pressable>
        ))}
      </View>
    </View>
  )
}
