import { useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import Svg, { Line, Path } from 'react-native-svg'

import type { StockChart } from '@/features/look/look-types'
import { C, T } from '@/features/look/ui/yolo'

const HEIGHT = 170

/** The token's last 48 hours in the stock's dollars, with the official close as a dotted line. */
export function LookUiChart({ chart, color, loading }: { chart?: StockChart; color: string; loading?: boolean }) {
  const [width, setWidth] = useState(0)
  const points = chart?.points ?? []
  const close = chart?.officialClose ?? null

  let path = ''
  let closeY: number | null = null
  if (width > 0 && points.length > 1) {
    const ys = points.map((p) => p.price).concat(close != null ? [close] : [])
    const lo = Math.min(...ys)
    const hi = Math.max(...ys)
    const y = (v: number) => 6 + (HEIGHT - 12) * (hi === lo ? 0.5 : 1 - (v - lo) / (hi - lo))
    path = points
      .map((p, i) => `${i ? 'L' : 'M'}${((i * width) / (points.length - 1)).toFixed(1)} ${y(p.price).toFixed(1)}`)
      .join(' ')
    if (close != null) closeY = y(close)
  }

  return (
    <View style={{ gap: 8 }}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT, justifyContent: 'center' }}>
        {loading ? (
          <ActivityIndicator color={C.faint} />
        ) : path ? (
          <>
            <Svg accessibilityLabel={`${chart?.symbol} over the last 48 hours`} height={HEIGHT} width={width}>
              {closeY != null ? (
                <Line
                  stroke="#9A9CA3"
                  strokeDasharray="2 4"
                  strokeWidth={1}
                  x1={0}
                  x2={width}
                  y1={closeY}
                  y2={closeY}
                />
              ) : null}
              <Path
                d={path}
                fill="none"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
              />
            </Svg>
            {closeY != null && close != null ? (
              <Text
                style={[
                  T.tiny,
                  {
                    backgroundColor: C.bg,
                    paddingLeft: 6,
                    position: 'absolute',
                    right: 0,
                    top: Math.max(0, closeY - 18),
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
