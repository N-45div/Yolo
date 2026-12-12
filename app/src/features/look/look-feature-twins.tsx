import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { mainFinding, possessive } from '@/features/look/compare'
import type { SecondLook } from '@/features/look/look-types'
import { AddressPair } from '@/features/look/ui/address-pair'
import { shortMint } from '@/features/look/ui/look-ui-verdict-card'
import { C, F, T, YButton } from '@/features/look/ui/yolo'
import { useIdentity } from '@/features/look/use-identity'

// Only the two addresses are fixed. Names, symbols and verdicts come from the live check every time.
const REAL_TESLA = 'KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo'
const FAKE_TESLA = 'aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo'

function facts(look: SecondLook | undefined) {
  const f = look && mainFinding(look)
  return f?.token ? { finding: f, mint: f.token.mint, name: f.token.name, symbol: f.token.symbol } : null
}

export function LookFeatureTwins() {
  const router = useRouter()
  const realCheck = useIdentity(REAL_TESLA)
  const fakeCheck = useIdentity(FAKE_TESLA)
  const [realFirst] = useState(() => Math.random() < 0.5)
  const [picked, setPicked] = useState<string | null>(null)

  if (realCheck.error || fakeCheck.error) {
    return (
      <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[T.small, { flex: 1 }]}>Couldn’t load the live example.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (realCheck.error) realCheck.refetch()
            if (fakeCheck.error) fakeCheck.refetch()
          }}
          style={{ justifyContent: 'center', minHeight: 44, paddingLeft: 12 }}
        >
          <Text style={[T.small, { color: C.ink }]}>Try again</Text>
        </Pressable>
      </View>
    )
  }
  if (!realCheck.data || !fakeCheck.data) {
    return (
      <View style={{ alignItems: 'center', height: 208, justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel="Loading the live example" color={C.faint} />
      </View>
    )
  }

  const real = facts(realCheck.data)
  const fake = facts(fakeCheck.data)
  // The example only runs while it is still true.
  const holds =
    real &&
    fake &&
    realCheck.data.verdict === 'REAL' &&
    fakeCheck.data.verdict === 'IMPOSTOR' &&
    real.name === fake.name &&
    real.symbol === fake.symbol
  if (!holds) return null

  const issuer = real.finding.officialToken?.issuerName ?? 'the issuer'
  const right = picked === real.mint

  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={[T.h1, { fontSize: 20, lineHeight: 26 }]}>
          Two Teslas. One is fake.
        </Text>
        <Text style={T.rowSub}>Both are on Solana right now. Which one did {issuer} issue?</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {(realFirst ? [real, fake] : [fake, real]).map((t) => {
          const isReal = t.mint === real.mint
          const tone = isReal ? C.real : C.fake
          return (
            <Pressable
              accessibilityLabel={`${t.name}, ${t.symbol}, address ${shortMint(t.mint)}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: picked != null, selected: picked === t.mint }}
              disabled={picked != null}
              key={t.mint}
              onPress={() => setPicked(t.mint)}
              style={({ pressed }) => ({
                backgroundColor: C.card,
                borderColor: picked === t.mint ? tone : C.line,
                borderRadius: 12,
                borderWidth: 1,
                flex: 1,
                gap: 6,
                opacity: pressed ? 0.7 : 1,
                padding: 14,
              })}
            >
              <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>{t.symbol}</Text>
              <Text style={T.small}>{t.name}</Text>
              <Text style={T.mono}>{shortMint(t.mint)}</Text>
              <Text style={{ color: picked ? tone : C.faint, fontFamily: F.medium, fontSize: 12 }}>
                {picked ? (isReal ? 'Official' : 'Fake') : 'Choose'}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {picked ? (
        <View style={{ gap: 14 }}>
          <Text accessibilityLiveRegion="polite" style={T.bodyInk}>
            {right ? `Yes, that’s ${possessive(issuer)}. ` : 'That’s the fake one. '}
            <Text style={T.body}>
              Anyone can copy a name, a symbol and the end of an address. Yolo compares the whole address with the one
              CoinGecko lists for {issuer}.
            </Text>
          </Text>
          <AddressPair
            a={{ ...fake, color: C.fake, title: 'Fake' }}
            b={{ ...real, color: C.real, title: `Official · ${issuer}` }}
          />
          <YButton onPress={() => router.push({ pathname: '/verdict', params: { q: fake.mint } })} variant="quiet">
            See the full check
          </YButton>
        </View>
      ) : null}
      <Text style={T.tiny}>{realCheck.data.attribution}</Text>
    </View>
  )
}
