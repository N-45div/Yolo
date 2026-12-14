import { useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'
import { ActivityIndicator, Platform, Pressable, Text, Vibration, View } from 'react-native'

import { mainFinding, mayHoldAddress, moreCautious } from '@/features/look/compare'
import { LookFeatureBuy } from '@/features/look/look-feature-buy'
import { LookFeatureRemember } from '@/features/look/look-feature-remember'
import { C, T, YButton } from '@/features/look/ui/yolo'
import { LookUiVerdictCard } from '@/features/look/ui/look-ui-verdict-card'
import { useIdentity } from '@/features/look/use-identity'
import { useStockChoices } from '@/features/look/use-stock-choices'
import { useVerdict } from '@/features/look/use-verdict'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

export function LookFeatureVerdict({ q }: { q: string }) {
  const router = useRouter()
  // The quick check answers "which token is this?" in about a second; the full one adds context.
  const identity = useIdentity(q)
  const full = useVerdict(q)
  const saved = useStockChoices()

  const look =
    identity.data && full.data
      ? moreCautious(full.data.secondLook, identity.data)
      : (full.data?.secondLook ?? identity.data)
  const buzzed = useRef<string | null>(null)
  useEffect(() => {
    if (!look || Platform.OS !== 'android') return
    const key = `${q}:${look.verdict}`
    if (buzzed.current === key) return
    buzzed.current = key
    if (look.verdict === 'IMPOSTOR') Vibration.vibrate([0, 35, 65, 35])
    else if (look.verdict === 'REAL') Vibration.vibrate(15)
  }, [look, q])
  const retry = () => {
    if (identity.error) identity.refetch()
    if (full.error) full.refetch()
  }

  if (!look) {
    const error = full.error ?? identity.error
    const working = full.isFetching || identity.isFetching
    return (
      <ShellUiPage centered>
        <View className="items-center gap-4">
          {error && !working ? (
            <>
              <Text style={[T.bodyInk, { textAlign: 'center' }]}>Couldn’t check this, so treat it as unconfirmed.</Text>
              <Text style={[T.small, { textAlign: 'center' }]}>{error.message}</Text>
              <View style={{ alignSelf: 'stretch' }}>
                <YButton onPress={retry} variant="quiet">
                  Try again
                </YButton>
              </View>
            </>
          ) : (
            <>
              <ActivityIndicator color={C.ink} size="large" />
              <Text style={T.bodyInk}>
                {mayHoldAddress(q) ? 'Comparing with the issuers’ addresses…' : 'Finding the official tokens…'}
              </Text>
              <Text numberOfLines={2} style={[T.small, { maxWidth: 288, textAlign: 'center' }]}>
                {q}
              </Text>
            </>
          )}
        </View>
      </ShellUiPage>
    )
  }

  // Context written for a different verdict would contradict the one on screen.
  const card = full.data && full.data.verdict === look.verdict ? full.data : null
  const finding = mainFinding(look)
  const canBuy = look.verdict === 'REAL' && finding?.query.kind === 'address' && finding.stock && finding.officialToken

  const open = (mint: string) => router.push({ pathname: '/verdict', params: { q: mint } })

  return (
    <ShellUiPage>
      {look.tweet ? (
        <Text numberOfLines={3} style={[T.small, { fontStyle: 'italic' }]}>
          “{look.tweet.text}” — {look.tweet.author}
        </Text>
      ) : null}
      <LookUiVerdictCard
        action={finding ? <LookFeatureRemember finding={finding} onOpen={open} saved={saved} /> : undefined}
        buy={canBuy ? <LookFeatureBuy stock={finding.stock!} token={finding.officialToken!} /> : undefined}
        card={card}
        look={look}
        onOpen={open}
        savedMint={saved.choices.find((c) => c.stock.id === finding?.stock?.id)?.mint}
        waiting={full.isFetching}
      />
      {full.error && !full.isFetching ? (
        <Pressable accessibilityRole="button" onPress={retry} style={{ justifyContent: 'center', minHeight: 44 }}>
          <Text style={T.small}>
            The address check is done, but the details didn’t load. <Text style={{ color: C.ink }}>Try again</Text>
          </Text>
        </Pressable>
      ) : null}
    </ShellUiPage>
  )
}
