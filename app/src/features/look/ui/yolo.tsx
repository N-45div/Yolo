// Yolo's look: calm and light. Off-white ground, ink text, hairlines, Inter at
// light/regular/medium only. Colour appears only where it means something
// (real, fake, up, down). Styles are inline: uniwind skips class names chosen at runtime.
import Ionicons from '@expo/vector-icons/Ionicons'
import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import type { Verdict } from '@/features/look/look-types'

export const C = {
  bg: '#FAFAF8',
  card: '#FFFFFF',
  line: '#E7E6E1',
  seg: '#EFEEEA',
  ink: '#15161A',
  sub: '#5D5F66',
  faint: '#74767D',
  real: '#1D7A4F',
  fake: '#B42318',
  warn: '#B54708',
}

export const F = { light: 'Inter_300Light', regular: 'Inter_400Regular', medium: 'Inter_500Medium' }

export const T = StyleSheet.create({
  h1: { color: C.ink, fontFamily: F.regular, fontSize: 26, letterSpacing: -0.5, lineHeight: 32 },
  body: { color: C.sub, fontFamily: F.regular, fontSize: 15, lineHeight: 22 },
  bodyInk: { color: C.ink, fontFamily: F.regular, fontSize: 15, lineHeight: 22 },
  label: { color: C.ink, fontFamily: F.medium, fontSize: 13 },
  row: { color: C.ink, fontFamily: F.regular, fontSize: 14 },
  rowSub: { color: C.sub, fontFamily: F.regular, fontSize: 14 },
  small: { color: C.faint, fontFamily: F.regular, fontSize: 12, lineHeight: 18 },
  tiny: { color: C.faint, fontFamily: F.regular, fontSize: 11, lineHeight: 16 },
  big: { color: C.ink, fontFamily: F.light, fontSize: 26, fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
  mono: { color: C.sub, fontFamily: 'monospace', fontSize: 13 },
})

export const hairline = { borderTopColor: C.line, borderTopWidth: StyleSheet.hairlineWidth * 2 }

export const TONE: Record<Verdict, { color: string; text: string; icon: keyof typeof Ionicons.glyphMap }> = {
  REAL: { color: C.real, text: 'Real token', icon: 'checkmark-circle-outline' },
  IMPOSTOR: { color: C.fake, text: 'Fake token', icon: 'alert-circle-outline' },
  UNVERIFIED: { color: C.warn, text: 'Unverified', icon: 'help-circle-outline' },
  NOT_A_STOCK: { color: C.sub, text: 'Not a stock token', icon: 'remove-circle-outline' },
  NOT_FOUND: { color: C.sub, text: 'Nothing found', icon: 'search-outline' },
}

export const pctColor = (n: number) => (n >= 0 ? C.real : C.fake)
export const pctText = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(2)}%`

export function YButton({
  children,
  disabled,
  loading,
  onPress,
  variant = 'primary',
}: {
  children: string
  disabled?: boolean
  loading?: boolean
  onPress(): void
  variant?: 'primary' | 'quiet'
}) {
  const primary = variant === 'primary'
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          alignItems: 'center',
          backgroundColor: primary ? C.ink : C.card,
          borderColor: primary ? C.ink : C.line,
          borderRadius: 12,
          borderWidth: 1,
          flexDirection: 'row',
          gap: 8,
          height: 50,
          justifyContent: 'center',
          opacity: disabled ? 0.35 : pressed ? 0.75 : 1,
        },
      ]}
    >
      {loading ? <ActivityIndicator color={primary ? '#FFFFFF' : C.ink} size="small" /> : null}
      <Text style={{ color: primary ? '#FFFFFF' : C.ink, fontFamily: F.medium, fontSize: 15 }}>{children}</Text>
    </Pressable>
  )
}

export function YSection({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={T.label}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  )
}

/** A label-value line with a hairline above it. */
export function YRow({
  label,
  value,
  valueColor,
  style,
}: {
  label: string
  value: ReactNode
  valueColor?: string
  style?: StyleProp<ViewStyle>
}) {
  return (
    <View
      style={[
        { ...hairline, flexDirection: 'row', gap: 12, justifyContent: 'space-between', paddingVertical: 12 },
        style,
      ]}
    >
      <Text style={[T.rowSub, { flexShrink: 1 }]}>{label}</Text>
      {typeof value === 'string' ? (
        <Text style={[T.row, { fontVariant: ['tabular-nums'] }, valueColor ? { color: valueColor } : null]}>
          {value}
        </Text>
      ) : (
        value
      )}
    </View>
  )
}
