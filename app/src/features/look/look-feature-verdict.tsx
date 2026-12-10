import { ActivityIndicator, Text, View } from 'react-native'
import { useEffect, useState } from 'react'

import { LookFeatureBuy } from '@/features/look/look-feature-buy'
import { LookUiVerdictCard } from '@/features/look/ui/look-ui-verdict-card'
import { useVerdict } from '@/features/look/use-verdict'
import { C, T, YButton } from '@/features/look/ui/yolo'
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
          <ActivityIndicator color={C.ink} size="large" />
          <Text style={T.bodyInk}>{STEPS[step]}</Text>
          <Text numberOfLines={2} style={[T.small, { maxWidth: 288, textAlign: 'center' }]}>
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
          <Text style={[T.bodyInk, { color: C.fake, textAlign: 'center' }]}>
            {error ? error.message : 'No verdict.'}
          </Text>
          <View style={{ alignSelf: 'stretch' }}>
            <YButton onPress={() => refetch()} variant="quiet">
              Try again
            </YButton>
          </View>
        </View>
      </ShellUiPage>
    )
  }

  const finding = data.secondLook.findings.find((f) => f.verdict === data.verdict) ?? data.secondLook.findings[0]
  const canBuy =
    finding?.stock &&
    finding.officialToken &&
    (data.verdict === 'REAL' || data.verdict === 'IMPOSTOR' || data.verdict === 'UNVERIFIED')

  return (
    <ShellUiPage>
      {data.secondLook.tweet ? (
        <Text numberOfLines={3} style={[T.small, { fontStyle: 'italic' }]}>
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
