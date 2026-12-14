import * as Clipboard from 'expo-clipboard'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useMarketStatus } from '@/features/api/use-market-status'
import { LookFeatureMyStocks } from '@/features/look/look-feature-my-stocks'
import { LookFeatureTwins } from '@/features/look/look-feature-twins'
import { VaultHero3D } from '@/features/look/ui/vault-hero-3d'
import { C, F, T, YButton } from '@/features/look/ui/yolo'
import { useStockChoices } from '@/features/look/use-stock-choices'

const EXAMPLES: { label: string; text: string }[] = [
  { label: '$TSLAX', text: 'buy $TSLAX now' },
  { label: 'Fake xStocks', text: 'HCGovyz4mrn3RqP7X2qEVHPLfQMU9QmKo4WvgwYmL45Z' },
  { label: 'Jupiter link', text: 'https://jup.ag/swap/SOL-Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh' },
  {
    label: 'Fake Solana Pay',
    text: 'solana:7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU?amount=2&spl-token=aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo&label=OTC%20Desk',
  },
]

export function LookFeatureInput() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [text, setText] = useState('')
  const { choices } = useStockChoices()
  const market = useMarketStatus()

  const marketLabel = market.error
    ? 'Offline'
    : !market.data
      ? 'Connecting…'
      : market.data.wallStreetOpen
        ? 'Wall Street is open'
        : 'Onchain is live'

  const check = (value: string) => {
    const q = value.trim()
    if (!q) return
    router.push({ pathname: '/verdict', params: { q } })
  }

  return (
    <ScrollView
      contentContainerStyle={{ gap: 22, paddingBottom: 36, paddingHorizontal: 20, paddingTop: insets.top + 12 }}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: C.bg, flex: 1 }}
    >
      <View
        style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}
      >
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8 }}>
          <View style={{ backgroundColor: C.real, borderRadius: 4, height: 8, width: 8 }} />
          <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 19, letterSpacing: -0.4 }}>yolo</Text>
        </View>
        <Text style={[T.tiny, { color: C.sub }]}>SOLANA SEEKER VAULT</Text>
      </View>

      <VaultHero3D live={!market.error} marketText={marketLabel} />

      <View style={{ gap: 8, paddingHorizontal: 2 }}>
        <Text accessibilityRole="header" style={[T.h1, { fontSize: 27, lineHeight: 33 }]}>
          Is this the stock token you think it is?
        </Text>
        <Text style={T.body}>
          Share any link, mint, or Solana Pay URI. Yolo checks it against CoinGecko’s issuer registry before you sign.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        <View
          style={{
            alignItems: 'center',
            backgroundColor: C.card,
            borderColor: C.lineHi,
            borderRadius: 16,
            borderWidth: 1,
            flexDirection: 'row',
            minHeight: 54,
            paddingLeft: 16,
            paddingRight: 6,
          }}
        >
          <TextInput
            accessibilityLabel="What did you see?"
            autoCapitalize="none"
            autoCorrect={false}
            multiline
            onChangeText={setText}
            placeholder="$NVDA, a mint, a link, or solana: URI"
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
            style={{
              backgroundColor: C.cardHi,
              borderColor: C.line,
              borderRadius: 10,
              borderWidth: 1,
              justifyContent: 'center',
              minHeight: 36,
              paddingHorizontal: 12,
            }}
          >
            <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 13 }}>{text ? 'Replace' : 'Paste'}</Text>
          </Pressable>
        </View>
        <YButton disabled={!text.trim()} icon="shield-checkmark-outline" onPress={() => check(text)} variant="emerald">
          Check it
        </YButton>
        <Text style={[T.small, { textAlign: 'center' }]}>Or share any post directly to Yolo from X or Telegram</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {EXAMPLES.map((e) => (
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              key={e.label}
              onPress={() => check(e.text)}
              style={({ pressed }) => ({
                backgroundColor: C.card,
                borderColor: C.line,
                borderRadius: 999,
                borderWidth: 1,
                opacity: pressed ? 0.65 : 1,
                paddingHorizontal: 12,
                paddingVertical: 6,
              })}
            >
              <Text style={[T.small, { color: C.ink }]}>{e.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {choices.length ? <LookFeatureMyStocks choices={choices} onOpen={check} /> : <LookFeatureTwins />}
    </ScrollView>
  )
}
