import Ionicons from '@expo/vector-icons/Ionicons'
import React, { useId, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Defs, G, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg'

import { C, F, T } from '@/features/look/ui/yolo'

type WalletVault3DProps = {
  label: string
  seekerVerified: boolean
  realCount: number
  fakeCount: number
  thinCount: number
  realValueText: string
  onDisconnect?: () => void
}

type MetricPillProps = {
  count: number
  label: string
  color: string
  background: string
}

const RETURN_SPRING = {
  damping: 18,
  stiffness: 155,
  mass: 0.75,
}

const WAVE_PATHS = Array.from({ length: 19 }, (_, index) => {
  const y = 40 + index * 5.5
  const offset = index * 0.8

  return [
    `M-20 ${y + 27}`,
    `C65 ${y - 32 + offset} 119 ${y + 57} 195 ${y + 8}`,
    `S305 ${y - 52 + offset} 420 ${y + 10}`,
  ].join(' ')
})

function VaultSurface() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [size, setSize] = useState({ width: 0, height: 0 })
  const metalId = `vaultMetal_${uid}`
  const edgeId = `vaultEdge_${uid}`
  const holoId = `hologram_${uid}`
  const patinaId = `patina_${uid}`
  const brushId = `vaultBrush_${uid}`

  return (
    <View
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout
        if (width > 0 && height > 0) setSize({ width, height })
      }}
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      {size.width > 0 && size.height > 0 ? (
        <Svg width={size.width} height={size.height} viewBox="0 0 380 196" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={metalId} x1="0%" y1="0%" x2="95%" y2="100%">
              <Stop offset="0%" stopColor="#272B30" />
              <Stop offset="24%" stopColor={C.cardHi} />
              <Stop offset="58%" stopColor={C.card} />
              <Stop offset="100%" stopColor={C.bg} />
            </LinearGradient>

            <LinearGradient id={edgeId} x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="28%" stopColor="#FFFFFF" stopOpacity={0.44} />
              <Stop offset="68%" stopColor="#FFFFFF" stopOpacity={0.12} />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>

            <LinearGradient id={holoId} x1="0%" y1="0%" x2="100%" y2="25%">
              <Stop offset="0%" stopColor={C.accent} stopOpacity={0} />
              <Stop offset="38%" stopColor="#9D8AFF" stopOpacity={0.16} />
              <Stop offset="68%" stopColor={C.real} stopOpacity={0.34} />
              <Stop offset="100%" stopColor={C.gold} stopOpacity={0.12} />
            </LinearGradient>

            <LinearGradient id={patinaId} x1="100%" y1="0%" x2="20%" y2="100%">
              <Stop offset="0%" stopColor={C.gold} stopOpacity={0.095} />
              <Stop offset="46%" stopColor={C.real} stopOpacity={0.025} />
              <Stop offset="100%" stopColor={C.bg} stopOpacity={0} />
            </LinearGradient>

            <Pattern id={brushId} width={24} height={7} patternUnits="userSpaceOnUse">
              <Path d="M0 0.5H24M0 3H14M17 3H24M4 5.5H20" stroke="#FFFFFF" strokeWidth={0.45} strokeOpacity={0.045} />
            </Pattern>
          </Defs>

          <Rect width={380} height={196} fill={`url(#${metalId})`} />
          <Rect width={380} height={196} fill={`url(#${brushId})`} />
          <Rect width={380} height={196} fill={`url(#${patinaId})`} />

          <G opacity={0.7}>
            {WAVE_PATHS.map((path, index) => (
              <Path
                key={index}
                d={path}
                fill="none"
                stroke={`url(#${holoId})`}
                strokeWidth={index % 5 === 0 ? 0.95 : 0.5}
              />
            ))}
          </G>

          <Path d="M18 1H362" stroke={`url(#${edgeId})`} strokeWidth={1.4} />
          <Path d="M20 193H360" stroke="#000000" strokeOpacity={0.6} strokeWidth={1.2} />
        </Svg>
      ) : null}
    </View>
  )
}

function MetallicGlare() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const glareId = `glare_${uid}`

  return (
    <Svg width="100%" height="100%" viewBox="0 0 220 240">
      <Defs>
        <LinearGradient id={glareId} x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="32%" stopColor="#FFFFFF" stopOpacity={0.035} />
          <Stop offset="49%" stopColor="#FFFFFF" stopOpacity={0.19} />
          <Stop offset="53%" stopColor="#FFFFFF" stopOpacity={0.075} />
          <Stop offset="72%" stopColor="#FFFFFF" stopOpacity={0.02} />
          <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <G transform="translate(55 0) skewX(-23)">
        <Rect width={210} height={240} fill={`url(#${glareId})`} />
        <Path d="M103 0V240" stroke="#FFFFFF" strokeWidth={0.8} strokeOpacity={0.13} />
      </G>
    </Svg>
  )
}

function SeekerChip({ verified }: { verified: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const chipMetalId = `chipMetal_${uid}`
  const chipInsetId = `chipInset_${uid}`
  const diamondId = `diamond_${uid}`
  const highlight = verified ? C.gold : '#BAC1CA'
  const shadow = verified ? '#77521F' : '#414952'
  const core = verified ? C.real : C.sub

  return (
    <Svg width={59} height={48} viewBox="0 0 64 52">
      <Defs>
        <LinearGradient id={chipMetalId} x1="0%" y1="0%" x2="90%" y2="100%">
          <Stop offset="0%" stopColor={shadow} />
          <Stop offset="25%" stopColor={highlight} />
          <Stop offset="48%" stopColor="#F5F1DF" />
          <Stop offset="67%" stopColor={highlight} />
          <Stop offset="100%" stopColor={shadow} />
        </LinearGradient>

        <LinearGradient id={chipInsetId} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#080A0C" />
          <Stop offset="100%" stopColor="#292D32" />
        </LinearGradient>

        <LinearGradient id={diamondId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="45%" stopColor={core} />
          <Stop offset="100%" stopColor={highlight} />
        </LinearGradient>
      </Defs>

      <Rect x={3} y={5} width={58} height={44} rx={10} fill="#000000" opacity={0.7} />
      <Rect
        x={3}
        y={3}
        width={58}
        height={44}
        rx={10}
        fill={`url(#${chipMetalId})`}
        stroke={highlight}
        strokeWidth={0.8}
      />
      <Rect
        x={5}
        y={5}
        width={54}
        height={40}
        rx={8}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.38}
        strokeWidth={0.6}
      />

      <Path
        d="M3 17H17L22 12V3M3 33H17L22 38V47 M61 17H47L42 12V3M61 33H47L42 38V47 M3 25H16M48 25H61"
        stroke={shadow}
        strokeWidth={1.3}
        fill="none"
      />

      <Rect
        x={16}
        y={9}
        width={32}
        height={32}
        rx={7}
        fill={`url(#${chipInsetId})`}
        stroke={shadow}
        strokeWidth={1.5}
      />

      <Path
        d="M32 12L44 25L32 38L20 25Z"
        fill="none"
        stroke={`url(#${diamondId})`}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path d="M32 16L38 25L32 34L26 25Z" fill={`url(#${diamondId})`} opacity={0.95} />
      <Path d="M32 16V34L26 25Z" fill="#FFFFFF" opacity={0.35} />
      <Path d="M20 25H26M38 25H44" stroke={core} strokeWidth={1} />
    </Svg>
  )
}

function MetricPill({ count, label, color, background }: MetricPillProps) {
  return (
    <View accessible accessibilityLabel={`${count} ${label}`} style={[styles.metric, { backgroundColor: background }]}>
      <View style={[styles.metricDot, { backgroundColor: color }]} />
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[styles.metricText, { color }]}>
        <Text style={styles.metricCount}>{count}</Text> {label}
      </Text>
    </View>
  )
}

export function WalletVault3D({
  label,
  seekerVerified,
  realCount,
  fakeCount,
  thinCount,
  realValueText,
  onDisconnect,
}: WalletVault3DProps) {
  const tiltX = useSharedValue(0)
  const tiltY = useSharedValue(0)
  const engagement = useSharedValue(0)
  const glarePosition = useSharedValue(0)

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .maxPointers(1)
    .onStart(() => {
      engagement.value = withTiming(1, { duration: 130 })
    })
    .onUpdate((event) => {
      tiltY.value = interpolate(event.translationX, [-145, 0, 145], [-13, 0, 13], Extrapolation.CLAMP)
      tiltX.value = interpolate(event.translationY, [-90, 0, 90], [8, 0, -8], Extrapolation.CLAMP)
      glarePosition.value = interpolate(event.translationX, [-150, 0, 150], [-1, 0, 1], Extrapolation.CLAMP)
    })
    .onFinalize(() => {
      tiltX.value = withSpring(0, RETURN_SPRING)
      tiltY.value = withSpring(0, RETURN_SPRING)
      glarePosition.value = withSpring(0, RETURN_SPRING)
      engagement.value = withTiming(0, { duration: 320 })
    })

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateX: `${tiltX.value}deg` },
      { rotateY: `${tiltY.value}deg` },
      { scale: 1 + engagement.value * 0.012 },
    ],
  }))

  const glareStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + engagement.value * 0.75,
    transform: [{ translateX: glarePosition.value * 200 }, { translateY: tiltX.value * 1.5 }],
  }))

  const chipStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tiltY.value * 0.32 }, { translateY: -tiltX.value * 0.32 }],
  }))

  const foregroundStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tiltY.value * 0.15 }, { translateY: -tiltX.value * 0.15 }],
  }))

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.shell, cardStyle]}>
        <View style={styles.card}>
          <VaultSurface />
          <View pointerEvents="none" style={styles.bevel} />

          <Animated.View pointerEvents="none" style={[styles.glare, glareStyle]}>
            <MetallicGlare />
          </Animated.View>

          <Animated.View style={[styles.foreground, foregroundStyle]}>
            <View style={styles.header}>
              <View style={styles.identity}>
                <Text numberOfLines={1} ellipsizeMode="middle" style={styles.walletLabel}>
                  {label}
                </Text>

                {seekerVerified ? (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="shield-checkmark" size={12} color={C.real} />
                    <Text style={styles.verifiedText}>Seeker Verified</Text>
                  </View>
                ) : (
                  <Text style={styles.walletCaption}>SOLANA WALLET</Text>
                )}
              </View>

              <Animated.View pointerEvents="none" style={[styles.chip, chipStyle]}>
                <SeekerChip verified={seekerVerified} />
              </Animated.View>
            </View>

            <View style={styles.balanceRow}>
              <View style={styles.balance}>
                <Text style={styles.balanceCaption}>REAL VALUE</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={styles.value}>
                  {realValueText}
                </Text>
              </View>

              {onDisconnect && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Disconnect wallet"
                  hitSlop={7}
                  onPress={onDisconnect}
                  style={({ pressed }) => [styles.disconnect, pressed && styles.disconnectPressed]}
                >
                  <Ionicons name="power-outline" size={13} color={C.sub} />
                  <Text style={styles.disconnectText}>Disconnect</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.metrics}>
              <MetricPill count={realCount} label="real" color={C.real} background={C.realDim} />
              <MetricPill
                count={fakeCount}
                label="fake"
                color={fakeCount > 0 ? C.fake : C.sub}
                background={fakeCount > 0 ? C.fakeDim : C.seg}
              />
              <MetricPill
                count={thinCount}
                label="thin exit"
                color={thinCount > 0 ? C.warn : C.sub}
                background={thinCount > 0 ? C.warnDim : C.seg}
              />
            </View>
          </Animated.View>
        </View>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  shell: {
    width: '100%',
    borderRadius: 23,
    backgroundColor: C.bgElevated,
    shadowColor: '#000000',
    shadowOpacity: 0.52,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 8,
  },
  card: {
    minHeight: 196,
    overflow: 'hidden',
    borderRadius: 23,
    borderWidth: 1,
    borderColor: C.lineHi,
    backgroundColor: C.card,
  },
  bevel: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.09)',
    borderTopColor: 'rgba(255,255,255,0.18)',
    borderBottomColor: 'rgba(0,0,0,0.8)',
  },
  glare: {
    position: 'absolute',
    width: 220,
    height: 240,
    top: -22,
    left: '50%',
    marginLeft: -110,
  },
  foreground: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    justifyContent: 'space-between',
    gap: 13,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
    gap: 5,
  },
  walletLabel: {
    ...T.bodyInk,
    maxWidth: '100%',
    color: C.ink,
    fontFamily: F.medium,
    fontSize: 17,
    lineHeight: 21,
    letterSpacing: -0.35,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: C.goldDim,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.gold,
  },
  verifiedText: {
    ...T.tiny,
    color: C.gold,
    fontFamily: F.medium,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.15,
  },
  walletCaption: {
    ...T.tiny,
    color: C.sub,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 1.5,
  },
  chip: {
    width: 59,
    height: 48,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.45,
    shadowRadius: 4,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  balance: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  balanceCaption: {
    ...T.tiny,
    fontFamily: F.medium,
    fontSize: 9,
    lineHeight: 12,
    color: C.sub,
    letterSpacing: 1.65,
  },
  value: {
    ...T.big,
    fontFamily: F.medium,
    color: C.ink,
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: -1.3,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  disconnect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.lineHi,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  disconnectPressed: {
    opacity: 0.65,
    backgroundColor: C.seg,
  },
  disconnectText: {
    ...T.small,
    fontFamily: F.medium,
    color: C.sub,
    fontSize: 11,
    lineHeight: 15,
  },
  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metric: {
    flexShrink: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  metricDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  metricText: {
    ...T.small,
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 14,
    fontFamily: F.regular,
    fontVariant: ['tabular-nums'],
  },
  metricCount: {
    fontFamily: F.medium,
    fontVariant: ['tabular-nums'],
  },
})
