import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { issuerSymbol, possessive } from '@/features/look/compare'
import type { Finding } from '@/features/look/look-types'
import { relationTo, stillListed } from '@/features/look/stock-choice'
import { shortMint } from '@/features/look/ui/look-ui-verdict-card'
import { C, F, T, YButton } from '@/features/look/ui/yolo'
import type { useStockChoices } from '@/features/look/use-stock-choices'
import { formatError } from '@/features/wallet/util/format-error'
import { isWalletCancel } from '@/features/wallet/util/is-wallet-cancel'

function Link({ children, color = C.ink, onPress }: { children: string; color?: string; onPress(): void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ justifyContent: 'center', minHeight: 44 }}>
      <Text style={[T.row, { color }]}>{children}</Text>
    </Pressable>
  )
}

/** Saves the token on screen as "my" token for this stock, or says how it relates to the saved one. */
export function LookFeatureRemember({
  finding,
  onOpen,
  saved,
}: {
  finding: Finding
  onOpen(mint: string): void
  saved: ReturnType<typeof useStockChoices>
}) {
  const { account, connect } = useMobileWallet()
  const [error, setError] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState(false)
  const { stock, officialToken: token } = finding
  if (!stock) return null

  const choice = saved.choices.find((c) => c.stock.id === stock.id)
  const relation = relationTo(choice, finding)
  const real = finding.verdict === 'REAL' && finding.query.kind === 'address' && token
  if (relation === 'none' && !real) return null

  const run = (action: () => Promise<unknown>) => {
    setError(null)
    action().catch((e) => {
      if (!isWalletCancel(e)) setError(formatError(e))
    })
  }
  const sign = () =>
    run(async () => {
      await saved.save.mutateAsync(finding)
      setJustSaved(true)
    })
  const thisSymbol = token ? issuerSymbol(token.symbol, stock.ticker) : ''
  const other = finding.officialTokens.find((t) => t.solanaMint !== token?.solanaMint)

  let title = `Remember this ${stock.name}`
  let body = `Yolo will compare every ${stock.name} link with this exact address. Your wallet signs the choice. No transaction, no fee.`
  let color: string = C.ink
  if (choice && relation === 'same') {
    title = justSaved ? `${possessive(choice.issuer.name)} ${stock.name} saved` : 'This is the one you saved'
    body = justSaved
      ? `Your signature was checked on this phone. Share any ${stock.name} link to Yolo to compare it.`
      : `Saved ${new Date(choice.savedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}. The whole address matches.`
    color = C.real
  } else if (choice && relation === 'other-issuer') {
    title = 'Not the one you saved'
    body = `This is ${possessive(token?.issuerName ?? 'another issuer')} token. It’s genuine, but you saved ${possessive(choice.issuer.name)} ${choice.symbol} (${shortMint(choice.mint)}). They are separate tokens.`
    color = C.warn
  } else if (choice && relation === 'moved') {
    title = `${choice.issuer.name} lists a different address now`
    body = `You saved ${shortMint(choice.mint)}. Check with the issuer before you use either one.`
    color = C.warn
  } else if (choice && relation === 'not-it') {
    title = 'Not the one you saved'
    body = stillListed(choice, finding)
      ? `You saved ${possessive(choice.issuer.name)} ${choice.symbol} (${shortMint(choice.mint)}).`
      : `You saved ${possessive(choice.issuer.name)} ${choice.symbol}, but CoinGecko no longer lists that address.`
    color = C.fake
  }

  const offer = real && relation !== 'same'
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ backgroundColor: C.card, borderColor: C.line, borderRadius: 12, borderWidth: 1, gap: 12, padding: 16 }}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ color, fontFamily: F.medium, fontSize: 15 }}>{title}</Text>
        <Text style={[T.rowSub, { lineHeight: 20 }]}>{body}</Text>
      </View>

      {relation === 'none' ? (
        account ? (
          <YButton loading={saved.save.isPending} onPress={sign}>
            Sign my choice
          </YButton>
        ) : (
          <YButton onPress={() => run(connect)}>Connect wallet</YButton>
        )
      ) : null}

      {relation === 'same' && justSaved && other ? (
        <YButton onPress={() => onOpen(other.solanaMint)} variant="quiet">
          {`Try it on ${possessive(other.issuerName)} ${stock.name}`}
        </YButton>
      ) : null}

      {choice && relation !== 'none' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {relation !== 'same' ? <Link onPress={() => onOpen(choice.mint)}>Open my saved one</Link> : null}
          {offer ? (
            <Link color={C.sub} onPress={sign}>
              {saved.save.isPending ? 'Waiting for your wallet…' : `Save ${thisSymbol} instead`}
            </Link>
          ) : null}
          {relation === 'same' ? (
            <Link color={C.sub} onPress={() => saved.forget(choice)}>
              Forget it
            </Link>
          ) : null}
        </View>
      ) : null}
      {error ? <Text style={[T.small, { color: C.fake }]}>{error}</Text> : null}
    </View>
  )
}
