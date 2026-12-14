import Ionicons from '@expo/vector-icons/Ionicons'
import * as Clipboard from 'expo-clipboard'
import { useState, type ReactNode } from 'react'
import { ActivityIndicator, Pressable, Share, Text, View } from 'react-native'

import { issuerSymbol, mainFinding, sharedEnds, shareSummary, verdictHeadline } from '@/features/look/compare'
import type {
  Fact,
  Finding,
  OfficialToken,
  SecondLook,
  SolanaPayRequest,
  Verdict,
  VerdictCard,
} from '@/features/look/look-types'
import { AddressPair } from '@/features/look/ui/address-pair'
import { LookUiChart } from '@/features/look/ui/look-ui-chart'
import { TokenSlab3D } from '@/features/look/ui/token-slab-3d'
import { C, F, hairline, pctColor, pctText, T, TONE, YRow } from '@/features/look/ui/yolo'
import { useStockChart } from '@/features/look/use-stock-chart'

const usd = (n: number, dp = 2) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
export const shortMint = (m: string) => `${m.slice(0, 4)}…${m.slice(-4)}`

export function LookUiStatus({ text, verdict }: { text?: string; verdict: Verdict }) {
  const t = TONE[verdict]
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
      <Ionicons color={t.color} name={t.icon} size={17} />
      <Text style={{ color: t.color, fontFamily: F.medium, fontSize: 13 }}>{text ?? t.text}</Text>
    </View>
  )
}

export function LookUiMint({ mint }: { mint: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Pressable
      accessibilityLabel="Copy mint address"
      accessibilityRole="button"
      hitSlop={14}
      onPress={async () => {
        await Clipboard.setStringAsync(mint)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      style={{ alignItems: 'center', flexDirection: 'row', gap: 4 }}
    >
      <Text style={T.mono}>{shortMint(mint)}</Text>
      <Ionicons color={C.faint} name={copied ? 'checkmark' : 'copy-outline'} size={13} />
    </Pressable>
  )
}

/** A row that opens or closes what is under it. */
function Fold({ children, right, title }: { children: ReactNode; right?: ReactNode; title: string }) {
  const [open, setOpen] = useState(false)
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={{
          ...hairline,
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          minHeight: 48,
          paddingVertical: 14,
        }}
      >
        <Text style={T.row}>{title}</Text>
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8 }}>
          {right}
          <Ionicons color={C.faint} name={open ? 'chevron-up' : 'chevron-down'} size={16} />
        </View>
      </Pressable>
      {open ? children : null}
    </View>
  )
}

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <Fold title={`${facts.length} sourced facts`}>
      {facts.map((f) => (
        <View key={f.id} style={{ gap: 2, paddingBottom: 12 }}>
          <Text style={T.rowSub}>{f.text}</Text>
          <Text style={T.tiny}>
            {f.id} · {f.source}
          </Text>
        </View>
      ))}
    </Fold>
  )
}

/** Official tokens for a stock, one row per issuer. Tapping one checks it. */
function IssuerList({
  onOpen,
  savedMint,
  ticker,
  title,
  tokens,
}: {
  onOpen(mint: string): void
  savedMint?: string
  ticker?: string
  title: string
  tokens: OfficialToken[]
}) {
  return (
    <View>
      <Text style={[T.label, { paddingBottom: 10 }]}>{title}</Text>
      {tokens.map((t) => (
        <Pressable
          accessibilityLabel={`${t.symbol} from ${t.issuerName}, address ${shortMint(t.solanaMint)}`}
          accessibilityRole="button"
          key={t.solanaMint}
          onPress={() => onOpen(t.solanaMint)}
          style={({ pressed }) => ({
            ...hairline,
            alignItems: 'center',
            flexDirection: 'row',
            gap: 10,
            minHeight: 56,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>{issuerSymbol(t.symbol, ticker)}</Text>
            <Text style={T.small}>
              {t.issuerName}
              {t.solanaMint === savedMint ? <Text style={{ color: C.real }}> · Saved by you</Text> : null}
            </Text>
          </View>
          <Text style={T.mono}>{shortMint(t.solanaMint)}</Text>
          <Ionicons color={C.faint} name="chevron-forward" size={15} />
        </Pressable>
      ))}
    </View>
  )
}

/** Price, chart and buying, only for a token whose address is official. */
function Market({ buy, card, finding }: { buy?: ReactNode; card: VerdictCard | null; finding: Finding }) {
  const chart = useStockChart(finding.stock?.id)
  const gap = card?.gap ?? null
  const close = gap?.official?.close ?? null
  const price = gap?.impliedStockPrice ?? chart.data?.points.at(-1)?.price ?? null
  const pct = gap?.gapPct ?? null
  const from = gap?.primary ?? null
  return (
    <View style={{ gap: 18, paddingBottom: 18 }}>
      {price != null ? (
        <View style={{ gap: 4 }}>
          <Text style={[T.big, { fontSize: 34 }]}>{usd(price)}</Text>
          {close != null && pct != null ? (
            <Text style={{ color: pctColor(pct), fontFamily: F.regular, fontSize: 14, fontVariant: ['tabular-nums'] }}>
              {price - close >= 0 ? '+' : '−'}
              {usd(Math.abs(price - close))} ({pctText(pct)}) <Text style={T.small}>vs Wall Street close</Text>
            </Text>
          ) : null}
          {from && from.solanaMint !== finding.officialToken?.solanaMint ? (
            <Text style={T.small}>
              Price and chart follow {issuerSymbol(from.symbol, finding.stock?.ticker)} ({from.issuerName}), the most
              traded {finding.stock?.name} token.
            </Text>
          ) : null}
        </View>
      ) : null}
      <LookUiChart chart={chart.data} color={pct != null ? pctColor(pct) : C.ink} loading={chart.isLoading} />
      {card?.gapNote ? <Text style={T.small}>{card.gapNote}</Text> : null}
      {buy}
    </View>
  )
}

/** Pre-sign safety banner when a Solana Pay payment URI was checked. */
function SolanaPayBanner({ pay, symbol, verdict }: { pay: SolanaPayRequest; symbol?: string; verdict: Verdict }) {
  const isFake = verdict === 'IMPOSTOR'
  const isReal = verdict === 'REAL'
  const color = isFake ? C.fake : isReal ? C.real : C.warn
  const title = isFake
    ? 'Do not approve this Solana Pay request'
    : isReal
      ? 'Solana Pay request uses an official token'
      : 'Solana Pay request — token unconfirmed'
  const summaryParts = [
    pay.label ? `From ${pay.label}` : null,
    pay.amount ? `asks for ${pay.amount}${symbol ? ` ${symbol}` : ''}` : null,
    `to ${shortMint(pay.recipient)}`,
  ].filter(Boolean)
  return (
    <View
      style={{
        backgroundColor: C.card,
        borderColor: isFake ? C.fake : C.line,
        borderRadius: 12,
        borderWidth: 1,
        gap: 6,
        padding: 14,
      }}
    >
      <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
        <Ionicons
          color={color}
          name={isFake ? 'shield-outline' : isReal ? 'shield-checkmark-outline' : 'alert-circle-outline'}
          size={16}
        />
        <Text style={{ color, fontFamily: F.medium, fontSize: 14 }}>{title}</Text>
      </View>
      <Text style={T.rowSub}>{summaryParts.join(' · ')}</Text>
      {pay.message ? <Text style={T.small}>“{pay.message}”</Text> : null}
    </View>
  )
}

const checkedAt = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

/**
 * The answer, in the order it matters: verdict, addresses, what to use instead, then context.
 * `look` can come from the quick check; `card` (AI text, market data) fills in when it arrives.
 */
export function LookUiVerdictCard({
  action,
  buy,
  card,
  look,
  onOpen,
  savedMint,
  waiting,
}: {
  /** How this token relates to the one the person saved, or the offer to save it. */
  action?: ReactNode
  buy?: ReactNode
  card: VerdictCard | null
  look: SecondLook
  onOpen(mint: string): void
  /** The address the person saved for this stock, if any. */
  savedMint?: string
  waiting: boolean
}) {
  const finding = mainFinding(look)
  if (!finding) return null
  const { officialToken: official, stock, token } = finding
  const real = look.verdict === 'REAL'
  const byAddress = finding.query.kind === 'address'
  const listOnly = real && !byAddress
  const compare = look.verdict === 'IMPOSTOR' && token && official
  const others = finding.officialTokens.filter((t) => t.solanaMint !== official?.solanaMint)
  const shareText = shareSummary(finding)
  const previewPrice = card?.gap?.impliedStockPrice ?? card?.gap?.token?.now ?? null
  const previewPct = card?.gap?.gapPct ?? null
  const activeMint = byAddress ? (token?.mint ?? official?.solanaMint) : official?.solanaMint
  const ends = compare ? sharedEnds(token.mint, official.solanaMint) : null
  const suffixTrick =
    ends && ends.end >= 3 && token ? `Vanity trick · ends with …${token.mint.slice(-ends.end)}` : undefined

  return (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 10 }}>
        <TokenSlab3D
          gapPositive={previewPct != null ? previewPct >= 0 : undefined}
          gapText={previewPct != null ? pctText(previewPct) : undefined}
          headline={verdictHeadline(finding)}
          issuerName={real && byAddress ? official?.issuerName : undefined}
          mint={activeMint ? shortMint(activeMint) : undefined}
          name={token?.name ?? stock?.name}
          priceText={previewPrice != null ? usd(previewPrice) : undefined}
          saved={Boolean(real && byAddress && official && official.solanaMint === savedMint)}
          statusText={listOnly ? 'Official tokens' : undefined}
          suffixTrick={suffixTrick}
          symbol={
            real && official
              ? issuerSymbol(official.symbol, stock?.ticker)
              : (token?.symbol ?? (stock ? `$${stock.ticker}` : undefined))
          }
          verdict={look.verdict}
        />
        {listOnly ? (
          <Text style={T.body}>Each issuer’s token is separate. Open the one you use to check its address.</Text>
        ) : null}
      </View>

      {look.solanaPay ? (
        <SolanaPayBanner pay={look.solanaPay} symbol={token?.symbol ?? official?.symbol} verdict={look.verdict} />
      ) : null}

      {action}

      {compare ? (
        <View style={{ gap: 6 }}>
          <AddressPair
            a={{ color: C.fake, mint: token.mint, name: token.name, symbol: token.symbol, title: 'What was shared' }}
            b={{
              color: C.real,
              mint: official.solanaMint,
              name: official.name,
              symbol: issuerSymbol(official.symbol, stock?.ticker),
              title: `${official.solanaMint === savedMint ? 'The one you saved' : 'Official'} · ${official.issuerName}`,
            }}
          />
          {official.solanaMint !== savedMint ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onOpen(official.solanaMint)}
              style={{ alignSelf: 'flex-start', justifyContent: 'center', minHeight: 44 }}
            >
              <Text style={[T.row, { color: C.real }]}>Open the official one ›</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {real && byAddress && official ? (
        <View>
          <YRow label="Issuer" value={official.issuerName} />
          <YRow label="Symbol" value={issuerSymbol(official.symbol, stock?.ticker)} />
          <YRow label="Address" value={<LookUiMint mint={official.solanaMint} />} />
        </View>
      ) : null}

      {!real && !compare && token ? (
        <View>
          <YRow label="It calls itself" value={`${token.name} (${token.symbol})`} />
          <YRow label="Address" value={<LookUiMint mint={token.mint} />} />
        </View>
      ) : null}

      {/* A ticker alone doesn't say which issuer, so nothing here may favour one. */}
      {listOnly ? null : card?.summary ? (
        <Text style={[T.body, { fontSize: 14, lineHeight: 21 }]}>{card.summary}</Text>
      ) : waiting ? (
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 63 }}>
          <ActivityIndicator color={C.faint} size="small" />
          <Text style={T.small}>Getting the details…</Text>
        </View>
      ) : null}

      {!listOnly && card?.risks.length ? (
        <View>
          {card.risks.map((r) => (
            <View key={r} style={{ ...hairline, paddingVertical: 12 }}>
              <Text style={T.rowSub}>{r}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {listOnly && finding.officialTokens.length ? (
        <IssuerList
          onOpen={onOpen}
          savedMint={savedMint}
          ticker={stock?.ticker}
          title={`Official ${stock?.name} tokens`}
          tokens={finding.officialTokens}
        />
      ) : null}
      {!real && !compare && finding.officialTokens.length ? (
        <IssuerList
          onOpen={onOpen}
          savedMint={savedMint}
          ticker={stock?.ticker}
          title={`Official ${stock?.name} tokens`}
          tokens={finding.officialTokens}
        />
      ) : null}

      <View>
        {real && byAddress ? (
          <Fold
            right={
              previewPrice != null ? (
                <Text style={{ color: C.sub, fontFamily: F.regular, fontSize: 13, fontVariant: ['tabular-nums'] }}>
                  {usd(previewPrice)}
                  {previewPct != null ? (
                    <Text style={{ color: pctColor(previewPct) }}> · {pctText(previewPct)}</Text>
                  ) : null}
                </Text>
              ) : undefined
            }
            title="Market details"
          >
            <Market buy={buy} card={card} finding={finding} />
          </Fold>
        ) : null}
        {shareText ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => Share.share({ message: shareText }).catch(() => {})}
            style={({ pressed }) => ({
              ...hairline,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'space-between',
              minHeight: 48,
              opacity: pressed ? 0.6 : 1,
              paddingVertical: 14,
            })}
          >
            <Text style={[T.row, { color: look.verdict === 'IMPOSTOR' ? C.fake : C.ink }]}>
              {look.verdict === 'IMPOSTOR'
                ? 'Warn the group'
                : look.verdict === 'REAL'
                  ? 'Share verified address'
                  : 'Share check'}
            </Text>
            <Ionicons color={look.verdict === 'IMPOSTOR' ? C.fake : C.faint} name="share-outline" size={16} />
          </Pressable>
        ) : null}
        {real && byAddress && others.length ? (
          <Fold title={`${others.length} other official ${stock?.name} token${others.length === 1 ? '' : 's'}`}>
            <IssuerList
              onOpen={onOpen}
              savedMint={savedMint}
              ticker={stock?.ticker}
              title="These are genuine, but separate tokens"
              tokens={others}
            />
          </Fold>
        ) : null}
        {card?.facts.length ? <Facts facts={card.facts} /> : null}
        <Text style={[T.tiny, { paddingTop: 10 }]}>
          {look.attribution}
          {finding.registryFetchedAt ? ` · Issuer list from ${checkedAt(finding.registryFetchedAt)}` : ''}
          {card?.writer.kind === 'ai' ? ' · Explained by Claude from the sourced facts' : ''}
        </Text>
      </View>
    </View>
  )
}
