// Pure helpers for the address check (no React Native imports, so the proxy's test runner covers them).
import type { Finding, SecondLook, Verdict } from './look-types'

const ADDRESS = /[1-9A-HJ-NP-Za-km-z]{32,44}/

/** Could this text lead to a token address? Plain tickers can't, so they skip the quick check. */
export function mayHoldAddress(text: string): boolean {
  return ADDRESS.test(text) || /(?:https?:\/\/|solana:)/i.test(text)
}

/** How many characters two addresses share at the start and at the end. Case matters in an address. */
export function sharedEnds(a: string, b: string): { start: number; end: number } {
  if (a === b) return { start: a.length, end: 0 }
  const max = Math.min(a.length, b.length)
  let start = 0
  while (start < max && a[start] === b[start]) start++
  let end = 0
  while (end < max - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  return { start, end }
}

export function sharedEndsText({ start, end }: { start: number; end: number }): string {
  const chars = (n: number) => (n === 1 ? 'character' : `${n} characters`)
  if (start && end) return `The first ${chars(start)} and the last ${chars(end)} match. The rest doesn’t.`
  if (end) return `Only the last ${chars(end)} match${end === 1 ? 'es' : ''}.`
  if (start) return `Only the first ${chars(start)} match${start === 1 ? 'es' : ''}.`
  return 'The two addresses have nothing in common at either end.'
}

const CAUTION: Record<Verdict, number> = { IMPOSTOR: 4, UNVERIFIED: 3, NOT_FOUND: 2, NOT_A_STOCK: 1, REAL: 0 }

/** When the quick and the full check disagree, the safer answer wins. */
export function moreCautious<T extends { verdict: Verdict }>(a: T, b: T): T {
  return CAUTION[b.verdict] > CAUTION[a.verdict] ? b : a
}

export function mainFinding(look: Pick<SecondLook, 'findings' | 'verdict'>): Finding | undefined {
  return look.findings.find((f) => f.verdict === look.verdict) ?? look.findings[0]
}

/** "Ondo Finance’s", but "xStocks’". */
export const possessive = (name: string) => name + (name.endsWith('s') ? '’' : '’s')

/** Issuers write TSLAx and NVDAon; the registry stores capitals. */
export function issuerSymbol(symbol: string, ticker: string | undefined): string {
  if (!ticker || !symbol.startsWith(ticker)) return symbol
  const suffix = symbol.slice(ticker.length)
  return ['X', 'ON'].includes(suffix) ? ticker + suffix.toLowerCase() : symbol
}

/** The verdict in a few words, written by rules so it is the same before and after the AI text arrives. */
export function verdictHeadline(f: Finding): string {
  const stock = f.stock?.name
  const official = f.officialToken
  if (f.verdict === 'REAL' && stock && official) {
    if (f.query.kind === 'address') return `${possessive(official.issuerName)} official ${stock} token`
    const n = f.officialTokens.length
    return n > 1 ? `${stock} has ${n} official tokens` : `${stock} has one official token`
  }
  if (f.verdict === 'IMPOSTOR' && stock) {
    return f.claimedIssuer && official
      ? `This isn’t ${possessive(official.issuerName)} ${stock} token`
      : `This isn’t an official ${stock} token`
  }
  if (f.verdict === 'UNVERIFIED') return stock ? `We can’t confirm this ${stock} token` : 'We can’t confirm this token'
  return f.headline.replace(/\.$/, '')
}

/** Crisp plain-text summary for Android's native Share Sheet ("Warn the group" / "Share verified address"). */
export function shareSummary(f: Finding): string | null {
  if (f.query.kind !== 'address') return null
  const stock = f.stock?.name
  const o = f.officialToken
  const t = f.token
  if (f.verdict === 'IMPOSTOR' && t) {
    const officialLine =
      o && stock ? ` Official ${o.issuerName} ${issuerSymbol(o.symbol, f.stock?.ticker)}: ${o.solanaMint}.` : ''
    return `Heads up — ${t.name} (${t.symbol}, ${t.mint}) is NOT an official${stock ? ` ${stock}` : ''} stock token on Solana.${officialLine} Checked with Yolo (Data by CoinGecko API).`
  }
  if (f.verdict === 'REAL' && o && stock) {
    const sym = issuerSymbol(o.symbol, f.stock?.ticker)
    return `Verified official ${stock} token on Solana: ${o.issuerName}'s ${sym} (${o.solanaMint}). Checked with Yolo (Data by CoinGecko API).`
  }
  if (f.verdict === 'UNVERIFIED' && t) {
    return `Unverified token on Solana: ${t.name} (${t.symbol}, ${t.mint}) is not in CoinGecko's official issuer registry. Checked with Yolo (Data by CoinGecko API).`
  }
  return null
}
