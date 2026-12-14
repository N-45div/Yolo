import { useEffect, useId } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { C, F } from './yolo'

type VaultHeroProps = {
  live: boolean
  marketText: string
}

const SPRING = {
  damping: 17,
  stiffness: 155,
  mass: 0.85,
}

const GRID_LINES = Array.from({ length: 23 }, (_, index) => index)

const RING_MARKS = Array.from({ length: 48 }, (_, index) => {
  const angle = (index / 48) * Math.PI * 2
  const major = index % 6 === 0

  return {
    x1: 160 + Math.cos(angle) * 107,
    y1: 89 + Math.sin(angle) * 32,
    x2: 160 + Math.cos(angle) * (major ? 114 : 110),
    y2: 89 + Math.sin(angle) * (major ? 35 : 33.5),
    major,
  }
})

function VaultArtwork() {
  const prefix = `vault${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const paint = (name: string) => `url(#${prefix}${name})`

  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 156" pointerEvents="none">
      <Defs>
        <RadialGradient id={`${prefix}ambient`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#10B981" stopOpacity="0.27" />
          <Stop offset="0.5" stopColor="#0C735C" stopOpacity="0.13" />
          <Stop offset="1" stopColor="#0C735C" stopOpacity="0" />
        </RadialGradient>

        <RadialGradient id={`${prefix}shadow`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0" />
        </RadialGradient>

        <LinearGradient id={`${prefix}top`} x1="0" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor="#759DA1" />
          <Stop offset="0.2" stopColor="#344F59" />
          <Stop offset="0.52" stopColor="#1D323D" />
          <Stop offset="0.8" stopColor="#10242D" />
          <Stop offset="1" stopColor="#285A53" />
        </LinearGradient>

        <LinearGradient id={`${prefix}left`} x1="0" y1="0" x2="1" y2="0.7">
          <Stop offset="0" stopColor="#253744" />
          <Stop offset="0.5" stopColor="#14212E" />
          <Stop offset="1" stopColor="#0B111C" />
        </LinearGradient>

        <LinearGradient id={`${prefix}right`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#101C27" />
          <Stop offset="0.55" stopColor="#16352F" />
          <Stop offset="1" stopColor="#24534B" />
        </LinearGradient>

        <LinearGradient id={`${prefix}rim`} x1="0" y1="0" x2="1" y2="0.5">
          <Stop offset="0" stopColor="#395461" />
          <Stop offset="0.23" stopColor="#B9DCD7" />
          <Stop offset="0.51" stopColor="#4B7777" />
          <Stop offset="0.77" stopColor="#1D4442" />
          <Stop offset="1" stopColor="#79EAC8" />
        </LinearGradient>

        <LinearGradient id={`${prefix}energy`} x1="0" y1="0" x2="1" y2="0.8">
          <Stop offset="0" stopColor="#B0FFE6" />
          <Stop offset="0.35" stopColor="#43EAB7" />
          <Stop offset="0.75" stopColor="#10B981" />
          <Stop offset="1" stopColor="#087759" />
        </LinearGradient>

        <LinearGradient id={`${prefix}core`} x1="0" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#144A43" />
          <Stop offset="0.55" stopColor="#0B2928" />
          <Stop offset="1" stopColor="#08191E" />
        </LinearGradient>

        <LinearGradient id={`${prefix}orbit`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#3D736C" stopOpacity="0.2" />
          <Stop offset="0.3" stopColor="#5FEAC3" stopOpacity="0.85" />
          <Stop offset="0.65" stopColor="#B7FFF0" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#139B7A" stopOpacity="0.3" />
        </LinearGradient>

        <LinearGradient id={`${prefix}sheen`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="0.48" stopColor="#E0FFF9" stopOpacity="0.15" />
          <Stop offset="0.57" stopColor="#FFFFFF" stopOpacity="0.04" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>

        <ClipPath id={`${prefix}prismClip`}>
          <Polygon points="160,12 218,39 218,88 160,120 102,88 102,39" />
        </ClipPath>
      </Defs>

      <Ellipse cx="160" cy="80" rx="145" ry="72" fill={paint('ambient')} />
      <Ellipse cx="160" cy="125" rx="88" ry="19" fill={paint('shadow')} />

      <G opacity="0.22">
        {GRID_LINES.map((index) => (
          <G key={index}>
            <Path d={`M${index * 18 - 120} 144 l150 -75`} stroke="#385567" strokeWidth="0.55" />
            <Path d={`M${index * 18 - 40} 144 l-150 -75`} stroke="#385567" strokeWidth="0.55" />
          </G>
        ))}
      </G>

      <Ellipse
        cx="160"
        cy="89"
        rx="114"
        ry="35"
        fill="none"
        stroke="#405769"
        strokeOpacity="0.42"
        strokeWidth="0.65"
        strokeDasharray="2 5"
      />

      {RING_MARKS.map((mark, index) => (
        <Path
          key={index}
          d={`M${mark.x1} ${mark.y1} L${mark.x2} ${mark.y2}`}
          stroke={mark.major ? '#77CABB' : '#567080'}
          strokeOpacity={mark.major ? 0.65 : 0.34}
          strokeWidth={mark.major ? 1 : 0.6}
        />
      ))}

      <Ellipse cx="160" cy="89" rx="101" ry="29" fill="none" stroke="#31655D" strokeWidth="0.9" strokeOpacity="0.7" />

      <Path
        d="M64 99 C40 77 92 50 165 51 C219 51 261 66 262 85"
        fill="none"
        stroke={paint('orbit')}
        strokeWidth="1.15"
      />

      <G>
        <Polygon
          points="103,80 160,108 217,80 217,93 160,125 103,93"
          fill="#071014"
          stroke="#263C43"
          strokeWidth="0.8"
        />

        <Polygon points="103,85 160,114 217,85 217,89 160,120 103,89" fill={paint('energy')} opacity="0.72" />

        <Polygon points="102,39 160,67 160,114 102,84" fill={paint('left')} stroke="#334B58" strokeWidth="0.75" />

        <Polygon points="160,67 218,39 218,84 160,114" fill={paint('right')} stroke="#2D574F" strokeWidth="0.75" />

        <Polygon
          points="102,39 160,12 218,39 160,69"
          fill={paint('top')}
          stroke={paint('rim')}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />

        <Polygon points="102,39 112,39 160,61 160,69" fill="#44626B" opacity="0.72" />

        <Polygon points="160,61 208,39 218,39 160,69" fill="#214B47" />

        <Polygon points="112,39 160,18 208,39 160,61" fill="#0C181E" stroke="#6C9994" strokeWidth="0.9" />

        <Polygon points="118,39 160,21 202,39 160,57" fill={paint('core')} stroke="#269D7D" strokeWidth="0.9" />

        <Path
          d="M124 39 L160 24 L196 39 L160 54 Z"
          stroke="#46D7A8"
          strokeOpacity="0.36"
          strokeWidth="0.6"
          fill="none"
        />

        <G transform="translate(160 39) scale(1 0.53) rotate(-2)">
          <Path d="M-17 -14 H17 L10 -6 H-24 Z" fill={paint('energy')} />
          <Path d="M-24 -3 H10 L17 5 H-17 Z" fill={paint('energy')} />
          <Path d="M-17 8 H17 L10 16 H-24 Z" fill={paint('energy')} />
        </G>

        <Path d="M102 40 L160 69 L218 40" fill="none" stroke="#B1E7DC" strokeOpacity="0.75" strokeWidth="0.95" />

        <Path d="M160 70 V112" stroke="#57867F" strokeOpacity="0.7" strokeWidth="1" />

        <Path d="M106 47 L156 72 V107 L106 81 Z" fill="#02090F" fillOpacity="0.32" stroke="#344A57" strokeWidth="0.7" />

        <Path d="M164 72 L214 47 V81 L164 107 Z" fill="#03150F" fillOpacity="0.3" stroke="#2B5D51" strokeWidth="0.7" />

        {Array.from({ length: 8 }, (_, index) => (
          <G key={index}>
            <Path
              d={`M110 ${53 + index * 3.1} l41 21`}
              stroke="#9DB9CA"
              strokeOpacity={index % 2 === 0 ? 0.12 : 0.055}
              strokeWidth="0.65"
            />
            <Path
              d={`M169 ${74 + index * 3.1} l40 -21`}
              stroke="#70CFB4"
              strokeOpacity={index % 2 === 0 ? 0.14 : 0.06}
              strokeWidth="0.65"
            />
          </G>
        ))}

        <Path d="M102 78 L160 108 L218 78" fill="none" stroke="#38E2AF" strokeOpacity="0.18" strokeWidth="4" />

        <Path d="M102 78 L160 108 L218 78" fill="none" stroke={paint('energy')} strokeWidth="1.35" />

        <Polygon points="151,76 160,81 169,76 169,91 160,97 151,91" fill="#08151B" stroke="#51887A" strokeWidth="0.8" />

        <Path
          d="M156 83 V80 C156 74 164 74 164 80 V83"
          fill="none"
          stroke="#A2F6DA"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <Rect x="154" y="82" width="12" height="9" rx="2" fill={paint('energy')} />

        <Circle cx="160" cy="86" r="1.2" fill="#064B39" />
        <Path d="M160 86 V89" stroke="#064B39" strokeWidth="1.1" />

        <G clipPath={paint('prismClip')}>
          <Path d="M133 -6 H178 L125 130 H80 Z" fill={paint('sheen')} />
        </G>

        <Path d="M102 40 V83 L160 114" fill="none" stroke="#A3B9C7" strokeOpacity="0.35" strokeWidth="0.8" />

        <Path d="M218 40 V83 L160 114" fill="none" stroke="#65DBB7" strokeOpacity="0.42" strokeWidth="0.8" />
      </G>

      <Path
        d="M59 89 C59 105 104 118 160 118 C216 118 261 105 261 89"
        fill="none"
        stroke={paint('orbit')}
        strokeWidth="1.15"
      />

      <Circle cx="239" cy="107" r="5" fill="#10B981" fillOpacity="0.18" />
      <Circle cx="239" cy="107" r="2.3" fill="#9DFFE1" />

      <Circle cx="76" cy="71" r="3.8" fill="#38BDF8" fillOpacity="0.12" />
      <Circle cx="76" cy="71" r="1.6" fill="#8BD9ED" />

      <Path
        d="M82 31 H105 M93.5 25 V37 M225 25 H239 M232 18 V32"
        stroke="#7393A2"
        strokeOpacity="0.35"
        strokeWidth="0.65"
      />

      <Path
        d="M108 37 l5 -2 M160 13 l5 2 M211 37 l5 2"
        stroke="#D1FFF4"
        strokeOpacity="0.8"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </Svg>
  )
}

export function VaultHero3D({ live, marketText }: VaultHeroProps) {
  const tiltX = useSharedValue(0)
  const tiltY = useSharedValue(0)
  const floatY = useSharedValue(0)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      floatY.value = 0
      return
    }

    floatY.value = withRepeat(
      withTiming(-4, {
        duration: 2500,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    )

    return () => {
      cancelAnimation(floatY)
    }
  }, [floatY, reducedMotion])

  const pan = Gesture.Pan()
    .enabled(!reducedMotion)
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onBegin(() => {
      cancelAnimation(tiltX)
      cancelAnimation(tiltY)
    })
    .onUpdate((event) => {
      tiltX.value = Math.max(-10, Math.min(10, -event.translationY * 0.16))
      tiltY.value = Math.max(-19, Math.min(19, event.translationX * 0.14))
    })
    .onFinalize(() => {
      tiltX.value = withSpring(0, SPRING)
      tiltY.value = withSpring(0, SPRING)
    })

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 950 },
      { translateY: floatY.value },
      { rotateX: `${tiltX.value}deg` },
      { rotateY: `${tiltY.value}deg` },
    ],
  }))

  return (
    <View style={styles.stage}>
      <View pointerEvents="none" style={styles.stageHeader}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Svg width={15} height={15} viewBox="0 0 20 20">
              <Path d="M10 1 L18 5.5 V14.5 L10 19 L2 14.5 V5.5 Z" stroke="#7E94AD" strokeWidth="1.2" fill="none" />
              <Path d="M2 5.5 L10 10 L18 5.5 M10 10 V19" stroke="#7E94AD" strokeWidth="1.2" fill="none" />
            </Svg>
          </View>

          <Text style={styles.brandText}>STOCK VAULT</Text>
        </View>

        <View
          accessible
          accessibilityLabel={marketText}
          accessibilityLiveRegion="polite"
          style={[styles.status, live ? styles.statusLive : styles.statusOffline]}
        >
          <View style={[styles.dotHalo, { backgroundColor: live ? C.realDim : C.cardHi }]}>
            <View style={[styles.dot, { backgroundColor: live ? '#43E5AD' : C.faint }]} />
          </View>
          <Text numberOfLines={1} style={[styles.statusText, { color: live ? '#8DECCB' : C.sub }]}>
            {marketText}
          </Text>
        </View>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View collapsable={false} accessible={false} style={[styles.artwork, animatedStyle]}>
          <VaultArtwork />
        </Animated.View>
      </GestureDetector>

      <View pointerEvents="none" style={styles.stageFooter}>
        <View style={styles.guide} />
        <View style={styles.footerCenter}>
          <View style={styles.footerDot} />
          <View style={styles.footerDash} />
          <View style={styles.footerDot} />
        </View>
        <View style={styles.guide} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    height: 165,
    position: 'relative',
    justifyContent: 'center',
    backgroundColor: C.bg,
  },
  stageHeader: {
    position: 'absolute',
    top: 3,
    left: 0,
    right: 0,
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandMark: {
    width: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontFamily: F.medium,
    fontSize: 10,
    letterSpacing: 1.5,
    color: C.faint,
  },
  status: {
    minHeight: 26,
    maxWidth: '59%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingLeft: 7,
    paddingRight: 10,
    paddingVertical: 4,
    gap: 5,
    borderWidth: 1,
  },
  statusLive: {
    backgroundColor: '#0B1C1B',
    borderColor: '#174337',
  },
  statusOffline: {
    backgroundColor: C.bgElevated,
    borderColor: C.line,
  },
  statusText: {
    fontFamily: F.medium,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.05,
    flexShrink: 1,
  },
  dotHalo: {
    width: 13,
    height: 13,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  artwork: {
    position: 'absolute',
    top: 9,
    bottom: 0,
    left: 0,
    right: 0,
  },
  stageFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  guide: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.line,
  },
  footerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: C.lineHi,
  },
  footerDash: {
    height: 2,
    width: 18,
    borderRadius: 1,
    backgroundColor: '#304853',
  },
})
