import Ionicons from '@expo/vector-icons/Ionicons'
import * as Clipboard from 'expo-clipboard'
import { useState, type ReactNode } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

import type { Fact, OfficialToken, StockGap, Verdict, VerdictCard, XMentions } from '@/features/look/look-types'
import { LookUiChart } from '@/features/look/ui/look-ui-chart'
import { C, F, hairline, pctColor, pctText, T, TONE, YRow, YSection } from '@/features/look/ui/yolo'
import { useStockChart } from '@/features/look/use-stock-chart'

const usd = (n: number, dp = 2) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
const compactUsd = (n: number) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}k` : usd(n, 0)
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
      hitSlop={10}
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

function TokenLine({ title, titleColor, token }: { title: string; titleColor?: string; token: OfficialToken }) {
  return (
    <View
      style={{
        backgroundColor: C.card,
        borderColor: C.line,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
      }}
    >
      <View style={{ gap: 3 }}>
        <Text style={[T.small, titleColor ? { color: titleColor } : null]}>{title}</Text>
        <Text style={{ color: C.ink, fontFamily: F.medium, fontSize: 15 }}>
          {token.symbol} · {token.issuerName}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 3 }}>
        <LookUiMint mint={token.solanaMint} />
        {token.reserveUsd != null ? <Text style={T.small}>{compactUsd(token.reserveUsd)} liquidity</Text> : null}
      </View>
    </View>
  )
}

export function LookUiGap({ gap, note }: { gap: StockGap; note: string | null }) {
  const pct = gap.gapPct
  if (pct == null || gap.impliedStockPrice == null || !gap.official) {
    return gap.reasons[0] ? <Text style={T.small}>{gap.reasons[0]}</Text> : null
  }
  return (
    <View style={{ gap: 8 }}>
      <View
        style={{
          ...hairline,
          borderBottomColor: C.line,
          borderBottomWidth: 1,
          flexDirection: 'row',
          paddingVertical: 16,
        }}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={T.small}>Last close</Text>
          <Text style={T.big}>{usd(gap.official.close)}</Text>
        </View>
        <View style={{ borderLeftColor: C.line, borderLeftWidth: 1, flex: 1, gap: 4, paddingLeft: 16 }}>
          <Text style={T.small}>{gap.market.wallStreetOpen ? 'Token now' : 'Onchain now'}</Text>
          <Text style={T.big}>{usd(gap.impliedStockPrice)}</Text>
          <Text style={{ color: pctColor(pct), fontFamily: F.regular, fontSize: 13 }}>{pctText(pct)}</Text>
        </View>
      </View>
      <Text style={T.small}>{note ?? 'Where the token trades, not a forecast.'}</Text>
    </View>
  )
}

export function LookUiSocial({ social }: { social: XMentions }) {
  return (
    <YSection title="Who’s pushing it on X">
      <Text style={[T.rowSub, { color: C.fake }]}>
        {social.more ? `${social.count}+` : social.count} post{social.count === 1 ? '' : 's'} in the last 24 hours
        mention this mint
      </Text>
      {social.top.slice(0, 2).map((p) => (
        <Pressable
          accessibilityRole="link"
          key={p.url}
          onPress={() => Linking.openURL(p.url)}
          style={{ ...hairline, gap: 3, paddingTop: 10 }}
        >
          <Text style={T.label}>
            @{p.author}
            <Text style={T.small}>
              {p.followers != null ? `  ${p.followers.toLocaleString('en-US')} followers` : ''} · {p.likes} likes
            </Text>
          </Text>
          <Text numberOfLines={2} style={T.rowSub}>
            {p.text}
          </Text>
        </Pressable>
      ))}
      <Text style={T.tiny}>{social.source}</Text>
    </YSection>
  )
}

export function LookUiFacts({ facts }: { facts: Fact[] }) {
  const [open, setOpen] = useState(false)
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen((v) => !v)}
        style={{
          ...hairline,
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 14,
        }}
      >
        <Text style={T.row}>{facts.length} sourced facts</Text>
        <Ionicons color={C.faint} name={open ? 'chevron-up' : 'chevron-down'} size={16} />
      </Pressable>
      {open
        ? facts.map((f) => (
            <View key={f.id} style={{ gap: 2, paddingBottom: 12 }}>
              <Text style={T.rowSub}>{f.text}</Text>
              <Text style={T.tiny}>
                {f.id} · {f.source}
              </Text>
            </View>
          ))
        : null}
    </View>
  )
}

export function LookUiVerdictCard({ card, footer }: { card: VerdictCard; footer?: ReactNode }) {
  const finding = card.secondLook.findings.find((f) => f.verdict === card.verdict) ?? card.secondLook.findings[0]
  const official = finding?.officialToken
  const real = card.verdict === 'REAL'
  const chart = useStockChart(real ? finding?.stock?.id : undefined)
  const close = card.gap?.official?.close ?? null
  const price = card.gap?.impliedStockPrice ?? chart.data?.points.at(-1)?.price ?? null
  const pct = card.gap?.gapPct ?? null
  // With only a ticker shared, no token was checked: we're showing which one is official.
  const statusText = real && finding?.query.kind !== 'address' ? 'The official token' : undefined
  const priceFrom = card.gap?.primary ?? null
  const lineColor = pct != null ? pctColor(pct) : C.ink

  return (
    <View style={{ gap: 24 }}>
      {real && official && finding?.stock ? (
        <View style={{ gap: 18 }}>
          <View style={{ gap: 4 }}>
            <LookUiStatus text={statusText} verdict={card.verdict} />
            <Text style={[T.small, { fontSize: 13, marginTop: 6 }]}>
              {official.symbol} · {official.issuerName} · {finding.stock.name}
            </Text>
            {price != null ? (
              <Text
                accessibilityRole="header"
                style={{
                  color: C.ink,
                  fontFamily: F.light,
                  fontSize: 42,
                  fontVariant: ['tabular-nums'],
                  letterSpacing: -1.2,
                }}
              >
                {usd(price)}
              </Text>
            ) : null}
            {price != null && close != null && pct != null ? (
              <Text
                style={{ color: pctColor(pct), fontFamily: F.regular, fontSize: 14, fontVariant: ['tabular-nums'] }}
              >
                {price - close >= 0 ? '+' : '−'}
                {usd(Math.abs(price - close))} ({pctText(pct)}) <Text style={T.small}>vs Wall Street close</Text>
              </Text>
            ) : null}
            {price != null && priceFrom && priceFrom.solanaMint !== official.solanaMint ? (
              <Text style={T.small}>
                Price and chart follow {priceFrom.symbol} ({priceFrom.issuerName}), the most traded {finding.stock.name}{' '}
                token.
              </Text>
            ) : null}
          </View>
          <LookUiChart chart={chart.data} color={lineColor} loading={chart.isLoading} />
          <View style={{ gap: 8 }}>
            <Text style={[T.bodyInk, { fontFamily: F.medium, fontSize: 15 }]}>{card.headline}</Text>
            <Text style={[T.body, { fontSize: 14, lineHeight: 21 }]}>{card.summary}</Text>
            {card.gapNote ? <Text style={T.small}>{card.gapNote}</Text> : null}
          </View>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <LookUiStatus verdict={card.verdict} />
          <Text accessibilityRole="header" style={T.h1}>
            {card.headline}
          </Text>
          <Text style={[T.body, { fontSize: 14, lineHeight: 21 }]}>{card.summary}</Text>
        </View>
      )}

      {finding?.token && !real ? (
        <View>
          <YRow label="What was shared" value={<LookUiMint mint={finding.token.mint} />} />
          <YRow label="It calls itself" value={`${finding.token.name} (${finding.token.symbol})`} />
          {card.risks.map((r) => (
            <View key={r} style={{ ...hairline, paddingVertical: 12 }}>
              <Text style={T.rowSub}>{r}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {card.social && card.social.count > 0 ? <LookUiSocial social={card.social} /> : null}

      {official && !real ? (
        <TokenLine
          title={card.verdict === 'UNVERIFIED' ? 'A listed official token' : 'The real one'}
          titleColor={C.real}
          token={official}
        />
      ) : null}

      {footer}

      {!real && card.gap ? <LookUiGap gap={card.gap} note={card.gapNote} /> : null}

      {real && card.risks.length ? (
        <View>
          {card.risks.map((r) => (
            <View key={r} style={{ ...hairline, paddingVertical: 12 }}>
              <Text style={T.rowSub}>{r}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {real && official ? <TokenLine title="Official token" token={official} /> : null}

      <View style={{ gap: 10 }}>
        <LookUiFacts facts={card.facts} />
        <Text style={T.tiny}>
          {card.attribution}
          {card.writer.kind === 'ai' ? ' · Written by Claude from these facts' : ''}
        </Text>
      </View>
    </View>
  )
}
