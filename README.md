# OpenStock

**An AI stock analyst in your pocket. Wall Street closes, Solana doesn't.**

Tokenized stocks on Solana (xStocks, Ondo, Robinhood) trade 24/7. Each day OpenStock deals you a pack of 5 cards. Every card shows:

- a sentiment meter
- a 3-line AI analyst note where every number is cited
- the price gap against the real stock
- liquidity
- a safety badge

Swipe to watch, or tap to buy through your wallet. Share any tweet, link or QR code into the app for a **Second Look**: the real token, a warning about copycats, and a plain-English verdict.

Built for the Coingecko × Superteam **Long Tail** hackathon, Seeker Mobile Apps track. All code was written during the hackathon (from 1 Dec 2026).

> 📦 **APK:** _link to the GitHub Release (Day 9)_
> 🎬 **Demo video:** _link (Day 10)_

## Screenshots
_coming Day 10_

## Repo layout

| Folder | What |
|---|---|
| `app/` | Native Android app (Expo + React Native), scaffolded with `npx solana-mobile create` from the `expo-kit-wallet` template |
| `proxy/` | Small backend (Hono, Cloudflare Workers) that holds the API keys and calls Coingecko + Claude |
| `TIMELINE.md` | Day-by-day build plan |

## Setup

### 1. Backend proxy
```bash
cd proxy
npm install
cp .dev.vars.example .dev.vars   # fill in your Coingecko + Anthropic keys
npm run dev                      # http://localhost:8787/health
```

### 2. Android app
Requirements: Node 20+, JDK 17, Android SDK, and an emulator or an Android phone with USB debugging.
```bash
cd app
npm install
cp .env.example .env             # set EXPO_PUBLIC_API_URL to your proxy
npx -y solana-mobile@latest doctor
npm run android                  # builds the dev client and installs it
```
To test the wallet flow without a Seeker, install the Fake Wallet: `npx -y solana-mobile@latest device install fakewallet`.

## How Coingecko API is used
_Filled in as features land. Planned:_
- **Tokenized stocks:** `/rwas/markets`, `/rwas/{id}`, `/rwas/{id}/tickers` for prices, issuers and the gap vs the reference stock
- **Safety badge / Second Look:** `/onchain/networks/solana/tokens/{addr}/info` for mint and freeze authority, GT Score and holder distribution
- **Liquidity & buy/sell pressure:** Solana pools and trades endpoints
- **Sentiment:** `/news` and `/insights`, scored by AI and combined with onchain flow

All Coingecko data in the app carries the label "Data by CoinGecko API". The API key lives only on the proxy, never in the APK.

## How Solana Mobile is used
_Filled in as features land. Planned:_
- Mobile Wallet Adapter and Seeker Connect: connect, Sign-In With Solana, sign and send swaps
- Seeker Genesis Token check, which unlocks the daily Premium pack
- SKR payments that open bonus packs
- `.skr` domain names in the UI
- Android share sheet, camera QR and push notifications

## Security
- No API keys in the app or repo. Secrets live in Cloudflare Worker secrets or a local `.dev.vars` (gitignored).
- The proxy only forwards an allowlist of Coingecko paths.
