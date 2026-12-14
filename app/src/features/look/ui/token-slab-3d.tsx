import { useId } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg'
import Ionicons from '@expo/vector-icons/Ionicons'
import { C, F, TONE } from './yolo'

type Verdict = 'REAL' | 'IMPOSTOR' | 'UNVERIFIED' | 'NOT_A_STOCK' | 'NOT_FOUND'

type TokenSlabProps = {
  verdict: Verdict
  statusText?: string
  headline: string
  symbol?: string
  name?: string
  issuerName?: string
  mint?: string
  saved?: boolean
  priceText?: string
  gapText?: string
  gapPositive?: boolean
  suffixTrick?: string
}

type Metal = {
  accent: string
  bright: string
  light: string
  top: string
  middle: string
  bottom: string
  edge: string
  rim: string
  inset: string
  badge: string
  badgeBorder: string
  shadow: string
}

const EMERALD: Metal = {
  accent: '#29D9A3',
  bright: '#B4FFE5',
  light: '#77BCAE',
  top: '#244B47',
  middle: '#112A2C',
  bottom: '#0B171F',
  edge: '#142D2D',
  rim: '#457B72',
  inset: '#081B1C',
  badge: '#103A31',
  badgeBorder: '#286958',
  shadow: '#031710',
}

const CRIMSON: Metal = {
  accent: '#FF647E',
  bright: '#FFD0D8',
  light: '#C58D9A',
  top: '#502432',
  middle: '#2B1723',
  bottom: '#160F19',
  edge: '#311823',
  rim: '#834051',
  inset: '#220E17',
  badge: '#461A2B',
  badgeBorder: '#813044',
  shadow: '#20040D',
}

const AMBER: Metal = {
  accent: '#F6B74B',
  bright: '#FFE5AA',
  light: '#C4A478',
  top: '#473A28',
  middle: '#29241D',
  bottom: '#17171A',
  edge: '#30271C',
  rim: '#79613C',
  inset: '#211A10',
  badge: '#3D2C15',
  badgeBorder: '#725022',
  shadow: '#1E1204',
}

const SLATE: Metal = {
  accent: '#A2B5CF',
  bright: '#E7EFFC',
  light: '#91A3BA',
  top: '#2A384C',
  middle: '#182232',
  bottom: '#0F1520',
  edge: '#1A2434',
  rim: '#455875',
  inset: '#0C131E',
  badge: '#202C40',
  badgeBorder: '#384C69',
  shadow: '#030810',
}

const METALS: Record<Verdict, Metal> = {
  REAL: EMERALD,
  IMPOSTOR: CRIMSON,
  UNVERIFIED: AMBER,
  NOT_A_STOCK: SLATE,
  NOT_FOUND: SLATE,
}

const SPRING = {
  damping: 19,
  stiffness: 175,
  mass: 0.85,
}

function makeGuilloche(radius: number, amplitude: number, petals: number, phase: number): string {
  const points: string[] = []
  const samples = 240

  for (let index = 0; index <= samples; index += 1) {
    const theta = (index / samples) * Math.PI * 2
    const distance = radius + Math.sin(theta * petals + phase) * amplitude
    const x = 261 + Math.cos(theta) * distance
    const y = 96 + Math.sin(theta) * distance

    points.push(`${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`)
  }

  return `${points.join(' ')} Z`
}

const GUILLOCHE = Array.from({ length: 13 }, (_, index) =>
  makeGuilloche(39 + index * 2.9, 5.5 + (index % 3) * 1.2, 16, index * 0.5),
)

const BRUSH_LINES = Array.from({ length: 63 }, (_, index) => ({
  y: index * 3.4 + 1,
  x: (index * 37) % 31,
  opacity: 0.018 + (index % 5) * 0.006,
}))

const SEAL_TEETH = Array.from({ length: 36 }, (_, index) => {
  const theta = (index / 36) * Math.PI * 2

  return {
    x1: 40 + Math.cos(theta) * 29,
    y1: 40 + Math.sin(theta) * 29,
    x2: 40 + Math.cos(theta) * 32,
    y2: 40 + Math.sin(theta) * 32,
  }
})

function shortMint(mint: string): string {
  if (mint.length <= 17) {
    return mint
  }
  return `${mint.slice(0, 7)}â€¦${mint.slice(-7)}`
}

function SlabSurface({ metal, impostor }: { metal: Metal; impostor: boolean }) {
  const prefix = `slab${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const paint = (name: string) => `url(#${prefix}${name})`

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 340 215"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id={`${prefix}face`} x1="0" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor={metal.top} />
          <Stop offset="0.35" stopColor={metal.middle} />
          <Stop offset="0.82" stopColor={metal.bottom} />
          <Stop offset="1" stopColor={metal.edge} />
        </LinearGradient>

        <LinearGradient id={`${prefix}bevel`} x1="0" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor={metal.bright} stopOpacity="0.84" />
          <Stop offset="0.22" stopColor={metal.light} stopOpacity="0.48" />
          <Stop offset="0.48" stopColor={metal.rim} stopOpacity="0.24" />
          <Stop offset="0.77" stopColor={metal.rim} stopOpacity="0.76" />
          <Stop offset="1" stopColor={metal.bright} stopOpacity="0.47" />
        </LinearGradient>

        <LinearGradient id={`${prefix}holo`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={metal.accent} stopOpacity="0.12" />
          <Stop offset="0.32" stopColor={metal.bright} stopOpacity="0.58" />
          <Stop offset="0.56" stopColor={metal.accent} stopOpacity="0.75" />
          <Stop offset="0.8" stopColor={metal.light} stopOpacity="0.33" />
          <Stop offset="1" stopColor={metal.accent} stopOpacity="0.08" />
        </LinearGradient>

        <LinearGradient id={`${prefix}topLight`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="0.2" stopColor="#FFFFFF" stopOpacity="0.65" />
          <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0.08" />
          <Stop offset="0.9" stopColor="#FFFFFF" stopOpacity="0.36" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>

        <RadialGradient id={`${prefix}bloom`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={metal.accent} stopOpacity="0.2" />
          <Stop offset="1" stopColor={metal.accent} stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Rect width="340" height="215" rx="21" fill={paint('face')} />

      <Circle cx="272" cy="89" r="103" fill={paint('bloom')} />

      <G>
        {BRUSH_LINES.map((line, index) => (
          <Path
            key={index}
            d={`M${line.x - 32} ${line.y} H${350 - line.x / 2}`}
            stroke={index % 3 === 0 ? '#000000' : '#FFFFFF'}
            strokeWidth={index % 4 === 0 ? 0.8 : 0.45}
            strokeOpacity={line.opacity}
          />
        ))}
      </G>

      {impostor ? (
        <G opacity="0.075">
          {Array.from({ length: 48 }, (_, index) => (
            <Path key={index} d={`M${index * 11 - 100} 215 l150 -215`} stroke="#FFA3B4" strokeWidth="3" />
          ))}
        </G>
      ) : null}

      <G opacity="0.43">
        {GUILLOCHE.map((path, index) => (
          <Path key={index} d={path} stroke={paint('holo')} strokeWidth={index % 3 === 0 ? 0.85 : 0.55} fill="none" />
        ))}

        <Circle
          cx="261"
          cy="96"
          r="78"
          stroke={metal.light}
          strokeOpacity="0.3"
          strokeWidth="0.7"
          strokeDasharray="1 4"
          fill="none"
        />
      </G>

      <Path d="M0 0 H190 L63 215 H0 Z" fill="#FFFFFF" fillOpacity="0.015" />

      <Rect
        x="0.8"
        y="0.8"
        width="338.4"
        height="213.4"
        rx="20.2"
        stroke={paint('bevel')}
        strokeWidth="1.6"
        fill="none"
      />

      <Rect
        x="4.5"
        y="4.5"
        width="331"
        height="206"
        rx="17"
        stroke={metal.light}
        strokeOpacity="0.2"
        strokeWidth="0.65"
        fill="none"
      />

      <Path d="M20 1.4 H320" stroke={paint('topLight')} strokeWidth="1.2" />

      <Path d="M20 212 H320" stroke="#000000" strokeOpacity="0.5" strokeWidth="1.3" />

      <Path
        d="M10 31 V23 Q10 10 23 10 H31 M309 10 H317 Q330 10 330 23 V31"
        stroke={metal.bright}
        strokeWidth="0.8"
        strokeOpacity="0.35"
        fill="none"
      />
    </Svg>
  )
}

function MetallicGlare() {
  const id = `glare${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <Svg width="100%" height="100%" viewBox="0 0 340 215" preserveAspectRatio="none" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#E7F5FF" stopOpacity="0" />
          <Stop offset="0.29" stopColor="#E7F5FF" stopOpacity="0.035" />
          <Stop offset="0.48" stopColor="#FFFFFF" stopOpacity="0.16" />
          <Stop offset="0.52" stopColor="#FFFFFF" stopOpacity="0.22" />
          <Stop offset="0.62" stopColor="#FFFFFF" stopOpacity="0.055" />
          <Stop offset="1" stopColor="#E7F5FF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      <Path d="M144 -30 H280 L124 245 H-12 Z" fill={`url(#${id})`} />
    </Svg>
  )
}

function EmbossedSeal({ verdict, metal }: { verdict: Verdict; metal: Metal }) {
  const prefix = `seal${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const paint = (name: string) => `url(#${prefix}${name})`

  const real = verdict === 'REAL'
  const impostor = verdict === 'IMPOSTOR'
  const unknown = verdict === 'UNVERIFIED'

  return (
    <Svg width={73} height={73} viewBox="0 0 80 80" pointerEvents="none">
      <Defs>
        <LinearGradient id={`${prefix}outer`} x1="0" y1="0" x2="0.85" y2="1">
          <Stop offset="0" stopColor={metal.bright} />
          <Stop offset="0.19" stopColor={metal.light} />
          <Stop offset="0.39" stopColor={metal.rim} />
          <Stop offset="0.59" stopColor={metal.inset} />
          <Stop offset="0.82" stopColor={metal.light} />
          <Stop offset="1" stopColor={metal.rim} />
        </LinearGradient>

        <LinearGradient id={`${prefix}inner`} x1="0" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor={metal.top} />
          <Stop offset="0.55" stopColor={metal.middle} />
          <Stop offset="1" stopColor={metal.inset} />
        </LinearGradient>

        <LinearGradient id={`${prefix}symbol`} x1="0" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor={metal.bright} />
          <Stop offset="0.49" stopColor={metal.accent} />
          <Stop offset="1" stopColor={metal.light} />
        </LinearGradient>
      </Defs>

      <Circle cx="40" cy="43" r="35" fill="#000000" fillOpacity="0.4" />
      <Circle cx="40" cy="42" r="34" fill={metal.inset} />

      <Circle
        cx="40"
        cy="40"
        r="34"
        fill={paint('outer')}
        stroke={metal.bright}
        strokeOpacity="0.42"
        strokeWidth="0.8"
      />

      <Circle cx="40" cy="40" r="32" fill={paint('inner')} />

      {SEAL_TEETH.map((tooth, index) => (
        <Path
          key={index}
          d={`M${tooth.x1} ${tooth.y1} L${tooth.x2} ${tooth.y2}`}
          stroke={index % 2 === 0 ? metal.bright : metal.light}
          strokeOpacity={index % 3 === 0 ? 0.8 : 0.35}
          strokeWidth="0.9"
        />
      ))}

      <Circle cx="40" cy="40" r="27" fill={metal.inset} stroke={metal.rim} strokeWidth="1.4" />

      <Polygon
        points="40,15 61,27 61,52 40,65 19,52 19,27"
        fill={paint('inner')}
        stroke={paint('outer')}
        strokeWidth="1.6"
      />

      <Path d="M40 15 L61 27 L40 39 L19 27 Z" fill={metal.bright} fillOpacity="0.08" />

      <Path d="M40 39 L61 27 V52 L40 65 Z" fill={metal.accent} fillOpacity="0.09" />

      <Path d="M19 27 L40 39 V65 L19 52 Z" fill="#000000" fillOpacity="0.12" />

      {real ? (
        <>
          <Path
            d="M28 42 L36 50 L53 33"
            stroke="#000000"
            strokeOpacity="0.6"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Path
            d="M28 40 L36 48 L53 31"
            stroke={paint('symbol')}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      ) : impostor ? (
        <>
          <Path
            d="M40 27 L54 51 H26 Z"
            fill={metal.inset}
            stroke={paint('symbol')}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <Path d="M40 35 V42" stroke={metal.bright} strokeWidth="3" strokeLinecap="round" />
          <Circle cx="40" cy="46.5" r="1.6" fill={metal.bright} />
        </>
      ) : unknown ? (
        <>
          <Path
            d="M33 34 C33 25 48 25 48 34 C48 40 40 40 40 45"
            stroke={paint('symbol')}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx="40" cy="51" r="2" fill={metal.bright} />
        </>
      ) : (
        <Path d="M29 40 H51" stroke={paint('symbol')} strokeWidth="4.5" strokeLinecap="round" />
      )}

      <Path
        d="M12 24 A33 33 0 0 1 55 11"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  )
}

function SignedBadge() {
  return (
    <View style={styles.signed}>
      <Ionicons name="key-outline" size={11} color={C.gold} />
      <Text numberOfLines={1} style={styles.signedText}>
        SIGNED Â· ED25519
      </Text>
    </View>
  )
}

export function TokenSlab3D({
  verdict,
  statusText,
  headline,
  symbol,
  name,
  issuerName,
  mint,
  saved = false,
  priceText,
  gapText,
  gapPositive,
  suffixTrick,
}: TokenSlabProps) {
  const metal = METALS[verdict]
  const tone = TONE[verdict]
  const real = verdict === 'REAL'
  const impostor = verdict === 'IMPOSTOR'
  const signed = real && saved
  const reducedMotion = useReducedMotion()

  const rotateX = useSharedValue(0)
  const rotateY = useSharedValue(0)
  const glareX = useSharedValue(0)

  const pan = Gesture.Pan()
    .enabled(!reducedMotion)
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onBegin(() => {
      cancelAnimation(rotateX)
      cancelAnimation(rotateY)
      cancelAnimation(glareX)
    })
    .onUpdate((event) => {
      rotateX.value = Math.max(-9, Math.min(9, -event.translationY * 0.12))
      rotateY.value = Math.max(-15, Math.min(15, event.translationX * 0.11))
      glareX.value = Math.max(-160, Math.min(160, event.translationX * 1.15))
    })
    .onFinalize(() => {
      rotateX.value = withSpring(0, SPRING)
      rotateY.value = withSpring(0, SPRING)
      glareX.value = withSpring(0, SPRING)
    })

  const slabAnimation = useAnimatedStyle(() => ({
    transform: [{ perspective: 1050 }, { rotateX: `${rotateX.value}deg` }, { rotateY: `${rotateY.value}deg` }],
  }))

  const glareAnimation = useAnimatedStyle(() => ({
    opacity: 0.42 + Math.min(0.48, Math.abs(glareX.value) / 300),
    transform: [{ translateX: glareX.value }],
  }))

  const sealAnimation = useAnimatedStyle(() => ({
    transform: [{ translateX: rotateY.value * 0.24 }, { translateY: -rotateX.value * 0.2 }],
  }))

  const status = statusText ?? tone.label
  const identity = issuerName ?? name
  const hasPrice = real && Boolean(priceText || gapText)
  const hasSuffix = impostor && Boolean(suffixTrick)
  const hasFooter = Boolean(mint || hasPrice || hasSuffix)

  const gapColor = gapPositive === undefined ? C.sub : gapPositive ? '#62E8B7' : '#FF8198'

  return (
    <GestureDetector gesture={pan}>
      <Animated.View collapsable={false} style={[styles.wrapper, { shadowColor: metal.shadow }, slabAnimation]}>
        <View
          pointerEvents="none"
          style={[
            styles.extrusion,
            {
              backgroundColor: metal.inset,
              borderColor: metal.rim,
            },
          ]}
        />

        <View
          pointerEvents="none"
          style={[
            styles.lowerEdge,
            {
              backgroundColor: metal.edge,
              borderBottomColor: metal.light,
            },
          ]}
        >
          {Array.from({ length: 37 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.edgeGroove,
                {
                  backgroundColor: index % 2 === 0 ? metal.light : metal.inset,
                },
              ]}
            />
          ))}
        </View>

        <View style={[styles.face, { backgroundColor: metal.bottom }]}>
          <SlabSurface metal={metal} impostor={impostor} />

          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, glareAnimation]}>
            <MetallicGlare />
          </Animated.View>

          <View style={styles.content}>
            <View style={styles.topRow}>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: metal.badge,
                    borderColor: metal.badgeBorder,
                  },
                ]}
              >
                <Ionicons name={tone.icon} size={14} color={metal.accent} />
                <Text numberOfLines={1} style={[styles.statusText, { color: metal.bright }]}>
                  {status}
                </Text>
              </View>

              {signed ? <SignedBadge /> : null}
            </View>

            <View style={styles.mainRow}>
              <View style={styles.identity}>
                {symbol ? (
                  <Text numberOfLines={1} style={[styles.symbol, { color: metal.accent }]}>
                    {symbol}
                  </Text>
                ) : null}

                <Text style={styles.headline}>{headline}</Text>

                {identity ? (
                  <Text numberOfLines={1} style={styles.issuer}>
                    {identity}
                  </Text>
                ) : null}

                {issuerName && name && issuerName !== name ? (
                  <Text numberOfLines={1} style={styles.tokenName}>
                    {name}
                  </Text>
                ) : null}
              </View>

              <Animated.View pointerEvents="none" style={[styles.seal, sealAnimation]}>
                <EmbossedSeal verdict={verdict} metal={metal} />
              </Animated.View>
            </View>

            {hasFooter ? (
              <View style={[styles.footer, { borderTopColor: metal.rim }]}>
                {mint ? (
                  <View accessible accessibilityLabel={`Mint address ${mint}`} style={styles.mint}>
                    <Ionicons name="finger-print-outline" size={15} color={metal.light} />
                    <Text numberOfLines={1} style={[styles.address, { color: metal.light }]}>
                      {shortMint(mint)}
                    </Text>
                  </View>
                ) : null}

                {hasPrice ? (
                  <View
                    style={[
                      styles.pricePill,
                      {
                        borderColor: metal.badgeBorder,
                        backgroundColor: metal.inset,
                      },
                    ]}
                  >
                    {priceText ? (
                      <Text numberOfLines={1} style={styles.price}>
                        {priceText}
                      </Text>
                    ) : null}

                    {priceText && gapText ? (
                      <View style={[styles.priceSeparator, { backgroundColor: metal.rim }]} />
                    ) : null}

                    {gapText ? (
                      <View style={styles.gap}>
                        {gapPositive !== undefined ? (
                          <Ionicons
                            name={gapPositive ? 'trending-up-outline' : 'trending-down-outline'}
                            size={13}
                            color={gapColor}
                          />
                        ) : null}

                        <Text numberOfLines={1} style={[styles.gapText, { color: gapColor }]}>
                          {gapText}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}

                {hasSuffix ? (
                  <View style={styles.suffixPill}>
                    <Ionicons name="warning-outline" size={13} color="#FF8297" />
                    <Text style={styles.suffixText}>{suffixTrick}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: '100%',
    minHeight: 215,
    paddingBottom: 6,
    borderRadius: 23,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.75,
    shadowRadius: 18,
    elevation: 9,
  },
  extrusion: {
    position: 'absolute',
    top: 6,
    left: 1,
    right: 1,
    bottom: 0,
    borderRadius: 22,
    borderWidth: 1,
  },
  lowerEdge: {
    position: 'absolute',
    bottom: 1,
    left: 12,
    right: 12,
    height: 9,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
  },
  edgeGroove: {
    height: 5,
    width: 1,
    opacity: 0.23,
  },
  face: {
    minHeight: 209,
    borderRadius: 22,
    overflow: 'hidden',
  },
  content: {
    minHeight: 209,
    paddingHorizontal: 18,
    paddingTop: 17,
    paddingBottom: 15,
    justifyContent: 'space-between',
    gap: 13,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 7,
  },
  statusBadge: {
    minHeight: 26,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexShrink: 1,
    gap: 5,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: F.medium,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.15,
    flexShrink: 1,
  },
  signed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#725F2D',
    backgroundColor: '#302A18',
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  signedText: {
    fontFamily: F.medium,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.65,
    color: C.gold,
  },
  mainRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  symbol: {
    fontFamily: F.medium,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 1.25,
    marginBottom: 4,
  },
  headline: {
    fontFamily: F.medium,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.75,
    color: C.ink,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  issuer: {
    fontFamily: F.regular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: -0.1,
    color: '#BBC8D5',
    marginTop: 5,
  },
  tokenName: {
    fontFamily: F.regular,
    fontSize: 11,
    lineHeight: 16,
    color: C.sub,
    marginTop: 1,
  },
  seal: {
    width: 73,
    height: 73,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  mint: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 5,
  },
  address: {
    fontFamily: F.mono,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.05,
    flexShrink: 1,
  },
  pricePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
    gap: 7,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  price: {
    fontFamily: F.medium,
    fontSize: 12,
    lineHeight: 16,
    color: C.ink,
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  priceSeparator: {
    width: StyleSheet.hairlineWidth,
    height: 12,
  },
  gap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexShrink: 1,
  },
  gapText: {
    fontFamily: F.medium,
    fontSize: 11,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  suffixPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
    borderRadius: 8,
    backgroundColor: '#411523',
    borderColor: '#7F2D42',
    borderWidth: 1,
  },
  suffixText: {
    fontFamily: F.medium,
    fontSize: 11,
    lineHeight: 16,
    color: '#FF9BAC',
    flexShrink: 1,
  },
})
