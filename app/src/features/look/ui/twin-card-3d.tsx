import React, { useEffect, useId, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Defs, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg'

import { C, F, T } from '@/features/look/ui/yolo'

type TwinCard3DProps = {
  symbol: string
  name: string
  shortMint: string
  isReal: boolean
  revealed: boolean
  selected: boolean
  disabled: boolean
  onPress(): void
}

const FLIP_SPRING = {
  damping: 17,
  stiffness: 155,
  mass: 0.85,
  overshootClamping: false,
}

const POP_SPRING = {
  damping: 13,
  stiffness: 250,
  mass: 0.65,
}

function ObsidianSurface({ tint }: { tint?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [size, setSize] = useState({ width: 0, height: 0 })
  const metalId = `metal_${uid}`
  const polishId = `polish_${uid}`
  const bloomId = `bloom_${uid}`
  const brushId = `brush_${uid}`
  const engravingId = `engraving_${uid}`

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
        <Svg width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id={metalId} x1="0%" y1="0%" x2="90%" y2="100%">
              <Stop offset="0%" stopColor={C.cardHi} />
              <Stop offset="42%" stopColor={C.card} />
              <Stop offset="100%" stopColor={C.bg} />
            </LinearGradient>

            <LinearGradient id={polishId} x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="40%" stopColor="#FFFFFF" stopOpacity={0.38} />
              <Stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.09} />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>

            <LinearGradient id={bloomId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={tint ?? '#FFFFFF'} stopOpacity={tint ? 0.2 : 0.04} />
              <Stop offset="100%" stopColor={tint ?? '#FFFFFF'} stopOpacity={0} />
            </LinearGradient>

            <Pattern id={brushId} width={12} height={6} patternUnits="userSpaceOnUse">
              <Path d="M0 0.5H12 M0 3.5H7 M9 3.5H12" stroke="#FFFFFF" strokeOpacity={0.04} strokeWidth={0.55} />
            </Pattern>

            <Pattern id={engravingId} width={18} height={18} patternUnits="userSpaceOnUse">
              <Path d="M0 9L9 0M9 18L18 9" stroke={tint ?? C.ink} strokeOpacity={0.06} strokeWidth={0.6} />
            </Pattern>
          </Defs>

          <Rect width={size.width} height={size.height} fill={`url(#${metalId})`} />
          <Rect width={size.width} height={size.height} fill={`url(#${brushId})`} />
          <Rect width={size.width} height={size.height} fill={`url(#${engravingId})`} />
          <Rect width={size.width} height={size.height} fill={`url(#${bloomId})`} />
          <Rect x={size.width * 0.05} width={size.width * 0.9} height={1.2} fill={`url(#${polishId})`} />
        </Svg>
      ) : null}
    </View>
  )
}

function AuthenticityCrest({ isReal }: { isReal: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const crestId = `crest_${uid}`
  const color = isReal ? C.real : C.fake

  return (
    <Svg width={52} height={52} viewBox="0 0 56 56">
      <Defs>
        <LinearGradient id={crestId} x1="0%" y1="0%" x2="85%" y2="100%">
          <Stop offset="0%" stopColor={color} stopOpacity={0.32} />
          <Stop offset="100%" stopColor={color} stopOpacity={0.04} />
        </LinearGradient>
      </Defs>

      <Path
        d="M28 3L48 11V26C48 38 39 48 28 53C17 48 8 38 8 26V11Z"
        fill={`url(#${crestId})`}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M28 7L44 13.5V26C44 36 37 44 28 48.5C19 44 12 36 12 26V13.5Z"
        fill="none"
        stroke={color}
        strokeOpacity={0.4}
        strokeWidth={0.8}
      />
      <Path d="M9 11.5L28 4L47 11.5" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1} />

      {isReal ? (
        <Path
          d="M18.5 27L25 33.5L38 20.5"
          fill="none"
          stroke={color}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <Path d="M28 16V29M28 35V36" fill="none" stroke={color} strokeWidth={3.8} strokeLinecap="round" />
      )}
    </Svg>
  )
}

function TokenIdentity({ symbol, name, shortMint }: Pick<TwinCard3DProps, 'symbol' | 'name' | 'shortMint'>) {
  return (
    <View style={styles.identity}>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65} style={styles.symbol}>
        {symbol}
      </Text>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      <View style={styles.mintPlate}>
        <Text numberOfLines={1} ellipsizeMode="middle" style={styles.mint}>
          {shortMint}
        </Text>
      </View>
    </View>
  )
}

export function TwinCard3D({
  symbol,
  name,
  shortMint,
  isReal,
  revealed,
  selected,
  disabled,
  onPress,
}: TwinCard3DProps) {
  const rotation = useSharedValue(revealed ? 180 : 0)
  const pop = useSharedValue(1)
  const selection = useSharedValue(selected ? 1 : 0)

  useEffect(() => {
    if (revealed) {
      rotation.value = withSequence(withTiming(-7, { duration: 85 }), withSpring(180, FLIP_SPRING))
      pop.value = withSequence(
        withTiming(0.965, { duration: 85 }),
        withSpring(1.045, POP_SPRING),
        withSpring(1, POP_SPRING),
      )
    } else {
      rotation.value = withSpring(0, FLIP_SPRING)
      pop.value = withSpring(1, POP_SPRING)
    }
  }, [revealed, rotation, pop])

  useEffect(() => {
    selection.value = withSpring(selected && !revealed ? 1 : 0, POP_SPRING)
  }, [selected, revealed, selection])

  const shellStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(selection.value, [0, 1], [0, -3]) },
      { scale: pop.value * (1 + selection.value * 0.012) },
    ],
  }))

  const frontStyle = useAnimatedStyle(() => ({
    opacity: rotation.value < 90 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateY: `${rotation.value}deg` }],
  }))

  const backStyle = useAnimatedStyle(() => ({
    opacity: rotation.value >= 90 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateY: `${rotation.value - 180}deg` }],
  }))

  const resultColor = isReal ? C.real : C.fake
  const locked = disabled || revealed
  const identity = { symbol, name, shortMint }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[symbol, name, shortMint, revealed ? (isReal ? 'Official' : 'Fake') : '']
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ selected, disabled: locked }}
      accessibilityHint={revealed ? undefined : 'Choose this token'}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        pressed && styles.pressed,
        disabled && !revealed && !selected && styles.muted,
      ]}
    >
      <Animated.View style={[styles.shell, shellStyle]}>
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.face, { borderColor: selected ? C.accent : C.lineHi }, frontStyle]}
        >
          <ObsidianSurface tint={selected ? C.accent : undefined} />
          <View style={styles.innerBevel} />

          <View style={styles.topRow}>
            <View style={styles.ridges}>
              {[0, 1, 2, 3].map((index) => (
                <View key={index} style={styles.ridge} />
              ))}
            </View>

            <View style={[styles.selector, { borderColor: selected ? C.accent : C.faint }]}>
              {selected && <View style={styles.selectorCore} />}
            </View>
          </View>

          <View style={styles.frontCenter}>
            <TokenIdentity {...identity} />
          </View>

          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={[styles.caption, { color: selected ? C.accent : C.sub }]}>
              {selected ? 'SELECTED' : 'TAP TO PICK'}
            </Text>
            <View style={styles.footerLine} />
          </View>
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.face, styles.resultFace, { borderColor: resultColor, shadowColor: resultColor }, backStyle]}
        >
          <ObsidianSurface tint={resultColor} />
          <View style={styles.innerBevel} />

          <View style={styles.crest}>
            <AuthenticityCrest isReal={isReal} />
          </View>

          <Text style={[styles.result, { color: resultColor }]}>{isReal ? 'OFFICIAL' : 'FAKE'}</Text>

          <View style={[styles.resultDivider, { backgroundColor: resultColor }]} />

          <TokenIdentity {...identity} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    height: 214,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.98 }],
  },
  muted: {
    opacity: 0.6,
  },
  shell: {
    flex: 1,
    borderRadius: 19,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  face: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    borderRadius: 19,
    borderWidth: 1,
    backgroundColor: C.card,
    paddingHorizontal: 13,
    paddingVertical: 15,
  },
  innerBevel: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.075)',
    borderBottomColor: 'rgba(0,0,0,0.65)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ridges: {
    flexDirection: 'row',
    gap: 3,
    transform: [{ skewX: '-22deg' }],
  },
  ridge: {
    width: 3,
    height: 10,
    borderRadius: 1,
    backgroundColor: C.lineHi,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  selector: {
    width: 18,
    height: 18,
    borderWidth: 1.2,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.bg,
  },
  selectorCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.accent,
  },
  frontCenter: {
    flex: 1,
    justifyContent: 'center',
  },
  identity: {
    width: '100%',
    alignItems: 'center',
    gap: 5,
  },
  symbol: {
    ...T.h1,
    width: '100%',
    textAlign: 'center',
    fontFamily: F.medium,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.8,
    color: C.ink,
  },
  name: {
    ...T.small,
    maxWidth: '100%',
    color: C.sub,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
  },
  mintPlate: {
    maxWidth: '100%',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.line,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  mint: {
    ...T.mono,
    color: C.sub,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.25,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  footerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.lineHi,
  },
  caption: {
    ...T.tiny,
    fontFamily: F.medium,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.1,
  },
  resultFace: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  crest: {
    marginBottom: 3,
  },
  result: {
    ...T.label,
    fontFamily: F.medium,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 2,
  },
  resultDivider: {
    width: 30,
    height: 1,
    opacity: 0.38,
    marginVertical: 9,
  },
})
