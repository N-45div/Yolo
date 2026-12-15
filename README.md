# Yolo

**Is this the stock token you think it is? Share a link to Yolo and it compares the whole address with CoinGecko's issuer list. Save the token you use by signing with your wallet, and Yolo tells you when a link points to a different one.**

You already own a little tokenized Tesla. Someone in a Telegram group posts a swap link for "TSLAon". The name is right, the symbol is right, and even the end of the address looks right. Is it the token you bought last week?

Two tokens on Solana show the problem. Both are called "Tesla (Ondo Tokenized)", both use the symbol TSLAon, and both addresses end in `ondo`:

| | Address |
|---|---|
| Issued by Ondo Finance | `KeGv7bsfR4MheC1CkmnAVceoApjrkvBhHYjWb67ondo` |
| Fake | `aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo` |

Built for the CoinGecko × Superteam **Long Tail** hackathon, Seeker Mobile Apps track. All code was written during the hackathon (from 1 Dec 2026).

> 📦 **APK:** [download yolo.apk](https://github.com/N-45div/Yolo/releases/latest/download/yolo.apk) (Android, [all releases](https://github.com/N-45div/Yolo/releases))
> 🎬 **Demo video:** [watch on YouTube](https://youtu.be/4Odt1_5hbzg) (2:21). The release APK on an Android emulator with the Fake Wallet: catch the fake, connect, sign your choice, and check other links against it.

| 3D Stock Vault Home | Flip to spot the fake | Fake vanity verdict | Official 3D certificate | Long-Tail Stocks Radar | 3D Seeker Wallet Vault |
|---|---|---|---|---|---|
| <img src="docs/screenshots/home.png" width="160" alt="3D Stock Vault Home"> | <img src="docs/screenshots/twins.png" width="160" alt="Flip to spot the fake"> | <img src="docs/screenshots/fake.png" width="160" alt="Fake vanity verdict"> | <img src="docs/screenshots/remember.png" width="160" alt="Official 3D certificate"> | <img src="docs/screenshots/stocks.png" width="160" alt="Long-Tail Stocks Radar"> | <img src="docs/screenshots/other-issuer.png" width="160" alt="3D Seeker Wallet Vault"> |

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

**1. Check a link or Solana Pay URI.** Share a post, swap link, or `solana:` payment URI into Yolo from any app, or paste a $TICKER, an address or an x.com post. Yolo finds which stock the token claims to be (extracting `spl-token` from Solana Pay requests without confusing the merchant wallet for a token) and compares its address with every official one. The answer is one of:
- **Real token:** the address belongs to a listed issuer. Yolo names the issuer.
- **Fake:** it uses a stock's name, an issuer's symbol or an issuer's brand, but its address is not an official one. Yolo puts the two full addresses next to each other, marks the part they share, and lets you tap **Warn the group** to share the receipt back via Android's share sheet.
- **Unverified:** it names an issuer that CoinGecko lists no token from for that stock. Yolo can't confirm or refute it, and says so instead of calling it fake.
- **Not a stock token:** it only shares a ticker, like a memecoin.

If someone shares only a ticker, no address was checked, so Yolo lists every issuer's official token instead of calling anything real.

**2. Remember your token.** Most big stocks have several genuine tokens on Solana from different issuers, and they are separate tokens. On a real token, tap "Sign my choice". Your wallet signs a readable message with the stock, the issuer and the full address. It is not a transaction and has no fee. The phone checks the signature, keeps the record on the phone, and checks the signature again whenever it loads it. From then on, every link for that stock is also compared with your choice:
- the same address: "This is the one you saved"
- another issuer's genuine token: "Not the one you saved"
- a fake: "Not the one you saved", next to the real one

CoinGecko still decides what is official. Your choice only says which official token is yours.

**3. Check a wallet.** Connect your wallet and Yolo lists every stock token you hold, fakes first, cross-checked against your saved issuer choices and annotated with Solana pool liquidity so thin exits are flagged upfront. The phone reads your token accounts straight from Solana and sends only the token addresses to our proxy, which never gets your wallet address. If some tokens could not be checked, the screen says so. You can check any other wallet too.

**4. Browse tokenized stocks.** The **Stocks** tab surfaces every tokenized stock CoinGecko tracks (filterable by **Most traded**, **Long tail**, and **Saved**) with live onchain prices, 24-hour volume, and Wall Street market status.

**Market details** sit one tap below a real token (with live price and Wall Street gap preview right on the row): its price now, the change since Wall Street's last close, a 48-hour onchain chart, and guarded two-way **Buy / Cash out** swaps via Jupiter (comparing paper value vs. true realizable payout). The proxy only quotes swaps for official addresses, and refuses any trade whose fill drifts more than 3% from CoinGecko's price. Your wallet signs and sends; Yolo never holds funds.

The verdict comes from fixed rules and arrives first, in about a second. After it, an AI write-up (Claude) explains the sourced facts in plain English. The AI never decides what is real. If it is unavailable, a template writes the same facts.

The price gap shows where the onchain market prices a stock. It is not a forecast, and nothing in Yolo is financial advice.

## Try it in a minute

You need an Android phone or emulator and any Mobile Wallet Adapter wallet. An empty one is fine.

1. On the home screen, guess which of the two Teslas is real, then tap **See the full check**.
2. Tap **Open the official one ›**, then **Connect wallet**, then **Sign my choice**.
3. Tap **Try it on** another issuer's Tesla. Yolo says it is genuine, but not the one you saved.
4. Go back to the home screen: your Tesla is under **My stocks**.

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
- **Mobile Wallet Adapter** through `@wallet-ui/react-native-kit` and `@solana/kit`: connect, sign a message to remember a stock token (works with an empty wallet), and sign and send the Jupiter swap for a buy. The signature is verified on the phone with Ed25519.
- **Wallet identity:** the app identifies itself to wallets with an https address that serves its icon, a [privacy page](https://yolo-proxy.ndivij2004.workers.dev/privacy) and `/.well-known/assetlinks.json`.
- **Check my wallet** reads the connected wallet's token accounts (Token and Token-2022 programs) straight from Solana on the phone.
- **Seeker features:** the wallet screen shows your `.skr` name instead of an address, and a "Seeker verified" badge when the wallet holds a Seeker Genesis Token.
- **Android share sheet** (`expo-share-intent`): share a post or a swap link from X, Telegram or a browser into Yolo to check it. This is the main way in: the check happens between seeing a link and opening it.

## How it's built

| Folder | What |
|---|---|
| `app/` | The Android app (Expo SDK 58, React Native, expo-router, TanStack Query) |
| `proxy/` | The backend (Hono on Cloudflare Workers). It holds the keys, calls CoinGecko, Finnhub, Jupiter and Claude, and makes the verdicts |
| `docs/evidence/` | The fake-token sweep |

The app talks only to the proxy. Proxy routes: `/second-look` (the quick address check is `view=identity`), `/verdict`, `/stocks`, `/stock/:id`, `/stock/:id/chart`, `/buy/quote`, `/sell/quote`, `/wallet/check`, `/market-status`, `/health`.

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
- Check my wallet looks at the first 300 tokens in a wallet, and says how many it left out.
- Saved stocks stay on one phone. They are not backed up or synced.
