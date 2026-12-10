import { ActivityIndicator, Text, View } from 'react-native'
import { Button } from 'heroui-native/button'
import { useEffect, useState } from 'react'

import { LookFeatureBuy } from '@/features/look/look-feature-buy'
import { LookUiVerdictCard } from '@/features/look/ui/look-ui-verdict-card'
import { useVerdict } from '@/features/look/use-verdict'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

const STEPS = [
  'Reading what you shared…',
  'Checking the issuers’ official mints…',
  'Pulling liquidity and the live gap…',
  'Writing the verdict…',
]

export function LookFeatureVerdict({ q }: { q: string }) {
  const { data, error, isLoading, refetch } = useVerdict(q)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!isLoading) return
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1200)
    return () => {
      clearInterval(t)
      setStep(0)
    }
  }, [isLoading])

  if (isLoading) {
    return (
      <ShellUiPage centered>
        <View className="items-center gap-4">
          <ActivityIndicator size="large" />
          <Text className="text-base text-gray-600 dark:text-gray-400">{STEPS[step]}</Text>
          <Text className="max-w-72 text-center text-xs text-gray-400" numberOfLines={2}>
            {q}
          </Text>
        </View>
      </ShellUiPage>
    )
  }

  if (error || !data) {
    return (
      <ShellUiPage centered>
        <View className="items-center gap-4">
          <Text className="text-center text-base text-red-600">{error ? error.message : 'No verdict.'}</Text>
          <Button variant="outline" onPress={() => refetch()}>
            Try again
          </Button>
        </View>
      </ShellUiPage>
    )
  }

  const finding = data.secondLook.findings.find((f) => f.verdict === data.verdict) ?? data.secondLook.findings[0]
  const canBuy = finding?.stock && finding.officialToken && (data.verdict === 'REAL' || data.verdict === 'IMPOSTOR' || data.verdict === 'UNVERIFIED')

  return (
    <ShellUiPage>
      {data.secondLook.tweet ? (
        <Text className="text-sm italic text-gray-500" numberOfLines={3}>
          “{data.secondLook.tweet.text}” — {data.secondLook.tweet.author}
        </Text>
      ) : null}
      <LookUiVerdictCard
        card={data}
        footer={canBuy ? <LookFeatureBuy stock={finding.stock!} token={finding.officialToken!} /> : undefined}
      />
    </ShellUiPage>
  )
}
