import Ionicons from '@expo/vector-icons/Ionicons'
import * as Clipboard from 'expo-clipboard'
import { useState, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'

import type { Fact, OfficialToken, StockGap, Verdict, VerdictCard } from '@/features/look/look-types'

const BADGE: Record<Verdict, { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  REAL: { bg: 'bg-green-600', fg: 'text-white', icon: 'shield-checkmark' },
  IMPOSTOR: { bg: 'bg-red-600', fg: 'text-white', icon: 'warning' },
  NOT_A_STOCK: { bg: 'bg-amber-500', fg: 'text-black', icon: 'help-circle' },
  NOT_FOUND: { bg: 'bg-gray-500', fg: 'text-white', icon: 'search' },
}

export function LookUiBadge({ verdict, label }: { verdict: Verdict; label: string }) {
  const b = BADGE[verdict]
  return (
    <View className={`flex-row items-center gap-2 self-start rounded-full px-4 py-2 ${b.bg}`}>
      <Ionicons color={b.fg === 'text-white' ? '#fff' : '#000'} name={b.icon} size={18} />
      <Text className={`text-base font-bold uppercase tracking-wide ${b.fg}`}>{label}</Text>
    </View>
  )
}

export function LookUiSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2 rounded-2xl border border-gray-200 p-4 dark:border-gray-800">
      <Text className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</Text>
      {children}
    </View>
  )
}

const usd = (n: number, dp = 2) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
const compactUsd = (n: number) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}k` : usd(n, 0)
export const shortMint = (m: string) => `${m.slice(0, 4)}…${m.slice(-4)}`

export function LookUiMint({ mint }: { mint: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Pressable
      accessibilityLabel="Copy mint address"
      className="flex-row items-center gap-1"
      onPress={async () => {
        await Clipboard.setStringAsync(mint)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      <Text className="font-mono text-sm text-gray-700 dark:text-gray-300">{shortMint(mint)}</Text>
      <Ionicons color="#6B7280" name={copied ? 'checkmark' : 'copy-outline'} size={14} />
    </Pressable>
  )
}

export function LookUiOfficialToken({ token, label }: { token: OfficialToken; label: string }) {
  return (
    <LookUiSection title={label}>
      <View className="flex-row items-center justify-between">
        <View className="gap-1">
          <Text className="text-lg font-bold text-gray-900 dark:text-gray-100">{token.symbol}</Text>
          <Text className="text-sm text-gray-500">{token.issuerName}</Text>
        </View>
        <View className="items-end gap-1">
          <LookUiMint mint={token.solanaMint} />
          {token.reserveUsd != null ? (
            <Text className="text-sm text-gray-500">{compactUsd(token.reserveUsd)} liquidity</Text>
          ) : null}
        </View>
      </View>
    </LookUiSection>
  )
}

export function LookUiGap({ gap, note }: { gap: StockGap; note: string | null }) {
  const pct = gap.gapPct
  const up = (pct ?? 0) >= 0
  return (
    <LookUiSection title={gap.market.wallStreetOpen ? 'Token vs Wall Street' : 'Live gap · Wall Street closed'}>
      {pct != null && gap.impliedStockPrice != null && gap.official ? (
        <View className="flex-row items-end justify-between">
          <View>
            <Text className="text-sm text-gray-500">Last close</Text>
            <Text className="text-xl font-semibold text-gray-900 dark:text-gray-100">{usd(gap.official.close)}</Text>
          </View>
          <Ionicons color="#9CA3AF" name="arrow-forward" size={20} />
          <View className="items-end">
            <Text className="text-sm text-gray-500">Onchain now</Text>
            <Text className="text-xl font-semibold text-gray-900 dark:text-gray-100">{usd(gap.impliedStockPrice)}</Text>
            <Text className={`text-base font-bold ${up ? 'text-green-600' : 'text-red-600'}`}>
              {up ? '+' : ''}
              {pct}%
            </Text>
          </View>
        </View>
      ) : (
        <Text className="text-sm text-gray-500">{gap.reasons[0] ?? 'No gap available.'}</Text>
      )}
      {note ? <Text className="leading-relaxed text-gray-700 dark:text-gray-300">{note}</Text> : null}
      <Text className="text-xs text-gray-400">Where onchain trading prices the stock. Not a forecast.</Text>
    </LookUiSection>
  )
}

export function LookUiFacts({ facts }: { facts: Fact[] }) {
  const [open, setOpen] = useState(false)
  return (
    <LookUiSection title={`Sources · ${facts.length} facts`}>
      <Pressable className="flex-row items-center gap-1" onPress={() => setOpen((v) => !v)}>
        <Text className="text-sm font-medium text-blue-600">{open ? 'Hide' : 'Show'} every number and its source</Text>
        <Ionicons color="#2563EB" name={open ? 'chevron-up' : 'chevron-down'} size={14} />
      </Pressable>
      {open
        ? facts.map((f) => (
            <View className="gap-0.5" key={f.id}>
              <Text className="text-sm text-gray-800 dark:text-gray-200">
                <Text className="font-mono text-gray-400">{f.id} </Text>
                {f.text}
              </Text>
              <Text className="text-xs text-gray-400">{f.source}</Text>
            </View>
          ))
        : null}
    </LookUiSection>
  )
}

export function LookUiVerdictCard({ card, footer }: { card: VerdictCard; footer?: ReactNode }) {
  const finding = card.secondLook.findings.find((f) => f.verdict === card.verdict) ?? card.secondLook.findings[0]
  const official = finding?.officialToken
  return (
    <View className="gap-4">
      <LookUiBadge label={card.label} verdict={card.verdict} />
      <Text className="text-2xl font-bold leading-tight text-gray-900 dark:text-gray-50">{card.headline}</Text>
      <Text className="text-base leading-relaxed text-gray-700 dark:text-gray-300">{card.summary}</Text>

      {finding?.token && card.verdict !== 'REAL' ? (
        <LookUiSection title="What was shared">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-gray-900 dark:text-gray-100">
              {finding.token.name} ({finding.token.symbol})
            </Text>
            <LookUiMint mint={finding.token.mint} />
          </View>
        </LookUiSection>
      ) : null}

      {official ? (
        <LookUiOfficialToken label={card.verdict === 'REAL' ? 'Official token' : 'The real one'} token={official} />
      ) : null}

      {footer}

      {card.gap ? <LookUiGap gap={card.gap} note={card.gapNote} /> : null}

      {card.risks.length ? (
        <LookUiSection title="Risks">
          {card.risks.map((r) => (
            <View className="flex-row gap-2" key={r}>
              <Ionicons color="#F59E0B" name="alert-circle-outline" size={16} style={{ marginTop: 2 }} />
              <Text className="flex-1 leading-relaxed text-gray-700 dark:text-gray-300">{r}</Text>
            </View>
          ))}
        </LookUiSection>
      ) : null}

      <LookUiFacts facts={card.facts} />

      <Text className="text-center text-xs text-gray-400">
        {card.attribution}
        {card.writer.kind === 'ai' ? ' · Written by Claude from these facts' : ''}
      </Text>
    </View>
  )
}
