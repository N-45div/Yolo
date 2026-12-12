// "Remember my stock": the record, the text the wallet signs, and how a checked token relates to it.
// Plain TypeScript with no React Native imports, so it can be tested in Node.
import type { Finding } from './look-types'

export type StockChoice = {
  v: 1
  owner: string
  stock: { id: string; ticker: string; name: string }
  issuer: { id: string; name: string }
  symbol: string
  mint: string
  savedAt: string
  /** Base64 of the wallet's 64-byte signature over choiceMessage(). */
  signature: string
}

/** The exact text the wallet shows and signs. Rebuilt from the record to verify it later. */
export function choiceMessage(c: Omit<StockChoice, 'signature'>): string {
  return [
    'Yolo: remember my stock token',
    '',
    `When I check a ${c.stock.name} token, compare it with this one.`,
    'This is not a transaction. It moves nothing and costs nothing.',
    '',
    `Stock: ${c.stock.name} (${c.stock.ticker})`,
    `Issuer: ${c.issuer.name}`,
    `Symbol: ${c.symbol}`,
    `Token address: ${c.mint}`,
    'Token network: Solana mainnet',
    `My wallet: ${c.owner}`,
    `Saved: ${c.savedAt}`,
    `Record: ${c.v}/${c.stock.id}/${c.issuer.id}`,
  ].join('\n')
}

export const SIGNATURE_BYTES = 64

/** Wallets return either the message followed by the signature, or the signature alone. Anything else is refused. */
export function signatureFrom(payload: Uint8Array, message: Uint8Array): Uint8Array | null {
  if (payload.length === SIGNATURE_BYTES) return payload
  if (payload.length !== message.length + SIGNATURE_BYTES) return null
  for (let i = 0; i < message.length; i++) if (payload[i] !== message[i]) return null
  return payload.slice(message.length)
}

export type Relation =
  /** Exactly the saved address, and CoinGecko still lists it. */
  | 'same'
  /** A genuine token of the same stock, from another issuer. */
  | 'other-issuer'
  /** The saved issuer now lists another address for this stock. */
  | 'moved'
  /** Not an official token, so not the saved one either. */
  | 'not-it'
  /** Nothing saved for this stock, or no address was checked. */
  | 'none'

/** Compares a checked token with the saved one. CoinGecko decides what is official; the choice decides which is yours. */
export function relationTo(choice: StockChoice | undefined, f: Finding): Relation {
  if (!choice || f.query.kind !== 'address' || f.stock?.id !== choice.stock.id) return 'none'
  if (f.verdict !== 'REAL' || !f.officialToken) return 'not-it'
  if (f.officialToken.solanaMint === choice.mint) return 'same'
  return f.officialToken.issuerId === choice.issuer.id ? 'moved' : 'other-issuer'
}

/** False when CoinGecko no longer lists the saved address for its stock. */
export function stillListed(choice: StockChoice, f: Finding): boolean {
  return f.officialTokens.some((t) => t.solanaMint === choice.mint)
}

/** A stored record is only used if it has every field the signature covers. */
export function isChoice(x: unknown): x is StockChoice {
  const c = x as StockChoice | null
  return Boolean(
    c &&
    c.v === 1 &&
    [c.owner, c.symbol, c.mint, c.savedAt, c.signature, c.stock?.id, c.stock?.ticker, c.stock?.name].every(
      (s) => typeof s === 'string' && s.length > 0,
    ) &&
    typeof c.issuer?.id === 'string' &&
    typeof c.issuer.name === 'string',
  )
}
