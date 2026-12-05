# OpenStock

**Share anything to OpenStock. It tells you whether that stock token is real, and what it's really worth right now while Wall Street sleeps.**

Tokenized stocks on Solana (like xStocks' TSLAx and NVDAx) trade 24/7, but the impostors trade 24/7 too. Every day people see a cashtag on X or Telegram and have no easy way to tell the real token from a copycat.

- **Second Look:** share a tweet, link, screenshot or QR into OpenStock from any app. It finds the **real** token using Coingecko's issuer registry, flags copycat mints, and gives you a plain-English verdict.
- **The live gap:** every verdict shows where the onchain market is pricing the stock right now compared with Wall Street's last close, with liquidity so you know if the price is meaningful. An AI note explains why the token and the stock disagree, and every number is cited.
- **The daily pack:** on Sunday evening and after each market close, you get 5 cards from your watchlist and the biggest liquid gaps. Swipe to watch, or tap to buy the real token through your Solana wallet.

The gap shows where the onchain market is pricing a stock. It is not a forecast.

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
- **Real-token registry (Second Look):** `/rwas/list` and `/rwas/{id}?tokens=true` list every issuer's token and Solana mint for a stock. That list is the allowlist we check shared tokens against, so we can flag impostors.
- **The live gap:** `/simple/price` gives the token price now, and `/coins/{id}/market_chart/range` gives its price at Wall Street's last close. The real stock's previous close comes from Finnhub.
- **Liquidity:** `/onchain/networks/solana/tokens/{mint}/pools`
- **Safety for unknown tokens:** `/onchain/networks/solana/tokens/{mint}/info` (mint/freeze authority, GT Score, holder distribution)
- **AI note context:** `/news`

All Coingecko data in the app carries the label "Data by CoinGecko API". The API key lives only on the proxy, never in the APK.

## How Solana Mobile is used
_Filled in as features land. Planned:_
- Mobile Wallet Adapter and Seeker Connect: connect, Sign-In With Solana, sign and send swaps
- Seeker Genesis Token check, which unlocks a premium daily pack
- SKR payments that open bonus packs
- `.skr` domain names in the UI
- Android share sheet (share a tweet or link into OpenStock), camera QR and push notifications

## Security
- No API keys in the app or repo. Secrets live in Cloudflare Worker secrets or a local `.dev.vars` (gitignored).
- The proxy only forwards an allowlist of Coingecko paths.
