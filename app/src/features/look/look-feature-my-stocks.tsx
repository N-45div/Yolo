import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, View } from 'react-native'

import type { StockChoice } from '@/features/look/stock-choice'
import { shortMint } from '@/features/look/ui/look-ui-verdict-card'
import { C, F, hairline, T } from '@/features/look/ui/yolo'

/** The tokens this person chose. Tapping one checks it against CoinGecko again. */
export function LookFeatureMyStocks({ choices, onOpen }: { choices: StockChoice[]; onOpen(mint: string): void }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={[T.h1, { fontSize: 20, lineHeight: 26 }]}>
          My stocks
        </Text>
        <Text style={T.rowSub}>Links you check are compared with these exact addresses.</Text>
      </View>
      <View>
        {choices.map((c) => (
          <Pressable
            accessibilityLabel={`${c.symbol}, ${c.stock.name} from ${c.issuer.name}, address ${shortMint(c.mint)}`}
            accessibilityRole="button"
            key={c.stock.id}
            onPress={() => onOpen(c.mint)}
            style={({ pressed }) => ({
              ...hairline,
              alignItems: 'center',
              flexDirection: 'row',
              gap: 10,
              minHeight: 60,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>{c.symbol}</Text>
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
