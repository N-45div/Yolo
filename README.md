# Yolo

**Is that stock token real? Paste it, share it, or check your whole wallet. Yolo checks every token against CoinGecko's issuer registry, shows the real one with its 24/7 price next to Wall Street's last close, and lets you buy the real one with your Solana wallet.**

Tokenized stocks on Solana (xStocks' TSLAx, Backpack's NVDA, Ondo's AAPLon and others) trade around the clock. So do the fakes. A cashtag on X or Telegram usually points at a token that copies a real one's name and ticker, and nothing in a wallet or a swap screen tells you which one is official.

Built for the CoinGecko × Superteam **Long Tail** hackathon, Seeker Mobile Apps track. All code was written during the hackathon (from 1 Dec 2026).

> 📦 **APK:** _GitHub Release link (coming)_
> 🎬 **Demo video:** _link (coming)_

| Home | Real token | Fake token | Check a wallet |
|---|---|---|---|
| <img src="docs/screenshots/home.png" width="200"> | <img src="docs/screenshots/real.png" width="200"> | <img src="docs/screenshots/fake.png" width="200"> | <img src="docs/screenshots/wallet.png" width="200"> |

## The problem, measured

We ran Yolo's checker over the 47 most-traded tokenized stocks with an official Solana mint on 12 December 2026 ([`docs/evidence/fake-sweep.md`](docs/evidence/fake-sweep.md), produced by [`proxy/scripts/sweep.ts`](proxy/scripts/sweep.ts), data by CoinGecko API):

| | Count |
|---|---|
| Official issuer mints | 130 |
| Look-alike tokens on Solana | 316 |
| Flagged as fake (they claim the stock's name, an issuer's symbol or an issuer's brand) | 151 |
| Unverified (they name an issuer that has no listed token for that stock) | 10 |
| Stocks with at least one fake | 33 of 47 |
| Look-alikes wrongly called real | 0 |

Added up token by token, the fakes have 53,466 holders. Two caveats: 47,595 of those are in one token, "GameStop (GME)", a long-running memecoin that many holders know is not the stock, which leaves about 5,900. And a wallet holding two fakes is counted twice, so these are holdings, not people.

## What it does

**Check a token.** Paste a $TICKER, a mint, an x.com post or a Jupiter link, or share a post into Yolo from any app. Yolo finds which stock the token claims to be and compares its mint with every issuer's official mint in CoinGecko's registry. The answer is one of:
- **Real token:** the official mint of a listed issuer. You see its price now, the change against Wall Street's last close, and a 48-hour onchain chart with the official close as a dotted line.
- **Fake:** it uses a stock's name, an issuer's symbol or an issuer's brand, but it is not an official mint. Yolo shows the real one next to it, and, when there is data, who is pushing it on X.
- **Unverified:** it names an issuer (for example Backpack) that CoinGecko lists no token from for that stock. Yolo can't confirm or refute it, and says so instead of calling it fake.
- **Not a stock token:** it only shares a ticker, like a memecoin.

An AI write-up (Claude) explains the verdict in plain English, citing each number. If the AI is unavailable, a template writes the same facts.

**Moving now.** The home screen lists the official tokens whose onchain price has moved furthest from Wall Street's last close, checked across 25 popular stocks.

**Buy the real one.** For a real token you can buy with $5–$25 of USDC or 0.01–0.1 SOL. The proxy only quotes a swap when the mint is an official one, and only if Jupiter's price is close to CoinGecko's. The wallet signs and sends; Yolo never holds funds.

**Check my wallet.** Connect your wallet and Yolo lists every stock token you hold: fakes first, then unverified ones, then real ones with their value. The phone reads your token accounts straight from a Solana RPC and sends only the token addresses to our proxy, which never gets your wallet address. If some tokens could not be checked, the screen says so. You can check any other wallet too, for example a trader's, before you copy them.

The price gap shows where the onchain market prices a stock. It is not a forecast, and nothing in Yolo is financial advice.

## How CoinGecko API is used

CoinGecko is the source of truth for what is real. Every screen that shows CoinGecko data carries "Data by CoinGecko API", and each answer lists the CoinGecko calls behind it.

| Endpoint | What Yolo uses it for |
|---|---|
| `/rwas/markets` | The list of tokenized stocks and their tickers, which builds the index that matches a token's name or symbol to a stock |
| `/rwas/{id}` | Each stock's issuers and their official Solana mints. This is the allowlist every verdict is checked against |
| `/onchain/networks/solana/tokens/{mint}` | A token's name, symbol, price and CoinGecko coin id, to see what it claims to be |
| `/onchain/networks/solana/tokens/multi/{mints}` | The same for up to 30 tokens per call, for Check my wallet |
| `/onchain/networks/solana/tokens/{mint}/info` | Mint and freeze authority and other safety facts for unknown tokens |
| `/onchain/networks/solana/tokens/{mint}/pools` | Liquidity and the top pool, so a price is shown with how much trading backs it |
| `/onchain/networks/solana/pools/{pool}` | Pool details for a token found through a pool or a Jupiter link |
| `/onchain/search/pools` | Finding tokens by ticker when someone pastes a cashtag, and the look-alike sweep |
| `/onchain/networks/solana/pools/{pool}/ohlcv/hour` | The 48-hour chart for a real token |
| `/simple/price` | Prices now, for the gap and for the buy quote's price check |
| `/coins/{id}/market_chart/range` | A token's price at Wall Street's last close, to measure the gap |

The official stock close comes from Finnhub (Yahoo's public chart as a fallback), since CoinGecko covers the tokens and not the listed shares.

The API key lives only in the proxy (a Cloudflare Worker secret). The proxy forwards only an allowlist of CoinGecko paths, caches answers, and is rate-limited per IP.

## How Solana Mobile is used

- **Scaffolded** with `npx solana-mobile create` (template `expo-kit-wallet`), built with Expo and React Native for Android and Seeker.
- **Mobile Wallet Adapter** through `@wallet-ui/react-native-kit` and `@solana/kit`: connect, then sign and send the Jupiter swap for "Buy the real one" from the APK.
- **Check my wallet** reads the connected wallet's token accounts (Token and Token-2022 programs) straight from Solana on the phone.
- **Seeker features:** the wallet screen shows your `.skr` name instead of an address, and a "Seeker verified" badge when the wallet holds a Seeker Genesis Token.
- **Android share sheet** (`expo-share-intent`): share a post from X or Telegram into Yolo to check it.

## How it's built

| Folder | What |
|---|---|
| `app/` | The Android app (Expo SDK 58, React Native, expo-router, TanStack Query) |
| `proxy/` | The backend (Hono on Cloudflare Workers). It holds the keys, calls CoinGecko, Finnhub, Jupiter and Claude, and makes the verdicts |
| `docs/evidence/` | The fake-token sweep |

The app talks only to the proxy. Proxy routes: `/verdict`, `/today`, `/stock/:id`, `/stock/:id/chart`, `/buy/quote`, `/wallet/check`, `/market-status`, `/health`.

## Setup

### 1. Proxy
```bash
cd proxy
npm install
cp .dev.vars.example .dev.vars   # add your CoinGecko key; Anthropic, Finnhub and Monid keys are optional
npm run dev                      # http://localhost:8787/health
npm test
```
Deploy with `npx wrangler deploy` after setting the keys with `npx wrangler secret put COINGECKO_API_KEY` (and the others).

### 2. App
Requirements: Node 20+, JDK 17, the Android SDK, and an emulator or an Android phone with USB debugging.
```bash
cd app
npm install
cp .env.example .env             # dev builds call the proxy at EXPO_PUBLIC_API_URL
npx -y solana-mobile@latest doctor
npm run android                  # builds the dev client and installs it
```
Release builds always call the deployed Worker, so a local `.env` never ships in the APK. To test the wallet flow without a Seeker, install the Fake Wallet: `npx -y solana-mobile@latest device install fakewallet`.

## Security and privacy

- No API keys in the app or the repo. Keys live in Cloudflare Worker secrets or a local, gitignored `.dev.vars`.
- The proxy forwards only an allowlist of CoinGecko paths; the raw `/cg` passthrough exists only in local dev.
- Check my wallet sends token addresses only, never the wallet address.
- Swaps are quoted only for official mints and only when the price matches CoinGecko's. The user's wallet signs every transaction.

## Limits

- A token is "real" only if CoinGecko's registry lists its mint. A new official token that CoinGecko hasn't listed yet shows as unverified.
- CoinGecko's stock list doesn't cover ETFs, so issuer ETF tokens show as unverified.
- Check my wallet looks at the first 150 tokens in a wallet.
