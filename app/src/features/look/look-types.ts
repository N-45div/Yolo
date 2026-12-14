// Shapes returned by the proxy's /verdict and /buy/quote routes (the parts the app uses).

export type Verdict = 'REAL' | 'IMPOSTOR' | 'UNVERIFIED' | 'NOT_A_STOCK' | 'NOT_FOUND'

export type OfficialToken = {
  coinId: string
  issuerId: string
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
  /** The issuer the shared token names itself after, if any. */
  claimedIssuer: string | null
  /** When CoinGecko's issuer list behind this answer was fetched. */
  registryFetchedAt: string | null
}

export type SolanaPayRequest = {
  recipient: string
  splToken: string | null
  amount: string | null
  label: string | null
  message: string | null
}

/** What /second-look returns. */
export type SecondLook = {
  input: string
  tweet: { url: string; author: string | null; text: string } | null
  solanaPay?: SolanaPayRequest | null
  verdict: Verdict
  findings: Finding[]
  attribution: string
}

export type StockGap = {
  ticker: string
  /** The issuer token the price is read from: the most traded one, not always the one checked. */
  primary: { symbol: string; issuerName: string; solanaMint: string } | null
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

export type XMentions = {
  query: string
  count: number
  more: boolean
  top: { url: string; author: string; followers: number | null; likes: number; text: string; at: string }[]
  source: string
}

export type Pay = 'SOL' | 'USDC'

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
  secondLook: SecondLook
  gap: StockGap | null
  social: XMentions | null
  attribution: string
}

export type BuyQuote = {
  pay: Pay
  inAmount: number
  stock: { id: string; ticker: string; name: string }
  token: { symbol: string; issuerName: string; mint: string }
  outTokens: number
  minOutTokens: number
  priceUsd: { fill: number; coingecko: number; payToken: number }
  deviationPct: number
  priceImpactPct: number
  route: string[]
  swapTransaction: string
  lastValidBlockHeight: number
  attribution: string
}

export type SellQuote = {
  receive: Pay
  inTokens: number
  outAmount: number
  minOutAmount: number
  paperValueUsd: number
  realizableUsd: number
  minRealizableUsd: number
  stock: { id: string; ticker: string; name: string }
  token: { symbol: string; issuerName: string; mint: string }
  priceUsd: { fill: number; coingecko: number; receiveToken: number }
  deviationPct: number
  priceImpactPct: number
  route: string[]
  swapTransaction: string
  lastValidBlockHeight: number
  attribution: string
}

export type StockSummary = {
  id: string
  ticker: string
  name: string
  image: string | null
  tokenizedPriceUsd: number | null
  tokenizedVolume24hUsd: number | null
}

export type StocksList = {
  stocks: StockSummary[]
  count: number
  attribution: string
}

export type StockChart = {
  id: string
  ticker: string
  symbol: string
  issuerName: string
  points: { t: number; price: number }[]
  officialClose: number | null
  closeAt: string
  pool: { address: string; name: string } | null
  attribution: string
}

export type WalletItem = {
  mint: string
  name: string
  symbol: string
  verdict: 'REAL' | 'IMPOSTOR' | 'UNVERIFIED'
  headline: string
  priceUsd: number | null
  reserveUsd?: number | null
  volume24hUsd?: number | null
  stock: { id: string; ticker: string; name: string } | null
  official: { symbol: string; issuerName: string; solanaMint: string } | null
}

export type WalletCheck = {
  items: WalletItem[]
  checked: number
  unknown: number
  /** Tokens whose check failed. They must never read as "all clear". */
  failed: number
  attribution: string
}
