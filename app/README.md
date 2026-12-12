# Yolo, the Android app

Expo SDK 58 and React Native, scaffolded with `npx solana-mobile create` (template `expo-kit-wallet`). See the [main README](../README.md) for what it does and how to set it up.

```bash
npm install
cp .env.example .env
npm run android   # builds and installs the development client (Expo Go won't work)
npm test          # saved-stock signatures and comparison rules
```

- `src/app`: the routes (expo-router).
- `src/features/look`: checking a link, comparing addresses, saved stocks, the wallet check and buying.
- `src/features/wallet`, `src/features/cluster`: wallet helpers and the Solana network the app talks to.
- `plugins/with-release-signing.js`: how to sign a release build with your own key.
