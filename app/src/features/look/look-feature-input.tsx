import Ionicons from '@expo/vector-icons/Ionicons'
import * as Clipboard from 'expo-clipboard'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { MarketStatusBanner } from '@/features/api/market-status-banner'
import { LookFeatureToday } from '@/features/look/look-feature-today'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

const EXAMPLES: { label: string; text: string }[] = [
  { label: 'buy $TSLAX now', text: 'buy $TSLAX now' },
  { label: 'fake “xStocks” token', text: 'HCGovyz4mrn3RqP7X2qEVHPLfQMU9QmKo4WvgwYmL45Z' },
  { label: 'aping $AI', text: 'aping $AI' },
  { label: 'Jupiter link', text: 'https://jup.ag/swap/SOL-Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh' },
]

export function LookFeatureInput() {
  const router = useRouter()
  const [text, setText] = useState('')

  const check = (value: string) => {
    const q = value.trim()
    if (!q) return
    router.push({ pathname: '/verdict', params: { q } })
  }

  return (
    <ShellUiPage>
      <MarketStatusBanner />
      <View className="gap-2">
        <Text className="text-3xl font-bold text-gray-900 dark:text-gray-50">Second Look</Text>
        <Text className="text-base leading-relaxed text-gray-600 dark:text-gray-400">
          Moving from crypto into real stocks onchain? Share any post, link, $TICKER or mint to OpenStock first. We
          check it against the issuers’ official mints, show where it trades vs Wall Street, and only buy the real one.
        </Text>
      </View>

      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        className="min-h-28 rounded-2xl border border-gray-300 p-4 text-base text-gray-900 dark:border-gray-700 dark:text-gray-100"
        multiline
        onChangeText={setText}
        placeholder="Paste a tweet, link, $TICKER or mint address"
        placeholderTextColor="#9CA3AF"
        textAlignVertical="top"
        value={text}
      />

      <View className="flex-row gap-3">
        <Button
          className="flex-1"
          variant="outline"
          onPress={async () => {
            const clip = await Clipboard.getStringAsync()
            if (clip) setText(clip)
          }}
        >
          <View className="flex-row items-center gap-2">
            <Ionicons color="#208AEF" name="clipboard-outline" size={18} />
            <Button.Label>Paste</Button.Label>
          </View>
        </Button>
        <Button className="flex-1" isDisabled={!text.trim()} onPress={() => check(text)}>
          <View className="flex-row items-center gap-2">
            <Ionicons color="#fff" name="shield-checkmark-outline" size={18} />
            <Button.Label>Check it</Button.Label>
          </View>
        </Button>
      </View>

      <View className="gap-2">
        <Text className="text-xs font-semibold uppercase tracking-wider text-gray-500">Try one</Text>
        <View className="flex-row flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <Pressable
              className="rounded-full border border-gray-300 px-3 py-1.5 dark:border-gray-700"
              key={e.label}
              onPress={() => check(e.text)}
            >
              <Text className="text-sm text-gray-700 dark:text-gray-300">{e.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <LookFeatureToday />
    </ShellUiPage>
  )
}
