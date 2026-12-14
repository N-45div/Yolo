// Run with `npm test` in app/. Uses real Ed25519 keys, no mocks.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { generateKeyPair, getAddressFromPublicKey, getBase64Decoder, signBytes } from '@solana/kit'

import { issuerSymbol, mayHoldAddress, shareSummary } from '../src/features/look/compare'
import type { Finding, OfficialToken, Verdict } from '../src/features/look/look-types'
import {
  choiceMessage,
  isChoice,
  relationTo,
  signatureFrom,
  stillListed,
  type StockChoice,
} from '../src/features/look/stock-choice'
import { verifyChoice } from '../src/features/look/verify-choice'

const ONDO = 'KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo'
const XSTOCK = 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB'
const FAKE = 'aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo'

async function signedChoice() {
  const keys = await generateKeyPair()
  const record: Omit<StockChoice, 'signature'> = {
    v: 1,
    owner: await getAddressFromPublicKey(keys.publicKey),
    stock: { id: 'tesla', ticker: 'TSLA', name: 'Tesla' },
    issuer: { id: 'ondo', name: 'Ondo Finance' },
    symbol: 'TSLAon',
    mint: ONDO,
    savedAt: '2026-12-13T09:00:00.000Z',
  }
  const signature = await signBytes(keys.privateKey, new TextEncoder().encode(choiceMessage(record)))
  return { ...record, signature: getBase64Decoder().decode(signature) } as StockChoice
}

const token = (solanaMint: string, issuerId: string) => ({ solanaMint, issuerId }) as OfficialToken
function finding(verdict: Verdict, official: OfficialToken, kind: 'address' | 'ticker' = 'address', stockId = 'tesla') {
  return {
    query: { kind, value: '' },
    verdict,
    stock: { id: stockId },
    officialToken: official,
    officialTokens: [token(ONDO, 'ondo'), token(XSTOCK, 'xstocks')],
  } as unknown as Finding
}

test('a choice signed by its own wallet verifies', async () => {
  assert.equal(await verifyChoice(await signedChoice()), true)
})

test('changing any part of a saved choice breaks it', async () => {
  const c = await signedChoice()
  assert.equal(await verifyChoice({ ...c, mint: FAKE }), false)
  assert.equal(await verifyChoice({ ...c, issuer: { ...c.issuer, name: 'xStocks' } }), false)
  assert.equal(await verifyChoice({ ...c, issuer: { ...c.issuer, id: 'xstocks' } }), false)
  assert.equal(await verifyChoice({ ...c, savedAt: '2026-12-14T09:00:00.000Z' }), false)
})

test('another wallet’s signature is refused', async () => {
  const [mine, theirs] = [await signedChoice(), await signedChoice()]
  assert.equal(await verifyChoice({ ...mine, signature: theirs.signature }), false)
  assert.equal(await verifyChoice({ ...mine, owner: theirs.owner }), false)
  assert.equal(await verifyChoice({ ...mine, signature: '' }), false)
})

test('both ways wallets return a signed message are read, and nothing else', () => {
  const message = new TextEncoder().encode('hello')
  const signature = new Uint8Array(64).fill(7)
  assert.deepEqual(signatureFrom(signature, message), signature)
  assert.deepEqual(signatureFrom(new Uint8Array([...message, ...signature]), message), signature)
  assert.equal(signatureFrom(new Uint8Array([...new TextEncoder().encode('hellO'), ...signature]), message), null)
  assert.equal(signatureFrom(new Uint8Array(10), message), null)
})

test('a checked token is compared with the saved one', async () => {
  const c = await signedChoice()
  assert.equal(relationTo(c, finding('REAL', token(ONDO, 'ondo'))), 'same')
  assert.equal(relationTo(c, finding('REAL', token(XSTOCK, 'xstocks'))), 'other-issuer')
  assert.equal(relationTo(c, finding('REAL', token(FAKE, 'ondo'))), 'moved')
  // The official token shown beside a fake must never make the fake look saved.
  assert.equal(relationTo(c, finding('IMPOSTOR', token(ONDO, 'ondo'))), 'not-it')
  assert.equal(relationTo(c, finding('REAL', token(ONDO, 'ondo'), 'ticker')), 'none')
  assert.equal(relationTo(c, finding('REAL', token(ONDO, 'ondo'), 'address', 'apple')), 'none')
  assert.equal(relationTo(undefined, finding('REAL', token(ONDO, 'ondo'))), 'none')
})

test('a saved address that CoinGecko drops is noticed', async () => {
  const c = await signedChoice()
  assert.equal(stillListed(c, finding('REAL', token(ONDO, 'ondo'))), true)
  assert.equal(stillListed({ ...c, mint: FAKE }, finding('REAL', token(ONDO, 'ondo'))), false)
})

test('damaged records in storage are ignored', async () => {
  const c = await signedChoice()
  assert.equal(isChoice(c), true)
  assert.equal(isChoice(null), false)
  assert.equal(isChoice({ ...c, stock: undefined }), false)
  assert.equal(isChoice({ ...c, v: 2 }), false)
})

test('symbols are written the way issuers write them', () => {
  assert.equal(issuerSymbol('TSLAX', 'TSLA'), 'TSLAx')
  assert.equal(issuerSymbol('TSLAON', 'TSLA'), 'TSLAon')
  assert.equal(issuerSymbol('TSLA', 'TSLA'), 'TSLA')
  assert.equal(issuerSymbol('PREOPAI', 'OPENAI'), 'PREOPAI')
})

test('mayHoldAddress recognises solana pay URIs as well as links and mints', () => {
  assert.equal(mayHoldAddress(`solana:7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU?spl-token=${FAKE}`), true)
  assert.equal(mayHoldAddress('$TSLAX'), false)
})

test('shareSummary produces factual warning and verified receipts with CoinGecko attribution', () => {
  const fakeFinding = {
    query: { kind: 'address', value: FAKE },
    verdict: 'IMPOSTOR',
    stock: { id: 'tesla', ticker: 'TSLA', name: 'Tesla' },
    token: { mint: FAKE, name: 'Tesla (Ondo Tokenized)', symbol: 'TSLAon', reserveUsd: 0, volume24hUsd: 0 },
    officialToken: { solanaMint: ONDO, issuerId: 'ondo', issuerName: 'Ondo Finance', symbol: 'TSLAON' },
    officialTokens: [],
  } as unknown as Finding
  const msg = shareSummary(fakeFinding)
  assert.ok(msg)
  assert.match(msg, /NOT an official Tesla stock token/)
  assert.match(msg, new RegExp(FAKE))
  assert.match(msg, new RegExp(ONDO))
  assert.match(msg, /Data by CoinGecko API/)
})
