import Ionicons from '@expo/vector-icons/Ionicons'
import { type ComponentProps, type ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

export const C = {
  bg: '#080A0F',
  bgElevated: '#10141E',
  card: '#131824',
  cardHi: '#1A2233',
  line: '#232B3D',
  lineHi: '#34415C',
  seg: '#0D1119',
  ink: '#F4F7FB',
  sub: '#9AA6BC',
  faint: '#6B778F',
  real: '#10B981',
  realDim: 'rgba(16,185,129,0.14)',
  fake: '#F43F5E',
  fakeDim: 'rgba(244,63,94,0.14)',
  warn: '#F59E0B',
  warnDim: 'rgba(245,158,11,0.14)',
  gold: '#E5C158',
  goldDim: 'rgba(229,193,88,0.14)',
  accent: '#38BDF8',
} as const

export const F = {
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  l: 'Inter_300Light',
  r: 'Inter_400Regular',
  m: 'Inter_500Medium',
  mono: 'monospace',
} as const

export const hairline = { borderTopColor: C.line, borderTopWidth: StyleSheet.hairlineWidth * 2 }

export const T = StyleSheet.create({
  h1: {
    fontFamily: F.medium,
    fontSize: 31,
    lineHeight: 38,
    letterSpacing: -1.15,
    color: C.ink,
  },
  body: {
    fontFamily: F.regular,
    fontSize: 15,
    lineHeight: 23,
    letterSpacing: -0.15,
    color: C.sub,
  },
  bodyInk: {
    fontFamily: F.regular,
    fontSize: 15,
    lineHeight: 23,
    letterSpacing: -0.15,
    color: C.ink,
  },
  label: {
    fontFamily: F.medium,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.55,
    color: C.sub,
  },
  row: {
    fontFamily: F.medium,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.2,
    color: C.ink,
  },
  rowSub: {
    fontFamily: F.regular,
    fontSize: 13,
    lineHeight: 19,
    letterSpacing: -0.1,
    color: C.sub,
  },
  small: {
    fontFamily: F.regular,
    fontSize: 12,
    lineHeight: 18,
    color: C.sub,
  },
  tiny: {
    fontFamily: F.medium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.65,
    color: C.faint,
  },
  big: {
    fontFamily: F.light,
    fontSize: 36,
    lineHeight: 43,
    letterSpacing: -1.4,
    color: C.ink,
    fontVariant: ['tabular-nums'],
  },
  mono: {
    fontFamily: F.mono,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 0.15,
    color: C.sub,
    fontVariant: ['tabular-nums'],
  },
})

const realTone = {
  color: C.real,
  ink: C.real,
  bg: C.realDim,
  dim: C.realDim,
  border: '#205A49',
  icon: 'checkmark-circle-outline',
  label: 'Real token',
  text: 'Real token',
} as const

const fakeTone = {
  color: C.fake,
  ink: C.fake,
  bg: C.fakeDim,
  dim: C.fakeDim,
  border: '#702B40',
  icon: 'alert-circle-outline',
  label: 'Fake token',
  text: 'Fake token',
} as const

const warnTone = {
  color: C.warn,
  ink: C.warn,
  bg: C.warnDim,
  dim: C.warnDim,
  border: '#684C22',
  icon: 'help-circle-outline',
  label: 'Unverified',
  text: 'Unverified',
} as const

const neutralTone = {
  color: C.sub,
  ink: C.sub,
  bg: C.cardHi,
  dim: C.cardHi,
  border: C.lineHi,
  icon: 'information-circle-outline',
  label: 'Not a stock',
  text: 'Not a stock token',
} as const

export const TONE = {
  REAL: realTone,
  IMPOSTOR: fakeTone,
  UNVERIFIED: warnTone,
  NOT_A_STOCK: neutralTone,
  NOT_FOUND: {
    ...neutralTone,
    icon: 'search-outline',
    label: 'Not found',
    text: 'Nothing found',
  },
  real: realTone,
  fake: fakeTone,
  warn: warnTone,
  neutral: neutralTone,
} as const

export function pctColor(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value === 0) return C.sub
  return value > 0 ? C.real : C.fake
}

export function pctText(value: number | null | undefined, decimals = 2): string {
  if (value == null || !Number.isFinite(value)) return '—'
  const precision = Number.isFinite(decimals) ? Math.max(0, Math.min(8, Math.trunc(decimals))) : 2
  const rounded = Number(value.toFixed(precision))
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : ''
  return `${sign}${Math.abs(rounded).toFixed(precision)}%`
}

type ButtonVariant = 'primary' | 'quiet' | 'danger' | 'emerald'

type ButtonFinish = {
  top: string
  middle: string
  bottom: string
  edge: string
  rim: string
  text: string
  highlight: string
  shadow: string
}

const FINISH: Record<ButtonVariant, ButtonFinish> = {
  primary: {
    top: '#F7F9FD',
    middle: '#DDE5F1',
    bottom: '#B7C4D8',
    edge: '#8392AA',
    rim: '#FFFFFF',
    text: '#0D1420',
    highlight: '#FFFFFF',
    shadow: '#020408',
  },
  quiet: {
    top: '#222D40',
    middle: '#192232',
    bottom: '#131B29',
    edge: '#090E17',
    rim: '#394860',
    text: C.ink,
    highlight: '#B6C8E8',
    shadow: '#000000',
  },
  danger: {
    top: '#542433',
    middle: '#3E1B29',
    bottom: '#2D1520',
    edge: '#180A11',
    rim: '#853447',
    text: '#FF879A',
    highlight: '#FFA1B0',
    shadow: '#18050B',
  },
  emerald: {
    top: '#42E0B0',
    middle: '#18C893',
    bottom: '#0BAA7B',
    edge: '#05674E',
    rim: '#71F5CC',
    text: '#041C16',
    highlight: '#D3FFF0',
    shadow: '#001C14',
  },
}

type IconName = ComponentProps<typeof Ionicons>['name']

type YButtonProps = {
  label?: string
  title?: string
  children?: ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  disabled?: boolean
  loading?: boolean
  busy?: boolean
  icon?: IconName
  rightIcon?: IconName
  style?: StyleProp<ViewStyle>
  textStyle?: StyleProp<TextStyle>
  accessibilityLabel?: string
  testID?: string
  compact?: boolean
}

function ButtonSurface({ finish, pressed }: { finish: ButtonFinish; pressed: boolean }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: finish.middle }]} />
      <View
        style={{
          backgroundColor: finish.top,
          height: '48%',
          left: 0,
          opacity: 0.55,
          position: 'absolute',
          right: 0,
          top: 0,
        }}
      />
      <View
        style={{
          backgroundColor: finish.highlight,
          height: 1.5,
          left: 14,
          opacity: 0.55,
          position: 'absolute',
          right: 14,
          top: 0,
        }}
      />
      <View
        style={{
          backgroundColor: finish.bottom,
          bottom: 0,
          height: '32%',
          left: 0,
          opacity: 0.65,
          position: 'absolute',
          right: 0,
        }}
      />
      {pressed ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.16)' }]} /> : null}
    </View>
  )
}

export function YButton({
  label,
  title,
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  busy = false,
  icon,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
  testID,
  compact = false,
}: YButtonProps) {
  const finish = FINISH[variant]
  const pending = loading || busy
  const inactive = disabled || pending
  const content = label ?? title ?? children

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (typeof content === 'string' ? content : undefined)}
      accessibilityState={{ disabled: inactive, busy: pending }}
      disabled={inactive}
      onPress={onPress}
      testID={testID}
      style={[
        styles.buttonBase,
        { backgroundColor: finish.edge, shadowColor: finish.shadow },
        inactive && styles.disabled,
        style,
      ]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.buttonFace,
            compact && styles.buttonCompact,
            { borderColor: finish.rim, transform: [{ translateY: pressed ? 2 : 0 }] },
          ]}
        >
          <ButtonSurface finish={finish} pressed={pressed} />

          {pending ? (
            <ActivityIndicator size="small" color={finish.text} />
          ) : (
            <>
              {icon ? <Ionicons name={icon} size={18} color={finish.text} /> : null}
              {typeof content === 'string' || typeof content === 'number' ? (
                <Text style={[styles.buttonText, { color: finish.text }, textStyle]}>{content}</Text>
              ) : (
                content
              )}
              {rightIcon ? <Ionicons name={rightIcon} size={18} color={finish.text} /> : null}
            </>
          )}
        </View>
      )}
    </Pressable>
  )
}

type YSectionProps = {
  title?: string
  label?: string
  subtitle?: string
  right?: ReactNode
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
  flush?: boolean
}

export function YSection({
  title,
  label,
  subtitle,
  right,
  children,
  style,
  contentStyle,
  flush = false,
}: YSectionProps) {
  const heading = title ?? label

  return (
    <View style={[styles.section, style]}>
      {heading || right ? (
        <View style={styles.sectionHeader}>
          <View style={styles.flex}>
            {heading ? <Text style={styles.sectionTitle}>{heading}</Text> : null}
            {subtitle ? <Text style={[T.rowSub, styles.sectionSubtitle]}>{subtitle}</Text> : null}
          </View>
          {typeof right === 'string' ? <Text style={T.small}>{right}</Text> : right}
        </View>
      ) : null}

      <View style={[styles.sectionBody, flush && styles.sectionFlush, contentStyle]}>
        {!flush ? <View style={styles.sectionHighlight} /> : null}
        {children}
      </View>
    </View>
  )
}

type YRowProps = {
  title?: string
  label?: string
  subtitle?: string
  sub?: string
  value?: ReactNode
  valueColor?: string
  left?: ReactNode
  right?: ReactNode
  children?: ReactNode
  icon?: IconName
  iconColor?: string
  onPress?: () => void
  disabled?: boolean
  last?: boolean
  divider?: boolean
  chevron?: boolean
  style?: StyleProp<ViewStyle>
  valueStyle?: StyleProp<TextStyle>
  accessibilityLabel?: string
  testID?: string
}

export function YRow({
  title,
  label,
  subtitle,
  sub,
  value,
  valueColor,
  left,
  right,
  children,
  icon,
  iconColor = C.sub,
  onPress,
  disabled = false,
  last = false,
  divider = true,
  chevron,
  style,
  valueStyle,
  accessibilityLabel,
  testID,
}: YRowProps) {
  const heading = title ?? label
  const detail = subtitle ?? sub
  const trailing = right ?? value

  const contents = (
    <>
      {icon ? (
        <View style={styles.rowIcon}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
      ) : null}

      {typeof left === 'string' ? <Text style={T.row}>{left}</Text> : left}

      <View style={styles.flex}>
        {heading ? <Text style={T.rowSub}>{heading}</Text> : null}
        {detail ? <Text style={[T.small, styles.rowDetail]}>{detail}</Text> : null}
        {typeof children === 'string' ? <Text style={T.bodyInk}>{children}</Text> : children}
      </View>

      {typeof trailing === 'string' || typeof trailing === 'number' ? (
        <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null, valueStyle]}>{trailing}</Text>
      ) : (
        trailing
      )}

      {(chevron ?? Boolean(onPress)) ? <Ionicons name="chevron-forward" size={15} color={C.faint} /> : null}
    </>
  )

  const rowStyle = [styles.row, divider && !last && styles.rowDivider, disabled && styles.disabled, style]

  if (!onPress) {
    return (
      <View style={rowStyle} testID={testID}>
        {contents}
      </View>
    )
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? heading}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [...rowStyle, pressed && styles.rowPressed]}
    >
      {contents}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    minWidth: 0,
  },
  buttonBase: {
    borderRadius: 16,
    paddingBottom: 3,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.42,
    shadowRadius: 9,
    elevation: 4,
  },
  buttonFace: {
    minHeight: 52,
    borderRadius: 15,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },
  buttonCompact: {
    minHeight: 42,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  buttonText: {
    fontFamily: F.medium,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.2,
    textAlign: 'center',
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.55,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontFamily: F.medium,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.35,
    color: C.ink,
  },
  sectionSubtitle: {
    marginTop: 3,
  },
  sectionBody: {
    overflow: 'hidden',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 19,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  sectionFlush: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  sectionHighlight: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.085)',
  },
  row: {
    minHeight: 48,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowIcon: {
    width: 33,
    height: 33,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.lineHi,
    backgroundColor: C.cardHi,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowDetail: {
    marginTop: 3,
  },
  rowValue: {
    fontFamily: F.regular,
    fontSize: 14,
    lineHeight: 20,
    color: C.ink,
    textAlign: 'right',
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
  rowPressed: {
    opacity: 0.65,
  },
})
