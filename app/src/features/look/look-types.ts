// Shapes returned by the proxy's /verdict and /buy/quote routes (the parts the app uses).

export type Verdict = 'REAL' | 'IMPOSTOR' | 'NOT_A_STOCK' | 'NOT_FOUND'

export type OfficialToken = {
  coinId: string
  symbol: string
  name: string
  issuerName: string
  solanaMint: string
  reserveUsd: number | null
}

export type Finding = {
  query: { kind: 'address' | 'ticker' | 'name'; value: string }
  verdict: Verdict
  headline: string
  stock: { id: string; ticker: string; name: string; image: string | null } | null
  officialToken: OfficialToken | null
  officialTokens: OfficialToken[]
  token: { mint: string; name: string; symbol: string; reserveUsd: number; volume24hUsd: number } | null
  safety: { holders: number | null; gtScore: number | null; warnings: string[] } | null
  lookalikes: { mint: string; name: string; symbol: string; reserveUsd: number }[]
  reasons: string[]
}

export type StockGap = {
  ticker: string
  market: { wallStreetOpen: boolean; lastClose: string; nextOpen: string }
  official: { close: number; source: { provider: string } } | null
  token: { now: number; atClose: number } | null
  gapPct: number | null
  impliedStockPrice: number | null
  livePremiumPct: number | null
  lowLiquidity: boolean
  reasons: string[]
}

export type Fact = { id: string; text: string; source: string }

export type VerdictCard = {
  verdict: Verdict
  label: string
  headline: string
  summary: string
  gapNote: string | null
  risks: string[]
  facts: Fact[]
  factIds: string[]
  writer: { kind: 'ai'; model: string; ms: number } | { kind: 'template'; reason: string }
  secondLook: { input: string; tweet: { url: string; author: string | null; text: string } | null; findings: Finding[] }
  gap: StockGap | null
  attribution: string
}

export type BuyQuote = {
  stock: { id: string; ticker: string; name: string }
  token: { symbol: string; issuerName: string; mint: string }
  inSol: number
  outTokens: number
  minOutTokens: number
  priceUsd: { fill: number; coingecko: number; sol: number }
  deviationPct: number
  priceImpactPct: number
  route: string[]
  swapTransaction: string
  lastValidBlockHeight: number
  attribution: string
}
