import { useId, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg'

import type { StockChart } from '@/features/look/look-types'
import { C, T } from '@/features/look/ui/yolo'

const HEIGHT = 170

/** The token's last 48 hours in the stock's dollars, with the official close as a dotted line. */
export function LookUiChart({ chart, color, loading }: { chart?: StockChart; color: string; loading?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const fillId = `chartFill_${uid}`
  const [width, setWidth] = useState(0)
  const points = chart?.points ?? []
  const close = chart?.officialClose ?? null

  let path = ''
  let area = ''
  let closeY: number | null = null
  if (width > 0 && points.length > 1) {
    const ys = points.map((p) => p.price).concat(close != null ? [close] : [])
    const lo = Math.min(...ys)
    const hi = Math.max(...ys)
    const y = (v: number) => 8 + (HEIGHT - 16) * (hi === lo ? 0.5 : 1 - (v - lo) / (hi - lo))
    path = points
      .map((p, i) => `${i ? 'L' : 'M'}${((i * width) / (points.length - 1)).toFixed(1)} ${y(p.price).toFixed(1)}`)
      .join(' ')
    area = `${path} L${width.toFixed(1)} ${HEIGHT} L0 ${HEIGHT} Z`
    if (close != null) closeY = y(close)
  }

  return (
    <View style={{ gap: 8 }}>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{
          backgroundColor: C.card,
          borderColor: C.line,
          borderRadius: 14,
          borderWidth: 1,
          height: HEIGHT,
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {loading ? (
          <ActivityIndicator color={C.faint} />
        ) : path ? (
          <>
            <Svg accessibilityLabel={`${chart?.symbol} over the last 48 hours`} height={HEIGHT} width={width}>
              <Defs>
                <LinearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                  <Stop offset="0" stopColor={color} stopOpacity={0.22} />
                  <Stop offset="1" stopColor={color} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Path d={area} fill={`url(#${fillId})`} />
              {closeY != null ? (
                <Line
                  stroke={C.faint}
                  strokeDasharray="3 4"
                  strokeWidth={1}
                  x1={0}
                  x2={width}
                  y1={closeY}
                  y2={closeY}
                />
              ) : null}
              <Path d={path} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </Svg>
            {closeY != null && close != null ? (
              <Text
                style={[
                  T.tiny,
                  {
                    backgroundColor: C.card,
                    color: C.sub,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    position: 'absolute',
                    right: 6,
                    top: Math.max(4, closeY - 20),
                  },
                ]}
              >
                Close ${close.toFixed(2)}
              </Text>
            ) : null}
          </>
        ) : (
          <Text style={[T.small, { textAlign: 'center' }]}>No chart for this token yet.</Text>
        )}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={T.small}>48 hours onchain</Text>
        {close != null ? <Text style={T.small}>Dotted line: official close</Text> : null}
      </View>
    </View>
  )
}
