import { Text, View } from 'react-native'

import { sharedEnds, sharedEndsText } from '@/features/look/compare'
import { C, F, T } from '@/features/look/ui/yolo'

export type PairSide = { title: string; color: string; name: string; symbol: string; mint: string }

/** A full address. The ends it shares with the other one are underlined, so the trick is visible without colour. */
function FullAddress({ ends, mint }: { ends: { start: number; end: number }; mint: string }) {
  const shared = { color: C.faint, textDecorationLine: 'underline' as const }
  return (
    // One line, so the part two addresses share is never split by a line break.
    <Text
      accessibilityLabel={`Address ${mint}`}
      adjustsFontSizeToFit
      numberOfLines={1}
      style={[T.mono, { color: C.ink, fontSize: 12, lineHeight: 20 }]}
    >
      <Text style={shared}>{mint.slice(0, ends.start)}</Text>
      {mint.slice(ends.start, mint.length - ends.end)}
      <Text style={shared}>{ends.end ? mint.slice(-ends.end) : ''}</Text>
    </Text>
  )
}

/** Two tokens, one above the other, with their whole addresses. */
export function AddressPair({ a, b }: { a: PairSide; b: PairSide }) {
  const ends = sharedEnds(a.mint, b.mint)
  return (
    <View style={{ gap: 10 }}>
      <View style={{ backgroundColor: C.card, borderColor: C.line, borderRadius: 12, borderWidth: 1 }}>
        {[a, b].map((s, i) => (
          <View
            key={s.mint}
            style={{
              borderTopColor: C.line,
              borderTopWidth: i ? 1 : 0,
              gap: 4,
              paddingHorizontal: 14,
              paddingVertical: 14,
            }}
          >
            <Text style={{ color: s.color, fontFamily: F.medium, fontSize: 13 }}>{s.title}</Text>
            <Text style={T.row}>
              {s.name} · {s.symbol}
            </Text>
            <FullAddress ends={ends} mint={s.mint} />
          </View>
        ))}
      </View>
      <Text style={T.small}>{sharedEndsText(ends)}</Text>
    </View>
  )
}
