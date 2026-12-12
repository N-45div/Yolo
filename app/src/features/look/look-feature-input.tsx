import * as Clipboard from 'expo-clipboard'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useMarketStatus } from '@/features/api/use-market-status'
import { LookFeatureMyStocks } from '@/features/look/look-feature-my-stocks'
import { LookFeatureTwins } from '@/features/look/look-feature-twins'
import { C, F, T, YButton } from '@/features/look/ui/yolo'
import { useStockChoices } from '@/features/look/use-stock-choices'

const EXAMPLES: { label: string; text: string }[] = [
  { label: '$TSLAX', text: 'buy $TSLAX now' },
  { label: 'a fake xStocks mint', text: 'HCGovyz4mrn3RqP7X2qEVHPLfQMU9QmKo4WvgwYmL45Z' },
  { label: 'a Jupiter link', text: 'https://jup.ag/swap/SOL-Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh' },
]

function LiveDot() {
  const { data, error } = useMarketStatus()
  const text = error ? 'Offline' : !data ? '' : data.wallStreetOpen ? 'Wall Street is open' : 'Onchain is live'
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
      <View style={{ backgroundColor: error ? C.fake : C.real, borderRadius: 3, height: 6, width: 6 }} />
      <Text style={T.small}>{text}</Text>
    </View>
  )
}

export function LookFeatureInput() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [text, setText] = useState('')
  const { choices } = useStockChoices()

  const check = (value: string) => {
    const q = value.trim()
    if (!q) return
    router.push({ pathname: '/verdict', params: { q } })
  }

  return (
    <ScrollView
      contentContainerStyle={{ gap: 28, paddingBottom: 32, paddingHorizontal: 24, paddingTop: insets.top + 14 }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: C.bg, flex: 1 }}
    >
      <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 18, letterSpacing: -0.3 }}>yolo</Text>
        <LiveDot />
      </View>

      <View style={{ gap: 10 }}>
        <Text accessibilityRole="header" style={[T.h1, { fontSize: 28, lineHeight: 34 }]}>
          Is this the stock token you think it is?
        </Text>
        <Text style={T.body}>
          Share a link here, or paste a Solana address. Yolo checks it against CoinGecko’s issuer list before you buy.
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        <View
          style={{
            alignItems: 'center',
            backgroundColor: C.card,
            borderColor: C.line,
            borderRadius: 12,
            borderWidth: 1,
            flexDirection: 'row',
            minHeight: 52,
            paddingLeft: 16,
            paddingRight: 4,
          }}
        >
          <TextInput
            accessibilityLabel="What did you see?"
            autoCapitalize="none"
            autoCorrect={false}
            multiline
            onChangeText={setText}
            placeholder="$NVDA, a mint, or an x.com link"
            placeholderTextColor={C.faint}
            style={{ color: C.ink, flex: 1, fontFamily: F.regular, fontSize: 15, maxHeight: 120, paddingVertical: 14 }}
            value={text}
          />
          <Pressable
            accessibilityRole="button"
            hitSlop={6}
            onPress={async () => {
              const clip = await Clipboard.getStringAsync()
              if (clip) setText(clip)
            }}
            style={{ justifyContent: 'center', minHeight: 44, paddingHorizontal: 12 }}
          >
            <Text style={{ color: C.sub, fontFamily: F.regular, fontSize: 14 }}>{text ? 'Replace' : 'Paste'}</Text>
          </Pressable>
        </View>
        <YButton disabled={!text.trim()} onPress={() => check(text)}>
          Check it
        </YButton>
        <Text style={[T.small, { textAlign: 'center' }]}>Or share any post to Yolo from another app</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          <Text style={T.small}>Try</Text>
          {EXAMPLES.map((e, i) => (
            <Pressable accessibilityRole="button" hitSlop={8} key={e.label} onPress={() => check(e.text)}>
              <Text style={[T.small, { color: C.ink, textDecorationLine: 'underline' }]}>
                {e.label}
                {i < EXAMPLES.length - 1 ? ',' : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {choices.length ? <LookFeatureMyStocks choices={choices} onOpen={check} /> : <LookFeatureTwins />}
    </ScrollView>
  )
}
