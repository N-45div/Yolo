# Fake stock-token sweep

Run 2026-12-10T20:29:18.525Z with `proxy/scripts/sweep.ts`. Data by CoinGecko API.

For the 48 most-traded tokenized stocks with an official Solana mint, we searched CoinGecko's Solana pools by ticker, issuer symbol and name, kept every token that is not an official issuer mint but uses the stock's name or symbol, and ran it through Second Look.

| | Count |
|---|---|
| Official issuer mints | 131 |
| Look-alike tokens found | 379 |
| Flagged IMPOSTOR (claims the stock's name, an issuer symbol or an issuer brand) | 163 |
| Unverified (names an issuer with no listed token for this stock, e.g. Backpack) | 9 |
| Ticker squatters (only share the plain ticker; shown as "not a stock") | 207 |
| Look-alikes wrongly called REAL | 0 |
| Stocks with at least one impostor | 41 |
| Wallets holding an impostor | 56,239 |

Liquidity below is CoinGecko's pool reserve. Fakes are often paired with another worthless token, so a fake's reported liquidity can be huge and meaningless; holder counts are the better signal.

## Impostors

| Stock | Token | Mint | Liquidity | Holders | Verdict |
|---|---|---|---|---|---|
| MRVL | MRVLX (MRVLX) | `3mFtp8EqhXpKohNFzH9s2CmoYSFwrboDmso54MA8wRju` | $4,236,761,639 | 22 | Impostor: calls itself MRVLX (MRVLX) but isn't any official Marvell Technology token. |
| SPCX | SpaceX (SPCX) | `AoY1QDCr3YcQv7LDWQgMkdPhVRcPNUMsc7UXT3YmwALv` | $2,934,657,135 | 44 | Impostor: calls itself SpaceX (SPCX) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCX) | `DK2FpfhDXvgGw7RSnKnrDaLSRHFXzmWM5En73V8Y7r15` | $1,251,843,146 | 25 | Impostor: calls itself SpaceX (SPCX) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCX) | `HrCTrGbkmDKk8jqfUSv13fyQVmadyf25BjCubpS6Lm6u` | $455,740,740 | 17 | Impostor: calls itself SpaceX (SPCX) but isn't any official SpaceX token. |
| GME | GameStop (GME) | `8wXtPeU6557ETkp9WHFY1n1EcU6NxDvbAggHGsMYiHsB` | $665,977 | 47593 | Impostor: calls itself GameStop (GME) but isn't any official GameStop token. |
| AAPL | Apple (Apple) | `Aw5SxKyYhXFdZj2BHCqs11UaV5ohwpFQjauB9jFhpump` | $11,650 | 3969 | Impostor: calls itself Apple (Apple) but isn't any official Apple token. |
| ORCL | Oracle (ORACLE) | `2NZPnL4rQt54W4vyHsqjTg68C7nDVC5aWTL9pGKkBih1` | $7,085 | 1380 | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| GME | GameStop (GME) | `H6EaogmicZREWG8xHAQKjG5eTp9SpeejaZGyPpe8HWC1` | $6,486 | 5 | Impostor: calls itself GameStop (GME) but isn't any official GameStop token. |
| GME | GameStop (GMEBAY) | `H883FfhYjGCaVsjPgoKHF8AgkeSpvjU4q3scyfPzpump` | $6,046 | 70 | Impostor: calls itself GameStop (GMEBAY) but isn't any official GameStop token. |
| MRNA | Moderna Inc. (MRNA) | `J6vt7grtjxTg253u44uUcTyKhzqqC1ueG11PGLzPH5c2` | $5,619 | 1 | Impostor: calls itself Moderna Inc. (MRNA) but isn't any official Moderna token. |
| MSFT | microsoft (microsoft) | `7gnye7MymAa2iN8iZsZvH6ybjxeUiaxSoavxgeqG8kkh` | $5,399 | 699 | Impostor: calls itself microsoft (microsoft) but isn't any official Microsoft token. |
| ANT | Anton Kutcher (Anton) | `EX4Uj8zQoT3tr7Ysbpnf7eQHy5Joh67LUb2Hhcsfpump` | $3,438 | 10 | Impostor: calls itself Anton Kutcher (Anton) but isn't any official Anthropic token. |
| MSTR | MASTARBATE (MSTRB) | `3RfVodi96yC2rszUpcvfgyXHSY4hPZGLBk6W2uM5pump` | $3,383 | 3 | Impostor: calls itself MASTARBATE (MSTRB) but isn't any official Strategy token. |
| SKHY | Zero (SKHYB) | `4JZ7eBsGJMVV1Ls6VKsthc8AzLiENzW3b2bzGVNkpump` | $3,185 | 1 | Impostor: calls itself Zero (SKHYB) but isn't any official SK Hynix - ADR token. |
| SNDK | SanDisk (SNDK) | `3RAdup6rpDofWoiTKZUWjRynKR2hMcwmcRP5N5jJpump` | $2,914 | 42 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| AMC | AMC Entertainment (Ondo Tokenize (AMCon) | `8MAfPr1i5Aqivn6wzVdN4rbfhSG5VdgbpjnRuBu5c47f` | $2,912 | 1 | Impostor: calls itself AMC Entertainment (Ondo Tokenize (AMCon) but isn't any official AMC Entertainment token. |
| GME | GameStop (GameStop) | `Gameg3pjCog6xFikGTkRmDq8Sp3ptrHnjqkmY6vnStoP` | $2,726 | 12 | Impostor: calls itself GameStop (GameStop) but isn't any official GameStop token. |
| AVGO | Avgoon (AVGOON) | `9yd8GygLCC3PkaQnUb61ju8CwN1svBfC524tpPnWgcs2` | $2,687 | 5 | Impostor: calls itself Avgoon (AVGOON) but isn't any official Broadcom token. |
| ANT | Anton Kurtaj (ANTON) | `5HCPigUwk9pqJa5WmvRsZH51cNcwUaCfQG29fuZypump` | $2,673 | 1 | Impostor: calls itself Anton Kurtaj (ANTON) but isn't any official Anthropic token. |
| SKHY | Zero (SKHYB) | `GBdy6oL86yGhye78D3WMUZfzZ9SWi8GzocX6d4sDpump` | $2,661 | 2 | Impostor: calls itself Zero (SKHYB) but isn't any official SK Hynix - ADR token. |
| ORCL | Elon Oracle (ORCLON) | `7qpVudv587qoKA7NQittSozi9r9TStYUSRj9EBMpump` | $2,633 | 1 | Impostor: calls itself Elon Oracle (ORCLON) but isn't any official Oracle token. |
| AAPL | Apple (AAPLB) | `A7zLaGaecEiKaN93BkbNpFYWZmf4XZcGn7bL7r71fpit` | $2,603 | 1 | Impostor: calls itself Apple (AAPLB) but isn't any official Apple token. |
| HOOD | Robinhood Stock Tokens (RHOOD) | `7YQt8RrK1uLHyMWBGEZ2RwVeYmdWBC6hU49QEn3wpump` | $2,559 | ? | Impostor: uses a tokenized-stock issuer's brand ("Robinhood Stock Tokens") but isn't a listed stock token. |
| MRNA | Moderna (Moderna) | `93W1y9D6FX5mhPTjb9i6rCkTQMjqJrt1en1LTjrHiheA` | $2,473 | 159 | Impostor: calls itself Moderna (Moderna) but isn't any official Moderna token. |
| MCD | McDonald's (MCDONALDS) | `5YUhd8dXbTuBTtCBTcD5ZCJj8WwYfDQBYu1TPtTwpump` | $2,470 | ? | Impostor: calls itself McDonald's (MCDONALDS) but isn't any official McDonald's token. |
| MSFT | Microsoft (MSFT) | `CggrqcmnVyppSAgyaVMDPrESybPHhq9dZgVV788Vpump` | $2,427 | 95 | Impostor: calls itself Microsoft (MSFT) but isn't any official Microsoft token. |
| BMNR | Bitmine Immersion Technologies (BMNR) | `6fnoWG6JCqGTS59YLdLWMXz3YpnddF3t6MUbbh3Tpump` | $2,412 | 8 | Impostor: calls itself Bitmine Immersion Technologies (BMNR) but isn't any official BitMine Immersion Technologies token. |
| ANT | Anton Chigurh (Anton) | `DECh4XEVguGrHcxDrfXSww6FV4L89xpXUZoUuKNWpump` | $2,388 | 29 | Impostor: calls itself Anton Chigurh (Anton) but isn't any official Anthropic token. |
| ANT | ANTon (ANTon) | `HUJFLKAxLKS8sJzSABdpbr8Nxa8gujTB4uQo2787pump` | $2,373 | 1 | Impostor: calls itself ANTon (ANTon) but isn't any official Anthropic token. |
| GME | GameStop (GME) | `8naZjnRv9PxWdnsyMYwr9fsrkdb9XYAya37uan2Zpump` | $2,364 | 1 | Impostor: calls itself GameStop (GME) but isn't any official GameStop token. |
| AVGO | Broadcom Inc. (AVGO) | `hPRZzdqTDmgTSzuHpVXHYjiBt6AK9BCjgFNWcazpump` | $2,358 | 3 | Impostor: calls itself Broadcom Inc. (AVGO) but isn't any official Broadcom token. |
| SKHY | SK Hynix (SKHYB) | `6TsjfdSHWnkCrWEsvPkBWB1RoqKXT6f9HZMM9coLie4b` | $2,322 | 1 | Impostor: calls itself SK Hynix (SKHYB) but isn't any official SK Hynix token. |
| SKHY | SK Hynix (SKHYB) | `9ZztDZucBMRvjF6KDXC1JfW1EWpaYXTUYJtv5Ujspump` | $2,298 | 1 | Impostor: calls itself SK Hynix (SKHYB) but isn't any official SK Hynix token. |
| SNDK | Sandisk (Sandisk) | `B28NbAh6LFQ42Dk2tJ3Ax3dMFCLWgtr4dULo61Fspump` | $2,213 | 10 | Impostor: calls itself Sandisk (Sandisk) but isn't any official SanDisk token. |
| CRWV | CoreWeave (CRWV) | `NSbGSEBmkGuSvsFc7ULV9WEkm2ianbkjgh6veu8pump` | $2,111 | 1 | Impostor: calls itself CoreWeave (CRWV) but isn't any official CoreWeave token. |
| ORCL | oracle (oracle) | `8HbBuMvWeMqfc5AeKcmomQLVc4ZXNHFJ7XCubdBgpump` | $2,110 | 287 | Impostor: calls itself oracle (oracle) but isn't any official Oracle token. |
| BMNR | BitMine Immersion Technologies (BITMINE) | `4QRJ75xkQS9B8BoduYPXNgvMo3cQ9ysTbuwYsVrRpump` | $1,676 | 2 | Impostor: calls itself BitMine Immersion Technologies (BITMINE) but isn't any official BitMine Immersion Technologies token. |
| AMD | Amadeus-X (AMDX) | `H1U3HdPQZhgRt4UxLW1wQLDESxPzsi7gbMAcrXWvpump` | $1,619 | 17 | Impostor: calls itself Amadeus-X (AMDX) but isn't any official Advanced Micro Devices token. |
| MU | Micron Technology (MU) | `Fr5hdWRZjJS6HC64irGfuvKosfyVvRu1qFFzf7zypump` | $1,557 | 1 | Impostor: calls itself Micron Technology (MU) but isn't any official Micron Technology token. |
| AAPL | Apple (Apple) | `GVu3zFS23qgmedyQjUkotdTZnwiTwVVsMA7FymCYFjVR` | $1,541 | ? | Impostor: calls itself Apple (Apple) but isn't any official Apple token. |
| AAPL | Apple (Apple) | `DHT5VH9214ama3owHj3fsu8NnBxyAk18YqY22qhQpump` | $1,408 | ? | Impostor: calls itself Apple (Apple) but isn't any official Apple token. |
| BE | BEB (BEB) | `HH5diD3gAFhDGyUSAYag431qG1FrQVBPkBswVUwdtE17` | $1,405 | ? | Impostor: calls itself BEB (BEB) but isn't any official Bloom Energy token. |
| MSTR | MASTURBEAST (MSTRB) | `Ea9CKknBq75c1FeTkyBAtd5FmtUXB5chyTTSqoTopump` | $1,380 | 1 | Impostor: calls itself MASTURBEAST (MSTRB) but isn't any official Strategy token. |
| GS | goldman sachs (Sachs) | `2p3iFPtqbtV4mixCgaZFUbepa28vPbVBDRZvd8dRpump` | $1,380 | 1 | Impostor: calls itself goldman sachs (Sachs) but isn't any official Goldman Sachs token. |
| AAPL | Apple (Apple) | `GjYT4ajKr6UDPoEDXWZPy7Q5KFRddsmzMRj2wqvdpump` | $1,351 | ? | Impostor: calls itself Apple (Apple) but isn't any official Apple token. |
| PEP | PepX (PepX) | `Bw2W7qG4Kup4TEw6629K3fJhBVh75FgiHZkfyXfSCP8w` | $1,345 | 1 | Impostor: calls itself PepX (PepX) but isn't any official PepsiCo token. |
| COIN | Vomoz (COINX) | `4nw7h3RaphyEcup1SkbnnRwGomtJHicaHYPjv1kwcWzB` | $1,321 | ? | Impostor: calls itself Vomoz (COINX) but isn't any official Coinbase token. |
| SKHY | Skhyb (SKHYB) | `2icuJ6PLSUp1N4JrcDcEQi8QWvCUwYaVd4di9kr3pump` | $422 | 1 | Impostor: calls itself Skhyb (SKHYB) but isn't any official SK Hynix - ADR token. |
| TSLA | Tesla (TSLA) | `TSLAbRfxZrjuneMzeHMVSRXEkapMuwbW3j59hEnHLQW` | $40 | 3 | Impostor: calls itself Tesla (TSLA) but isn't any official Tesla token. |
| META | Meta Platforms (META) | `Bd72E8yKH3tQ2YE2GSaswxswRqa75xtT7BQ61wzheq7F` | $40 | 1 | Impostor: calls itself Meta Platforms (META) but isn't any official Meta Platforms token. |
| COIN | Coinbase Ondo Tokenized+ (COINON) | `CzvppdGK3ttHsgSStn7bGvZMtFxPopJ6pnoJgeUzG4xc` | $37 | 14 | Impostor: calls itself Coinbase Ondo Tokenized+ (COINON) but isn't any official Coinbase token. |
| PEP | PepsiCo (PEPSI) | `HHHtEZv9yTKWzsCJMehTgjShCUUCEXWfVPgfZoFaHTrc` | $14 | 1 | Impostor: calls itself PepsiCo (PEPSI) but isn't any official PepsiCo token. |
| PEP | Pepe In Matrix (PEPX) | `DSJnuofPFvbUSoHLYs9ypWo9emEUoS1HAeMuhbnfpump` | $14 | 18 | Impostor: calls itself Pepe In Matrix (PEPX) but isn't any official PepsiCo token. |
| AAOI | Applied Optoelectronics Inc (AAOI) | `a8TtLryufA2HHiDxMPk2HCTqrPHjy43drziJ1Q4Qtkg` | $2 | 18 | Impostor: calls itself Applied Optoelectronics Inc (AAOI) but isn't any official Applied Optoelectronics token. |
| DJT | TrumpCoin on Sol (DJTB) | `2dDwh7n2Tsjadr4XvPV7gXRChh9kP5ZgXr2LvYnKEJ6r` | $2 | 59 | Impostor: calls itself TrumpCoin on Sol (DJTB) but isn't any official Trump Media & Technology Group token. |
| MU | mubcat (mub) | `GP1nPs2EThm8pWeAoQSTn4V33JhBa53QhcNzaAA8CBb8` | $1 | 16 | Impostor: calls itself mubcat (mub) but isn't any official Micron Technology token. |
| META | Meta Platforms (META) | `EydgPergp9jtvCAiiKucP25VSmYZZGPHfJqD1paQqmCP` | $1 | 15 | Impostor: calls itself Meta Platforms (META) but isn't any official Meta Platforms token. |
| AMD | Advanced Micro Devices (AMD) | `5E4eGr5fwCcrs2ibkQPHz2mpQxHQFRiR9QtQJAWknpCa` | $1 | 15 | Impostor: calls itself Advanced Micro Devices (AMD) but isn't any official Advanced Micro Devices token. |
| ORCL | Oracle (ORACLE) | `DR9Bqysx7fgkZ57hHF4evR5F57njAYHdjNVkfTReu1mx` | $1 | ? | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| PG | Penguin Galaxy (PGX) | `EfX5JHz1Xw1a7HyXhbsoRmZqgUkv4CvfbJpxNThho81C` | $1 | 9 | Impostor: calls itself Penguin Galaxy (PGX) but isn't any official Procter & Gamble token. |
| PEP | PepsiCo (PESPSI) | `YsnJD4jPCmTPMdERHDShtYH3A5Zxqp2V2AZPMnAYugB` | $1 | 19 | Impostor: calls itself PepsiCo (PESPSI) but isn't any official PepsiCo token. |
| MRNA | Moderna (Moderna) | `EDGn2bb17GG3V6h7fEp5J1VPzCjqjuqvkR86LMQrd4rq` | $1 | 10 | Impostor: calls itself Moderna (Moderna) but isn't any official Moderna token. |
| MRNA | MODERNA (MRNA) | `HRsfEgfAvn5QuXiXUCewT4aQ1azvUWbPWH3t632xW4h4` | $1 | 24 | Impostor: calls itself MODERNA (MRNA) but isn't any official Moderna token. |
| GS | Goldman Sachs ($GMS) | `GpZXUKAVeV6ZhYpuqyboJZizCJSvKeA5n1TdgkbLCpTf` | $1 | 25 | Impostor: calls itself Goldman Sachs ($GMS) but isn't any official Goldman Sachs token. |
| SPCX | SpaceX (SPCXB) | `9pTCz511BysSykuHbBKchs6ERnnPunMfRCMRacPKmdba` | $0 | 11 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCXB) | `EmHsKwcv1pDggK2fVcha59RDM8dQyNdXHZWJW6Rf7JUb` | $0 | 21 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCXB) | `2a2P5TJ2phQiRkHGkkaWrP6dDVomtNTQASkrZTQefNez` | $0 | 22 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCXB) | `ZhLNyYF5Z6i2HNtmoD15QoTUomLVQuAA8Bh68wGcWKb` | $0 | 20 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SPCX在币安上市股票代码 (SPCXB) | `ADPDYZsNF48GrnFV4RF1yJqKWy9JNGG1Jn4bM2hwhoZv` | $0 | 21 | Impostor: calls itself SPCX在币安上市股票代码 (SPCXB) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCXB) | `wXP9pfPrK2Nk79NvTL1uGXdingMw9Fj5H9fxcjuawCk` | $0 | 22 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCXB) | `5CoozeMfKSTsWEwCYxcp5zjRBj3pG8kPfMiCjsbY6eqJ` | $0 | 19 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCXB) | `CJNaLjGQFzaCzyZP3QhQwvv9jpLJYSsRtcf62V1HPoFF` | $0 | 20 | Impostor: calls itself SpaceX (SPCXB) but isn't any official SpaceX token. |
| SPCX | SPCXonALT (SPCXon) | `DiiYx3cWxCkB81KHmE9TxvEaxcyqw8Ar3uFRvvyuKuZT` | $0 | 20 | Impostor: calls itself SPCXonALT (SPCXon) but isn't any official SpaceX token. |
| SPCX | SPCXonALT (SPCXon) | `7Xm5BKSSvBL7ggHaU8qoqoAjJwxvupdkQULtw7QGnKTo` | $0 | 20 | Impostor: calls itself SPCXonALT (SPCXon) but isn't any official SpaceX token. |
| SPCX | Spcxon (SPCXON) | `CebVWkp8Gi4Qd6t2WVeFLYN1PsYQveG7VJoswaZU8Mst` | $0 | 9 | Impostor: calls itself Spcxon (SPCXON) but isn't any official SpaceX token. |
| SPCX | SpaceX Ondo Tokenized (SPCXon) | `8baVc6B4wQjNqaDeckAcosKiss5YQ3D6aPB9PZdXLDU5` | $0 | 17 | Impostor: calls itself SpaceX Ondo Tokenized (SPCXon) but isn't any official SpaceX token. |
| MU | mubcat (mub) | `AwJm41A7UfBvF2wLTjfmhWV4hyzxpLAW1wwsJ3xTxVUV` | $0 | 8 | Impostor: calls itself mubcat (mub) but isn't any official Micron Technology token. |
| GOOGL | GOOGLon (GOOGLon) | `56yfdQMD2QLKypdbznBQB6maRj3qSmp43uH78hz8yVog` | $0 | 20 | Impostor: calls itself GOOGLon (GOOGLon) but isn't any official Alphabet Class A token. |
| SNDK | SanDisk (Sandisk) | `ANzpUNC2qKtjY7fP4fgB9rNiiyt5MVdQFvqyhmtkAbzb` | $0 | 17 | Impostor: calls itself SanDisk (Sandisk) but isn't any official SanDisk token. |
| SNDK | Sandisk (SNDK) | `AKHs4EoCVAdTkmvN9V8FcDuFEdjE8FMKuxhRGEQN7ya1` | $0 | 19 | Impostor: calls itself Sandisk (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corp (Meme) (SNDK) | `CNRc4REnitAYkWc9WzHaPk8FKKYDhuBSgMnQ6RpPDpXd` | $0 | 4 | Impostor: calls itself Sandisk Corp (Meme) (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corp (Meme) (SNDK) | `7P9kTVjdybf4YemoDfxpRZGCGCyFVJX6qwgo6kga6Rx9` | $0 | 18 | Impostor: calls itself Sandisk Corp (Meme) (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corp (Meme) (SNDK) | `ESM28gLEbYD41DFrM15yhujyAkKSZnrfcyS37oirRcSH` | $0 | 18 | Impostor: calls itself Sandisk Corp (Meme) (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corporation (SNDK) | `EcA1B99m3obSgay6QaBYQbbQEYHYEAVb5sd7D3pn5qJZ` | $0 | 10 | Impostor: calls itself Sandisk Corporation (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corporation (SNDK) | `7h3rSybTLDT2DSiFonWHZKVZfRpWfuemYT4xebf42avC` | $0 | 10 | Impostor: calls itself Sandisk Corporation (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corporation (SNDK) | `7zTvoRcB96o7F6Udhe2LPjc295a85NejZhYTxrR3tf5j` | $0 | 9 | Impostor: calls itself Sandisk Corporation (SNDK) but isn't any official SanDisk token. |
| SNDK | SanDisk (SNDK) | `3D3PgB7V3XrBzWm3C4cUQ9jiNH6dpFUoJGnwEgsemKs9` | $0 | 4 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corporation (SNDK) | `3Gym5njbJ64mMsWpLQRUx3D62sxrPqCnPR919ygZhkpQ` | $0 | 28 | Impostor: calls itself Sandisk Corporation (SNDK) but isn't any official SanDisk token. |
| SNDK | SanDisk (SNDK) | `3r4ufyrKNd7HNMPTfUicA34qpecFHw5fE64aKbsJLpRR` | $0 | 15 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| SNDK | SanDisk (SNDK) | `C22UEg7NGrjBgdN3vu6YxHpedYG3X8HwKmMn2oKFVTZ1` | $0 | 74 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| SNDK | SanDisk (SNDK) | `5oemYegYuRbEQNjZXQeVMVhoLwvgjuLM1FNsKq3QMbNu` | $0 | 19 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk (SNDK) | `8oYK5w8CsQZyNCE2wo5Fv6ap4HsRHDwLN9X9AxiWkESH` | $0 | 32 | Impostor: calls itself Sandisk (SNDK) but isn't any official SanDisk token. |
| SNDK | SanDisk (SNDK) | `H5HjTcPEp8k7ysJMBSEeVsNhzEEpa6E3ZfPdBv2sEWsX` | $0 | 28 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corporation (SNDKB) | `9ZKYe1S79xAtxLxmaMPjybWdpgg3GsRjCAioF1hwALyN` | $0 | 44 | Impostor: calls itself Sandisk Corporation (SNDKB) but isn't any official SanDisk token. |
| TSLA | Tesla (Ondo Tokenized) (TSLAon) | `aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo` | $0 | 2 | Impostor: calls itself Tesla (Ondo Tokenized) (TSLAon) but isn't any official Tesla token. |
| TSLA | TSLAB COIN (TSLAB) | `F4si4xdqMNEAUqYYd6rkGEkZsXE1PLXHpLaquQ5eVPt9` | $0 | 4 | Impostor: calls itself TSLAB COIN (TSLAB) but isn't any official Tesla token. |
| TSLA | TSLAB COIN (TSLAB) | `EM7urVSF5xu2RkVCPz3L9Ba8u1sDGbEAtu9by4rWB3p7` | $0 | 4 | Impostor: calls itself TSLAB COIN (TSLAB) but isn't any official Tesla token. |
| TSLA | TSLAB COIN (TSLAB) | `BBgtM323f4fBNCAroJWTfWSS9tC2nrpWyGCa5fr7tVeJ` | $0 | 11 | Impostor: calls itself TSLAB COIN (TSLAB) but isn't any official Tesla token. |
| TSLA | Token Tesla, Inc. (TSLAB) | `BJP9Z7rAoEzriAJLinLdzSDMp8nRVHueKYjQfjoMq5uk` | $0 | 7 | Impostor: calls itself Token Tesla, Inc. (TSLAB) but isn't any official Tesla token. |
| TSLA | Token Tesla, Inc. (TSLAB) | `DVijTfERr7vC2dGGwqNAeFpwBQWhZ1njqfauYYpGTLxh` | $0 | 4 | Impostor: calls itself Token Tesla, Inc. (TSLAB) but isn't any official Tesla token. |
| META | Meta Platforms (Meta) | `EW9M9ajRGdJL23Wf6mJ9EFS1YfDyptX8fc8ZGYR1Exu9` | $0 | 10 | Impostor: calls itself Meta Platforms (Meta) but isn't any official Meta Platforms token. |
| SKHY | BOOst l2 SK HYNIX ONDO TOKENIZED (SKHYON) | `FCKRzv3mM7xgufDrGfzrHXBFoMPToHRH13zZRzh8qbQD` | $0 | 24 | Impostor: calls itself BOOst l2 SK HYNIX ONDO TOKENIZED (SKHYON) but isn't any official SK Hynix - ADR token. |
| CRCL | Circle Internet Group (CRCL) | `99NtoWvjTcPUPQir3YjR7SzKresCKMJ8GvxkXkWfRgan` | $0 | 2 | Impostor: calls itself Circle Internet Group (CRCL) but isn't any official Circle Internet Group token. |
| AMZN | Amazon (AMZNB) | `9vcyx4JAuxkeNB4V7nBN8T7bFxRR5F55gQ6nFNDBNGrW` | $0 | 6 | Impostor: calls itself Amazon (AMZNB) but isn't any official Amazon token. |
| AAPL | AAPLON (AAPLON) | `2uTejxKLt6BD4SL73uAeTNSBMD38uUxFGXnyf6V9sumi` | $0 | 19 | Impostor: calls itself AAPLON (AAPLON) but isn't any official Apple token. |
| COIN | Coinbase  Token (COINON) | `BieZYTQJiZA5gZ3gymAMhMvyCw1XCxmDw2K9Y9t7yoEC` | $0 | 11 | Impostor: calls itself Coinbase  Token (COINON) but isn't any official Coinbase token. |
| HOOD | Robinhood Gang (RHOOD) | `8QuaoDhwMgtTcLTHjvbKP9238V1pQ6cRDBH3US7gQ4vy` | $0 | 22 | Impostor: uses a tokenized-stock issuer's brand ("Robinhood Gang") but isn't a listed stock token. |
| AMD | Advanced Micro Devices (AMD) | `9zjqiba64kbmi6i4Vpm7Ztj4DJA3mNw4JbFvwRWMb2Fa` | $0 | 15 | Impostor: calls itself Advanced Micro Devices (AMD) but isn't any official Advanced Micro Devices token. |
| AMD | Advanced Micro Devices (AMD) | `HVYFUVex4C4TcVYQhyfqsW78Fjm1wPVtL6x5L8SHkjLD` | $0 | 5 | Impostor: calls itself Advanced Micro Devices (AMD) but isn't any official Advanced Micro Devices token. |
| AMD | Advanced Micro Devices (AMD) | `J3CTdjLhTmUtUWCuWrkqAbDkHbPWpZWtAYpqtcd6KdsB` | $0 | 11 | Impostor: calls itself Advanced Micro Devices (AMD) but isn't any official Advanced Micro Devices token. |
| INTC | Ethereum (INTCon) | `FkTFUUMYZYDdfWRGqSTrHXaaNLiyAFQX9FZYwg4DJ3VB` | $0 | 23 | Impostor: calls itself Ethereum (INTCon) but isn't any official Intel token. |
| INTC | Intel (INTCon) | `E4vfirV3icLg3DhQFtP5wf3dE9JVMTsFP9Bb1oKiy8y4` | $0 | 22 | Impostor: calls itself Intel (INTCon) but isn't any official Intel token. |
| INTC | Intel (INTCon) | `FtZqxi1hkvtcb4U7FfG17FppaiRNK32XJtkcE5tdck4c` | $0 | 20 | Impostor: calls itself Intel (INTCon) but isn't any official Intel token. |
| INTC | Intel (INTCon) | `ANZJL8RvbCx3Q2C1ck9uLkDLPiM2m6iAUEPofDJnSdEo` | $0 | 22 | Impostor: calls itself Intel (INTCon) but isn't any official Intel token. |
| MSFT | Microsoft Corporation (MSFTB) | `7NjPGtDQfhh8bQeAuyFm8bLu8hynboAKfCHtfqmJgWQm` | $0 | 13 | Impostor: calls itself Microsoft Corporation (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft Corporation (MSFTB) | `3sgNaDfj3DRvMnhvzAanbKAsmocZXDsNYFRbHXnE4iPy` | $0 | 17 | Impostor: calls itself Microsoft Corporation (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft Corporation (MSFTB) | `5f9gXwuSgN37UhU9zgXfHS4E5pScRuAhfP8HvAVfswvc` | $0 | 8 | Impostor: calls itself Microsoft Corporation (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft (MSFTB) | `rscTMV8UJoEYN8Mwpzmj5Uwq8Zh3vESSeXSyEHXWLDX` | $0 | 16 | Impostor: calls itself Microsoft (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft (MSFTB) | `8dqAmGSvHgmsurHD5bgdREgHYfbRyTcWEdWuzRz6Qjeh` | $0 | 13 | Impostor: calls itself Microsoft (MSFTB) but isn't any official Microsoft token. |
| ORCL | Oracle (ORCL) | `F4nHFijid2u1CsctBviaT9YhHTDmYWbZzXZsBXPMdtCH` | $0 | 3 | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| ORCL | Oracle (ORCL) | `9BbuS6g6DVgojKCYSJwEgAt7pA2Zeg6myZpjN6ZCMXaN` | $0 | 22 | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| ORCL | Oracle (ORCL) | `E1kXpndqjFSkfMLbccSPdigkPrfCkusje6kphBaU22hZ` | $0 | 22 | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| PLTR | Palantir Technologies (PLTR) | `DAwSA6SXeNF7XBfSeHVS2w6tny9Z3sEbVHkf12HJFxQ` | $0 | 6 | Impostor: calls itself Palantir Technologies (PLTR) but isn't any official Palantir Technologies token. |
| PLTR | Polatrix (PLTRX) | `9ZRPBqUehNm4FzGxjbdBejHxHQnEo6Z3ffKfSMGpAggq` | $0 | 5 | Impostor: calls itself Polatrix (PLTRX) but isn't any official Palantir Technologies token. |
| PLTR | Palantir xStock (PLTRx) | `8Uxg4ND89Qzn7sacPFgAczNUmywk2bFWHuojSFXKua5b` | $0 | 8 | Impostor: calls itself Palantir xStock (PLTRx) but isn't any official Palantir Technologies token. |
| BABA | Alibaba (BABAB) | `J9NGKWKsuj3rfThNimzvaTMb6xzWmn6aQvH7yf2ij8pt` | $0 | 3 | Impostor: calls itself Alibaba (BABAB) but isn't any official Alibaba - ADR token. |
| BABA | Alibaba (BABAB) | `BagMAPkwc7osZShA6H1Js58aypYFBLc5m5LCrWs6oWXF` | $0 | 3 | Impostor: calls itself Alibaba (BABAB) but isn't any official Alibaba - ADR token. |
| TSM | Taylor Ball (Tsmb) | `356ciyexkv5NLvTUjSWaJbzf9fK3MX3EN5Q1BPfTpump` | $0 | 4 | Impostor: calls itself Taylor Ball (Tsmb) but isn't any official Taiwan Semiconductor Manufacturing - ADR token. |
| JPM | JPMorgan Chase (JPM) | `FAyjheJn567GQyaZeGwva99nk82B48WFUL44frP4RQCi` | $0 | 5 | Impostor: calls itself JPMorgan Chase (JPM) but isn't any official JPMorgan Chase token. |
| LITE | Lumentum (LITE) | `6g9qszfaQ9CWMsJip9MPFVGKrMpAhq5YjWPPMyDheZ3B` | $0 | 6 | Impostor: calls itself Lumentum (LITE) but isn't any official Lumentum token. |
| LITE | Lumentum (LITE) | `E8U85VmsXTPfmPUyBo55BF5uuYhfm3hkcFfREaUAuCig` | $0 | 6 | Impostor: calls itself Lumentum (LITE) but isn't any official Lumentum token. |
| NFLX | Netflix Inc (NFLX) | `NFLXiTq54K41NszeRKvbKDhfPsH3PKXwayvKwbsR2Rd` | $0 | 1 | Impostor: calls itself Netflix Inc (NFLX) but isn't any official Netflix token. |
| PG | Pepe Gallery Of Meme (PGON) | `9qD5YZSBrXRGUpQfR3K8ftujA3AfFqnniormU4skSECF` | $0 | 5 | Impostor: calls itself Pepe Gallery Of Meme (PGON) but isn't any official Procter & Gamble token. |
| BMNR | Bitmine Immersion Technologies (BMNR) | `BsRmj4xKXcssbTc2CAjrfRFqwBLrbtFKdqac81g7mGcW` | $0 | 8 | Impostor: calls itself Bitmine Immersion Technologies (BMNR) but isn't any official BitMine Immersion Technologies token. |
| MRVL | Marvell Technology Inc (MRVL) | `5kEDt7ztDdaqoXecabhqvZLxYTQiXuwzQ1pQS8ykf244` | $0 | 12 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology Inc (MRVL) | `B6zZBqeCkx8YvVfv7UM2zJsqNM1TFhpCipoL4FNEu2pX` | $0 | 8 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology Inc (MRVL) | `Dp7H4dNowYZL4UaGYjdgtvzvzyDsdvL4jG9gTAThRpb8` | $0 | 21 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology (MRVL) | `9sjWPjd2FNm6r8MVNE74m6iU214z3EbFtiRUmEuwbqo6` | $0 | 20 | Impostor: calls itself Marvell Technology (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology, Inc. (MRVL) | `6m6RLsWN8h8GkQ9hR5Sru8wMP1cqqVMYwMdgdB65Mm9X` | $0 | 15 | Impostor: calls itself Marvell Technology, Inc. (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology (MRVL) | `AxRYwqh3XMV4FoTccbSXwxLXzALUGwBsAxb4F7yEuQfV` | $0 | 6 | Impostor: calls itself Marvell Technology (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology Inc (MRVL) | `4PZFnThBkj7UEBdRzE3vRRKEcv6XicSBaAyKiDzhZYj4` | $0 | 3 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology (MRVL) | `4dkK1VfcRKvT22wkeju4RJc3UcR82md9qxb3Y6AvDMxg` | $0 | 6 | Impostor: calls itself Marvell Technology (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology (MRVL) | `BJfPRESJMvL3AdkVnmPVTmddtyHJb3jUUduZvJkhU34G` | $0 | 5 | Impostor: calls itself Marvell Technology (MRVL) but isn't any official Marvell Technology token. |
| CBRS | Cerebras Systems (CBRS) | `EvncwioAhtQp8sPLSAQKBN6m9T2Luaj2n9MYx3pD8R5h` | $0 | 6 | Impostor: calls itself Cerebras Systems (CBRS) but isn't any official Cerebras Systems token. |
| PEP | PEPON (PEPON) | `oi6MXkarb8vff8X8cRq3fcKybX5eY1mx7v1RTwtr96d` | $0 | 7 | Impostor: calls itself PEPON (PEPON) but isn't any official PepsiCo token. |
| PEP | WORLDS HOTTEST PEPER (PEPX) | `5UKhHNQdtSDBKBsSwF6TR38vYHLoMzQAmRaMuWSHmoon` | $0 | 4 | Impostor: calls itself WORLDS HOTTEST PEPER (PEPX) but isn't any official PepsiCo token. |
| PEP | Peptide DAO (PEPX) | `7UvrcvL2rWAQmkb3CBLqN6AXmGErxBr3s5x7Rj3tKUGd` | $0 | 12 | Impostor: calls itself Peptide DAO (PEPX) but isn't any official PepsiCo token. |
| PEP | Peptide DAO (PEPX) | `3H5s2nHYixsRJaycQsDnDhrCNMC3ij88puuEJvu6kZds` | $0 | 11 | Impostor: calls itself Peptide DAO (PEPX) but isn't any official PepsiCo token. |
| CRWV | Coreweave (CRWV) | `xdYaQjZtL8veRwK4H2nhtgXM6Nd1Dc5M4Fpp1VXpump` | $0 | 5 | Impostor: calls itself Coreweave (CRWV) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `H3NFPreAfbk6ME4npaBCrRj74QQEodhWaUYbwerGtMFc` | $0 | 22 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `EdRf8zGek8QtKB7ZNxS5tok31ceBFBvdMGYsqzks3fK2` | $0 | 19 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `CfXDFr7kbDTPMRMKW8QAJGVcx3ydCMj1qLamXodUPoGX` | $0 | 21 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `48n1ruRDW2mEm6msG6oob42PcbALiZketWtujR8guScT` | $0 | 20 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| OPENAI | OpenAI (preOPAI) | `EsC5CVSVN64Y6cpLFXH3WZnxBmvcy3mvp93NC1swaHVB` | $0 | 11 | Impostor: calls itself OpenAI (preOPAI) but isn't any official OpenAI (Pre-IPO) token. |
| MRNA | Moderna (MODERNA) | `rmgpdeSU1ELYCFKGMAbxMLqBwxRKRvft9eErjfq1oyq` | $0 | 11 | Impostor: calls itself Moderna (MODERNA) but isn't any official Moderna token. |
| DJT | TrumpCoin on Base⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ 0x7D33b8ebae6de490729B83eD61E82878f4A4Df81 (DJTB) | `H8q4xy1zisg1NYQkPG5WZYpmJaUvci4CBBbJ5aR5zACf` | $0 | 1 | Impostor: calls itself TrumpCoin on Base⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ 0x7D33b8ebae6de490729B83eD61E82878f4A4Df81 (DJTB) but isn't any official Trump Media & Technology Group token. |
| SECZ | Securitize (SECZ) | `92nKK1Qxsdi8UqemFhns3tmjnUHRDSbTeGVb98hJ2B41` | $0 | 18 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `2unidPUxQApVMFqveT9dNus81dKMea66LJjFFDNPLNte` | $0 | 25 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `6Gy37g24bke63QsGhLc4UJe81njAv7m5mQxngGLvUEuH` | $0 | 79 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `A32tKrLFXXreALdyDvQ1GeQm4LbffdC7Ta2pWhwrxy76` | $0 | 18 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `5SJgmYdPcybJ7k9Nmoxj74w51b5PWCMQqL7pWijj9H1v` | $0 | 17 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| GS | Goldman Sachs (GOLDMAN) | `EEAhKYoL4hQvStPRyZsbeCm1aYGGPR7b3d7tnAeWPGQi` | $0 | 45 | Impostor: calls itself Goldman Sachs (GOLDMAN) but isn't any official Goldman Sachs token. |
| GS | GSBCY (GSB) | `EUU3QZxj9e7Ci6CpYVxgukGexwWJRMLkQXFFiWq5Xoyc` | $0 | 3 | Impostor: calls itself GSBCY (GSB) but isn't any official Goldman Sachs token. |

## Unverified

| Stock | Token | Mint | Liquidity | Holders |
|---|---|---|---|---|
| ANT | Anthropic - Backpack Securities (ANT) | `ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe` | $3,438 | 24194 |
| NFLX | Netflix - Backpack Securities (NFLX) | `NFLX7qV57zuVxCoHy3s1jiGZyALraLNwttbxdvmYJLJ` | $106,406 | 7283 |
| CRWV | CoreWeave - Backpack Securities (CRWV) | `CRWVJeR2yEZuDUKYfGuKCHvLz8ywn4LGvovHfy5WiFmi` | $60,986 | 1420 |
| BE | Bloom Energy - Backpack Securities (BE) | `BEBVfXZ8uCxRBuunEbW9wcq9r7W9ySNo14oJBJkDgpZx` | $66,463 | 1335 |
| TSM | Taiwan Semiconductor Manufacturing Company - Backpack Securities (TSM) | `TSM2Hiuf7Z9REcwZFQvsBEekBYCYziWBABfFnj6V6gQ` | $91,463 | 1049 |
| IREN | IREN - Backpack Securities (IREN) | `RENzhrJQgmAnfcLhU1U5XwAMc6TC15UA6jCbPBaasnj` | $59,260 | 836 |
| CBRS | Cerebras Systems - Backpack Securities (CBRS) | `CBRSFBbQPpp77NpMcwbTN6fhBHmZM94oFLJvruytw4Fi` | $56,911 | 458 |
| MSFT | Microsoft - Backpack Securities (MSFT) | `MSFThX899B1DddH5jkyMpdArWXzP85VXLYDrbGGcRJM` | $255,573 | 319 |
| HOOD | Robinhood Markets (HOOD) | `86bMHCGZZKqnRF7QEtDyBkNv8kT5gXGwedbM5LhkGZKf` | $0 | 13 |

## Ticker squatters

| Stock | Token | Mint | Liquidity |
|---|---|---|---|
| META | MetaDAO (META) | `METAwkXcqyXKy1AtsSgJ8JiUHwGCafnZL38n3vYmeta` | $1,720,902 |
| SNDK | Sand Kitten (SNDK) | `8t5C4AWDg4CroMChxdo7rG2e8nJM31QG2GG7Czx9X7x2` | $48,335 |
| AMD | Always Moist Downstairs (AMD) | `HjiBij1BcEwjcgPEb22K8y7imdgaf1kHGMHuEgcDpump` | $41,658 |
| AMD | A Meme Dog (AMD) | `DDmGnuvroxVrb7CSyjYcezFU8gnAfhKasg4ZZezmpump` | $37,969 |
| PEP | smol pepe (pep) | `Zc4uJVrHC2APe9qKwBD11Gg4BbvQr3naM8f7Wiopump` | $28,270 |
| META | META (META) | `METADDFL6wWMWEoKTFJwcThTbUmtarRJZjRpzUvkxhr` | $26,821 |
| MRNA | Most Retarded Nigga Alive (MRNA) | `5bRJABA8cQuYXQHuedz3VpcRnGQBYzdx99RYqSGfLoat` | $24,004 |
| AMD | A Moon Dog (AMD) | `36CNzFyiMSMGM7ZG97YgBedZHF99Kcf5b5PKZq8fLoat` | $19,327 |
| AMC | a meme cat (AMC) | `GpTEmPGmgx9HDThCR44xMyJoXZkDYtzTkPs5zAY7YDcY` | $10,288 |
| MCD | McDonaldsCoin (MCDC) | `DHS1JnKrzmaxGScdcNigkgBRpY4pNeLeoTaoPZhipump` | $9,689 |
| GS | Bottom Gs (Gs) | `G4kfwWVQgg5wUZJPJ6M6vHcGcew3MjEoGJDUKeYSpump` | $7,781 |
| GME | Greatest Meme Ever (GME) | `9n43xu8Wv4kLwnh1UqDPrvVgPYU4ZTS2ByL7k9iJpump` | $6,995 |
| PG | Role Playing Game (RPG) | `Ekfbe93ybDm7JnS3xFbTVrfiov2xtx7bgJkbQc74SLWo` | $6,919 |
| MCD | McDonaldsCoin (MCDC) | `AQ9KPW9cKSni5rjtNMtD3uPMQy9mg8FbUzRZkDEYpump` | $6,344 |
| AMC | A Mario Cat (AMC) | `J7bLsZcpkfky92ir8k36Munz91nHKtcDNhDy8d3Qpump` | $6,336 |
| GME | Gigantic Milker Enjoyers (GME) | `9gexoGn8qnxT1XpncwNXJDwQci9cPGuNXG3uNfDkpump` | $6,104 |
| AMD | Advanced Micro Dog (AMD) | `4ArNPRk8ATz6vVobaLgpvWxK2dQm6BeGi8TPDhCrfSPX` | $5,331 |
| AMC | A Micro Cock (AMC) | `F2n5kZhkRz3XZMRRdvqQtZBmLS9NT5QQvbUJtFnupump` | $4,307 |
| PLTR | Palantir (PLTR) | `GtAckyxiBfz41kF37ESF6AzDBxY7fpRPSuRTwmYoaAWg` | $4,191 |
| CBRS | Cerebras (CBRS) | `4yEjcMiy6GAgrpWpUvhUXfaP1vQmJXfqJjEyxBSZpump` | $3,958 |
| GME | GMELon (GME) | `8GgoeSWS9VG7HkkHBaANGZKYyHVPHUBsjNV7bLVcpump` | $3,738 |
| HIMS | Hims &amp; Hers Health Inc (HIMS) | `2jxQsDaphKBfDnSKuJ7V42dRHB3UDnrGyAfUGbDqpump` | $3,701 |
| AMD | a micro dick (AMD) | `2Er3UtbQGWyNgeKMyUs218i11Z6v4gtfgwmqoSNPpump` | $3,610 |
| MCD | Major Coin Degens (MCD) | `4onnnutaYwauMXAstNyf9jL3dU2Hk3rPwFjEzvKypump` | $3,470 |
| AMC | A Meme Coin (AMC) | `CDKMA1gJSA8yE24LbUwmwX7eJZtCs85Kv5pUC8Egpump` | $3,350 |
| TSM | RTSM (RTSM) | `3N5K6QsHgqd49wRQCcTvG3k94HWEPeiansusAU1kwMzP` | $3,306 |
| MCD | McDavid Coin (MCDC) | `AY3fzjE8emCmQ7mgDqCZM9SVaAdmTvxc9i8UnWvopump` | $3,151 |
| GS | Goldmans Sack (GS) | `FhR6AdyCeTQMdxNfHiyLYj8MxFhmNPL3Nduj89e1pump` | $3,028 |
| MCD | Ronald McDonald (RMCD) | `ucYmrWBP6JvBmyvTSGQLWjHyUi4fReF2rhLtHYBhGbC` | $2,896 |
| AMC | a micro cock (AMC) | `3WvaK6EXZiFMxJRuP8jSpkoeyMa9NreZQxiBYyR9pump` | $2,821 |
| AMC | A MEME COIN (AMC) | `52wEvSoaWpGd1FDFWePwWm43vr4Uy7Wrrq5Ye76q8xbU` | $2,814 |
| MSTR | Meme Strategy (MSTR) | `Dy3KDyr91NxyW399kNkev2kgDoNsUQjtjZ4LP2aKpump` | $2,808 |
| GME | Genius Move Eventually (GME) | `GDHWpgaBWVnJmg84bHoZZYBkQMhA8yuGQbpk7NQMpump` | $2,803 |
| AMC | A Massive Cock (AMC) | `CfdPvuKbWkiYTXmoso6J45NDouB4qWv1CGJ1Z3F9pump` | $2,737 |
| AMC | A Merry Christmas (AMC) | `BspJacALELT8hxECj99H2rR3LKeKTPPrbzMDWz4pump` | $2,646 |
| DJT | Donald Jew Tremp (DJT) | `2ZAN3QMmRU2uMSRHeKjyADvcSyXzE4kuqedWDLL6pump` | $2,592 |
| AMC | A Mini Cat (AMC) | `4j4znoCFrNDqKYwSrbrcr4Y3s84C1gmj1SLGN4PXpump` | $2,556 |
| NBIS | NBIS (NBIS) | `tTDt55oFHawcHnYmT56wAbDgRnafGZQ9i25cnLgryaV` | $2,534 |
| GME | Greatest Meme Ever (GME) | `D1trGmtj6EPe6kRQ5s26rBW3XhWMoLKKwvR8uLrFpump` | $2,533 |
| DJT | Kiss The Wall (DJT) | `rVc5rayfKexS3FBmCY66wmUJyvmszZ6Fd51SH4Upump` | $2,498 |
| GME | Greatest Meme Ever (GME) | `J9ARCa8FoxHscCvDjJoxmrrdAgwStSwwzdJh5pWjj8ms` | $2,497 |
| MU | MexicanAIPikachuConductorBrain (MU) | `27vqYu8dVZEDnv1Y1ZLFSDdVsyHYTYQwVAzQTg9epump` | $2,489 |
| DJT | Downald Juw Tremp (DJT) | `4Spwk2ywu2cxEn3dWBTmTRdKsbiyaigDzhQUBCGepump` | $2,470 |
| DJT | Donald Jew Trump (DJT) | `UW7h6LV6unCwzhZmXgBLHbN1WtD2nGFyVnjXqy8pump` | $2,443 |
| JPM | JPM 
Coin (JPM) | `eKHxgv6Vj3nQZMdNSUne4tcFV4E5QY6XUBvR42epump` | $2,412 |
| DJT | Donald Jew Tremp (DJT) | `8k6ux1APRCEW1gtmwfKUxwKu5NVsMXhMmzPP13q6pump` | $2,406 |
| TSM | Team Solo Mid (TSM) | `52b8EhUdBHFoiz2EDbTSf8sBgZZnx8s7unLGRGv1Mzaq` | $2,405 |
| OPENAI | OPAIPon (OPAIPon) | `pbbFkfYBRDqUMNSUL97fEKmtjx35rKvnDNmXAN1pump` | $2,405 |
| DJT | Donald Jew Tremp (DJT) | `C3c1VsW31TeyqrqF8HM3UTph7rkkJS4tW6AYsESApump` | $2,387 |
| DJT | Donald Jew Tremp (DJT) | `7EGkqJj8FGGZmNHJFNMLik9gsYfMNtqjFDYzaFmrpump` | $2,383 |
| AMC | AMerryChristmas (AMC) | `6giMBGZ2mfT9PXi2rerRL3S7inPSfaTbi6FhQPuUpump` | $2,372 |
| DJT | Donald Jew Trump (DJT) | `6wFuramc6BcSLPJFwWPZmnYtgYed1ABzQMzjz6FrPbpY` | $2,358 |
| AMD | A Moon Dog (AMD) | `2YCEEKVHiGo66AATVAt9cv3LJ2RrPsLYDPahLHXSpump` | $2,351 |
| AMC | A Merry Christmas (AMC) | `GotiGYTH1yXjvCrd2vVmcxhnme7HWUJyFBkEzAWPpump` | $2,347 |
| DJT | Donald Jew Trump (DJT) | `AYep3MDcaqdNeYTqiZYzZDRkyC45joNDqzfaT4Vgpump` | $2,334 |
| AMD | Advanced micro dick (AMD) | `9PS4xBdqakZ96D1T9QEpKe3YViykNxWMAoEA8jSRK2m7` | $2,321 |
| DJT | Donald Jew Trump (DJT) | `A4Gfpc7arQDwuemR2UiXaXRjA5qaVLpjgFkrBodtpump` | $2,315 |
| INTC | I Need To Cry (INTC) | `FvPvyEw2PAfjYPme4tm8RjptHnsExRqtfoJgia39pump` | $2,270 |
| JPM | J Pee Morgan (JPM) | `Gpyp7ywVb5XKWKcxetBoSQfS1H79XNSE3UzFUsHdpump` | $2,215 |
| MRNA | Synthetic mRNA (mRNA) | `ABpfAYtndZKLVJLufFe9JyPcB8JjnVCx6b11miRepump` | $2,181 |
| TSLA | TESLA COIN (TSLA) | `CYfZuq1hcAR8T5Fm4bt8bA5ws928ZzDYSqK3DzMzpump` | $2,134 |
| PG | PG Transparent Addresses (PG) | `HhvMquJEjgMEtrZFMrEtyUYT8CPFaoseETUhZzJDRxrR` | $1,815 |
| MSFT | Microsoft Token (MSFT) | `6zWszE43FJwtgvtu6tZzJvRRGnb1eLSfHt5tfSJGpump` | $1,716 |
| DJT | Donald Jew Trump (DJT) | `8ZehpeBs3RG7bNck3HowFybXA5NTZrHMKvE1Qq48pump` | $1,686 |
| GS | Retro Goblins (RGS) | `BZXfQoU1HHYvWzRvoQjLuFZgfaEogRpX9R5URaarnDGL` | $1,637 |
| JPM | JPM COIN (JPM) | `68xW3Bpf5ax6ML91yLbAHCRNjxPAo4R5XTyLqA5bNPtM` | $1,619 |
| GS | Gold and Silver (GS) | `42db3wDeW4Dqr57fK8s6AUSj2rdJzgTz3MCPE5sHpump` | $1,601 |
| AMD | A Mega Dick (AMD) | `PjFXJg22oDaUri3t3zodk9gLhaqiHNdAwPCbx7rpump` | $1,557 |
| INTC | Intel Cat (INTC) | `5cNaeFkSqLGVE3BJufKVAzJtxkH2zHhKu3Ao7PCipump` | $1,509 |
| JPM | JPM COIN (JPM) | `HAmxfHc5k26HBSGbPFGM8qtLRLfwuLQeVWKThSo1pump` | $1,437 |
| DJT | TRUMP SILVER COIN 2026 (DJTC) | `6aS69hQJGG7YcpyJashAgkt5yxcX3f3NmfUNqsfXpump` | $1,382 |
| GS | horsol (RGS) | `DcAbwUtcjy7YsusH4FowpvEYzboBjBG7hAERkVqUpump` | $1,364 |
| NBIS | Nobody is Safe (NBIS) | `3hxpmfqdG3ryrFrrUtFk2P2NYmNtxTH7YgmuTZy7pump` | $1,362 |
| MRNA | NEW AI STEM CELL MODIFIER (mRNAs) | `CXFMX9iqsSFfY93K9Y5BS9KaouEMwuZUBDLRYHjApump` | $1,329 |
| DJT | Don't Jeet This (DJT) | `E29yiidzzFmPqcW6eRqDsJHbEJrupXuNdggEttFHpump` | $1,317 |
| GS | Genuine Stupidity (GS) | `EbyQeLfCeCgoCAbPmCgRRghbThf5S1CJGv2vWHpppump` | $1,317 |
| AAPL | Apple ｜ Official Team (AAPL) | `H32GSqXu6qJkEQhE29qqeYa72G8DKykZBuXFXTsWHtGz` | $1,249 |
| NBIS | Nebius Group NV (NBIS) | `Di9Kjaxidt6Zym38rMWxcKahCg3P7bQhnrRs2PZkpump` | $1,077 |
| GS | GlacierSeason (GS) | `Fe9tP1iSFwZKhXJoRwepVm7yLMfqh1rQES8R9aUvubU` | $1,048 |
| MSFT | Microsoft Token (MSFT) | `7NBzzvCV5JRiWFytk57tiP7657ojMCM4qsGfdWTUpump` | $906 |
| HOOD | Retardhood (rHOOD) | `6TXgCyxAdKNg9CS9XjzGAXvssa2U4frtJc2Ej8s7pump` | $567 |
| LITE | Litebulb (LITE) | `Fyakemg6GNtajgVRyrK7XRSw2AK6i2XfszdBWAeupump` | $417 |
| PG | PG (PG) | `6inq1pAd1isu4CtvH4piVBHfcs5hyDTDFQ6LY5yEMy3Z` | $404 |
| MSFT | Microsoft Token (MSFT) | `JAWRMuj2uHNrE7vaUTPrgSYVzxA7dcJ836NT4qMypump` | $100 |
| MSFT | Microsoft Token (MSFT) | `Du7hpvypAGZPjG6LD8v9n7KkWAujCme5q3EAFPkYpump` | $33 |
| TSM | tsmreport (TSM) | `EZYVKRRGDVvp11pvMBrmLoWbRDeUHrPCP8scCYoGbcS5` | $13 |
| BE | RGBPEPE (RBE) | `bPMUDBiHNEsrhSW3tm3JDyV44RGAkLzXHRXpqJcZPBm` | $10 |
| PEP | Pepsicoin (PEP) | `BbkRzVrfNCtDCqfLJZTmGkc7fL8mpVrMR96WbgHaVgJc` | $8 |
| GS | SMART GLOBAL TOKEN (GS) | `A1keUDicm5qfjipjjwhabK5eQtvBKkcdWGvDXMqvbZ3w` | $5 |
| LLY | LeapLily (LLY) | `BhpnZXsSznnAtt65ggtoMynMYZhPcKPhA7u9Cw5fd3fV` | $4 |
| PLTR | PALANTIR AI (PLTR) | `2Z5ADWiwudJgACrSMU2tWwKDnp12n9WEKwp3TN1wpump` | $2 |
| NFLX | NeonFlux (NFLX) | `4YcR5nU97dECqvmzVpszA8A3nE3EDg3MQcAX8cURT7dx` | $2 |
| PG | PepeGold (PG) | `AiEPmLLwvVZFT9J3huC7PThGY9TXBGTKs4CZsHXQmoon` | $2 |
| PG | punch girlfriend (pg) | `BoBRJ68d68oTswXtiFZyeQowJvNxw8NXbArp5v9Apump` | $2 |
| BABA | Baba Yaga (BABA) | `BaBaoWKy6xzkMYjN9aL8e9dtensMKD7e7D8nzYJwNomA` | $1 |
| PG | peanut gallery (PG) | `4PnTKu7WnvTtQfZ3BdhwsnuQwxkV6wDX1XaQnFRK2QmS` | $1 |
| PG | Phantom Ghost (PG) | `GE7BAVUQ8NTRsae1cRoB2oMvJQM1WrS1qHJJ1G5uAec2` | $1 |
| PG | Pepe Grow (PG) | `5xZPerLHHaUWjBjS12xZsb3X3P8CsUxXuF4t98YcMLE3` | $1 |
| PG | Pepe Gosling (PG) | `8GWmGMiUxBFhLV5gUbUPhNfU15egKbPxPip1YXT2VzBg` | $1 |
| PG | RPG Terminal (RPG) | `EADyWcCxcq79hh35etQBb1DsV2Ys8aCBgqVpKMEUTdQe` | $1 |
| PG | RPG Group (RPG) | `9JdRA47zCKeswwSFokZ9GGqeAt5X2sMYWzFnV7vN9dj3` | $1 |
| PEP | Ruby Pepe (RPEP) | `2dD6qJJ4WUr1enLGPpMH3wv6RHnSrQbxEXkDx5DtTqa9` | $1 |
| OPENAI | preOPAI (preOPAI) | `CmRjZ2MGr168BBv9HmA1NiL1NLdD2GCzrGkm8FWA3XJb` | $1 |
| IREN | Irenmen (IREN) | `DpY4NMNjZAg1vfm5YGqJouuAZis8P3K7Eq85rjT34PYq` | $1 |
| DJT | Official Trump's Casino (DJTC) | `7gtV4ZyrxpyiYNFZpajiNS6xW4f1GzEAJ2PKFMuiyq9b` | $1 |
| MU | Rainbow Maraca Unicorn (RMU) | `v7hCoB1e2tsnkhdCLgppmFQVB4KTeTJwDeBVuYdpump` | $0 |
| MSTR | MSTR (MSTR) | `MSTRBbyrMnDy5qWkcLesFcJZhXkrZis9fuemeMFwxfm` | $0 |
| CRCL | rCRCL (RCRCL) | `8UGPNdVuERLjU67No398y8Cv6MovkeriLE7n2vxBHCrU` | $0 |
| COIN | piss (rcoin) | `zwz4a9oo1ujnPkaenyWmokQcZimg6XYxBwp6uFP63Qh` | $0 |
| COIN | piss (rcoin) | `y8mtVyQfVnPUVir4UC8pwyDUY4GAYQhJipqLF2AiJFK` | $0 |
| COIN | SEMAN (RCOIN) | `xT1ZYDQqSKWPY4xM3W2Cwe2NYi8Yhnukevxb6NzLx4D` | $0 |
| COIN | SEMAN (RCOIN) | `y7MGuYU5Ucyq278ph3NxfD45oaQmVVWS8vMUyesSxUo` | $0 |
| COIN | SEMAN (RCOIN) | `xmeAnWwX4e51f1jVr8RPKHZ2yCYBVqceJS5mhVCVzcv` | $0 |
| COIN | SEMAN (RCOIN) | `xxeqxEkCK4f1ouysGDFUb4FdQbaKfpk6qZXVhWk4bTf` | $0 |
| COIN | SEMAN (RCOIN) | `xjPPHGDkhevc6okpKhRMgrknh7mCcfLhtguNRaztN2J` | $0 |
| COIN | SEMAN (RCOIN) | `zHejr9RRntmnZi4TE1cWU9ZmPvMXfgQqPnybgY8uz1Z` | $0 |
| COIN | Rigby (Rcoin) | `zD7gaLXA5eBT3mvbfEBNPfqNxHmyWXqLy3S2M7891nV` | $0 |
| COIN | Rigby (Rcoin) | `z5TPkzbpNDjDbirYaH13uhpcHzbfz4qtjGPupV8qdG4` | $0 |
| COIN | Rigby (Rcoin) | `xdxNi5u9dh9JLnuAr47g8hEptv57DmRQZoPQyX3krCz` | $0 |
| COIN | Reddit Coin (RCoin) | `FrZYAt7yYw2CRsEddp3EYsnGqzjtwZHT4s94ZSXj6aWm` | $0 |
| COIN | Reddit Coin (RCoin) | `EGPBNfBxEHcTUVMtmck1e6qctxQK31M27SZHsCG7ts1y` | $0 |
| HOOD | Robby hood (RHOOD) | `C3CKHwGV7JBLfdtbSPhq2na74jZ2vFzJw4TZvP9YovSX` | $0 |
| ORCL | ORACLE AI FINANCE (ORCL) | `5piVd3AEepwbZfehLd63veyHcPUtASju7MpviDDpump` | $0 |
| ORCL | ORACLE AI FINANCE (ORCL) | `UTxuFxknLvCNWovuVdLM1rF7E2Sg9K6f5akoVC7pump` | $0 |
| HIMS | HIMS (HIMS) | `HahPBvN4DH7DSKSCCbWAink97jpXB7UvBeprqUk4fGz3` | $0 |
| BABA | blind mystic baba vanga ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀  ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
ATLLUGEDZhGP9Nbb8pPcUjd4D8BgJMpogjPdgqR5pump
$BABA ⠀⠀⠀⠀⠀⠀⠀ (baba) | `BAbALWkZNjMGpFNbySRR1jfxFrBJ8X3ke5pss7LmjHiT` | $0 |
| BABA | Baba Yaga (BABA) | `BABAktYaYC7R6WjYK73nw9fFXtRSPCEqtxX9GE5tdSH9` | $0 |
| BABA | Babakoto⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ 2iZeuyzuh4fz3BLyDoaekEJBRD78NUrwfcGLugRWpump (Baba) | `CTip1XGXnr15TuXYAtc4jBPL4bympPT8hquJsU834WjG` | $0 |
| TSM | TSMC Ltd. (TSM) | `BTm5xRE3pAdzKJZWCEkTJ9E4AiBKzz2tsxWBUz2vSGX1` | $0 |
| TSM | TSMC Ltd. (TSM) | `BqqPPe4epwb2ewwS9Cmo68M7KvxQtq9oKbUTjc7Ewinu` | $0 |
| NBIS | NBIS Stock (NBIS) | `2P5zohxDyYRnmTs485wGxyzBKM4aHQyGTt9KXGThYruQ` | $0 |
| NBIS | NBIS Stock (NBIS) | `Ga69GP8xcsNM2Z8qRMQvrQ6BxkiSwmSV1j5LTzLUL3UN` | $0 |
| NBIS | Nebius Group NV (NBIS) | `Pf3DtCEvWGXfqpEmC3UGTUEHiy4tPxWU8E3KkQDEyHq` | $0 |
| NBIS | Nebius (NBIS) | `6x18KkpEHCRUSGj2mpGLkm3Vg24w7U8EUruFrTx6dKZf` | $0 |
| NBIS | ANUBIS (ANBIS) | `CgLpbmGH33Jfq9iG6G4MbVNxtBfa1HiMtiGrMtgDHhJy` | $0 |
| JPM | JPMORGAN (JPM) | `7WZzQoaEZE3meMSB2Kz2aYhnAbZSong3aQkcgG64EaGo` | $0 |
| JPM | JPMorganCoin (JPM) | `iBmYpWG44Cg7rVKXUrn7FYy1gsvjq65GndyScoopump` | $0 |
| JPM | JPMorgan Chase &amp; Co (JPM) | `HP9ThB3q9zpELxcxWQSgqhVn5paZvXLhRt9hyWsCFaaw` | $0 |
| JPM | JPM (JPM) | `BzNe9cxLurqK4z1YuZ9cnshzoC9fyjTPQraP6jonJYSt` | $0 |
| NFLX | Netflix Official🍿 (NFLX) | `3BjKWhBAKJFT5dfxMuGTR22X98MLGApipA7AKqEcmoon` | $0 |
| NFLX | Netflix Official (NFLX) | `AY6fvPGRdmt9HV4FgStRthwf6WzMNYh6GqC57YK7agEg` | $0 |
| NFLX | Netflix Official (NFLX) | `Ba36giLGGP3fCpUKodSFvEUavFKe6JiuPRra5oiY8UrU` | $0 |
| PG | TEHhn1FXVy9CvzsVjNkRbRSaUNsPWqBrBvZx4TnBh7G / Prison Guard ( PG ) (PG) | `65iN31M8HygoEXhCrqMpQFd8U3aHJuDK8QttWFD2Ytak` | $0 |
| PG | Pokémog ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀  ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀TQFvheDKyKdxZYnernCpXic5PqFDwNmKzM / $PG⠀⠀⠀⠀⠀⠀⠀ (PG) | `PG8MGFewB7SNHEvGs5ry1MKW3MdokEW182WxfDSks3j` | $0 |
| PG | peanut gallery (PG) | `CnTRGn4jnSfXwn6pJj8X4zHxVR5vRXAnDgCxXQC41cnP` | $0 |
| PG | Polygon (PG) | `5TDMfne8TMLDUStniArBf1VVZv7VvMZvr3yhQqHhZN6i` | $0 |
| PG | PepeGambler (PG) | `966nT1FtZ635a5CeQNeB3rkfJ2CdE9USziBG8xkAYsXR` | $0 |
| PG | Petor Groffin (PG) | `BowgtPoQjBmg3LU88rd3rLWevd97HYecNBQk7P7YbBDK` | $0 |
| PG | PEPE GANG (PG) | `DrvbzpMciFwHhvqG34EmmsUxCmyEfpGEED9Rs2zCsaai` | $0 |
| PG | Pasta Grannies (PG) | `P1iTXEC7hdJF88FNSDZyQaJnG31zqUQvdJRHL3fRxEG` | $0 |
| PG | Pudgy Girls (PG) | `6KZHxMgi2NYCihg9meVBuWEH5bEEe49EZ7WsjYAYxQeG` | $0 |
| PG | Muslim Digital Currency (RPG) | `RPGWswDS3DPqHXiSFqUDNjCf5Zfu29NQfG3bAJpbJ8R` | $0 |
| PG | RPG Terminal (RPG) | `38DYvpsoupx5eNXFPwFyELfBtxqmqXoeYQjBgekmA1U4` | $0 |
| PG | RPG (RPG) | `7Fi86R6mU9u2QQkncQMVcP7wxLMS6qGpTRqPHsDiw5HF` | $0 |
| PG | CLASH RPG (RPG) | `Ehaw4jiKHirjbbeoK5AJmhiNjsGwsscFvcJ1GmnjjJtQ` | $0 |
| PG | RPG Maker AI (RPG) | `CJ84Ni98f7RhLbat79neEwZ7TB4yCGqwwPcUvHpWew6N` | $0 |
| PG | RADID PEPE GOAT (RPG) | `CG13qLh1YRKkPnSVyXostUY5Mwc8kceugyUwvGfawyfR` | $0 |
| BE | Retired Billionaire Energy (RBE) | `ZEUXcoQfoaBsBRDzopW5P3mAUGiYCLb1uYL6EtVUNQP` | $0 |
| BE | Raydium Burn &amp; Earn (RBE) | `GzBqB6fvokg6eWWgjmZRyiKg22oD6WHF3s1iLTzWDwaE` | $0 |
| MRVL | MoonRaccoonVapeLizard (MRVL) | `BZ7R4LtQmqBAML1cc1Wj1v2k63FcgitUdYjJfgwKT9oj` | $0 |
| CBRS | Cerebras (CBRS) | `ETVDukf4cSHbuUSProeTJxBbhPJJva9GaGJ2u1wW1HmH` | $0 |
| PEP | Ruby Pepe (RPEP) | `Ddao77YpZBGz7tuCzuFKSeafVFbgHzAdopMTwBDT9snE` | $0 |
| OPENAI | preOPAI (preOPAI) | `7jdAF4Xst7CKnuAibrc1n7HizdQTPYb3RYCFCqZs2Zia` | $0 |
| OPENAI | preOPAI (preOPAI) | `8L6gPtnreuNqULftM5iCkhUd4UbYrsBdyYS21ugAFPir` | $0 |
| OPENAI | preOPAI (preOPAI) | `9bDK61co4CQ4Jx9QJ2myrY74Wv7xPtZJ667cU7k8D2t9` | $0 |
| OPENAI | preOPAI (preOPAI) | `Et5HURhdLTh8mqng71QWhmZRfmWZhgrQNXPsYmqH5RUG` | $0 |
| OPENAI | preOPAI (preOPAI) | `8xpJa8cEoc3dHg9QgLXzoV9xs2v26M8snegpddQoRBuv` | $0 |
| OPENAI | preOPAI (preOPAI) | `Xg62X7jeKaVnpwAnaDy351GFf5bAhDAu3NyRHRWzggh` | $0 |
| OPENAI | preOPAI (preOPAI) | `9nJzMXugAL6ztL7pjZTcRKvzSCJDsMxXyrC47c8NiX7M` | $0 |
| OPENAI | preOPAI (preOPAI) | `CsP79XdcZ24mFy4tCTg7r3mKwmhBh3ymUtmM6P63SBU9` | $0 |
| OPENAI | preOPAI (preOPAI) | `32QBrYnAiNAYwH9K9jY5uHTreUkxJwri7hsy6oDbJWmF` | $0 |
| OPENAI | preOPAI (preOPAI) | `3YokMZCVpSkmKCecuaTBcAPVftax3GR3D4YYZNcjq8Ec` | $0 |
| OPENAI | preOPAI (preOPAI) | `A2khDM9BHiWzgZWwPnE98gwdnjihvvdNCnAtCMhpLFzJ` | $0 |
| OPENAI | preOPAI (preOPAI) | `BK54udynY8daRWwA1gxHZyiMbkFkbyd1mpZ47X3vPWMj` | $0 |
| OPENAI | preOPAI (preOPAI) | `5dqGYrkZ2SJ63jhB7capSnvxL2pn7cTzNVrJYNga4UhX` | $0 |
| OPENAI | preOPAI (preOPAI) | `DfPPFK8Ttfdzuuk96ucPsjKtqz6JEmpttVXVJFQywURB` | $0 |
| OPENAI | preOPAI (preOPAI) | `CbBnKbqot2yua8JnUHvpxKpHYWMdQ28empKJRo3NkJ61` | $0 |
| OPENAI | preOPAI (preOPAI) | `68ZQ5reoheqUt8wx2Ud7PXQik58StJFM1BZBFL9y9Ybq` | $0 |
| MCD | McDonaldsCoin (MCDC) | `JRYZFDdXudQb4zHtDTPXFYh3xoevkF5ymY9TE5AiphU` | $0 |
| MCD | McDonaldsCoin (MCDC) | `oG2udNKV1jVQxME8UtvFYptH2FcadrexgvavaBPpump` | $0 |
| MCD | McDonaldsCoin (MCDC) | `VhHLtbnsSVP5X8hwSs5L2NgHVH3vHcRarUvUxHhpump` | $0 |
| MCD | McDonaldsCoin (MCDC) | `4ikKC1VQhS2SxMgpMByAuujSt9M7Br4LoMm4F9waHhFj` | $0 |
| MCD | McDonaldsCoin (MCDC) | `EDp9qUN2UXUrNE9AeEGvSNcRGFa1Fkh19ECub41vmoon` | $0 |
| MCD | McDonaldsCoin (MCDC) | `7CAhrs8u48C4PnjGNEgTpg8CmeVMP85thd6iomNt4ZnS` | $0 |
| MCD | McDonaldsCoin (MCDC) | `GX2vKoFXL85TLjLtSvPUQAPHCdLbBSfReL1JqQUg5Ed8` | $0 |
| MCD | McDonaldsCoin (MCDC) | `8Y9yqb6uUGCVUigGobGN5bNR5gbHFWLyXZtrM9xKpz3X` | $0 |
| MCD | Meme Coin Digital Currency (MCDC) | `A1PqR3eHSYSZjgmX3heH6iuBstNp6rt5rmAjSXupump` | $0 |
| MCD | Meme Coin Digital Currency (MCDC) | `9WBC2Trb64kFzLPJNCQGprSg25zPdrn6T56UuzPLpiwf` | $0 |
| MCD | Mexico Cannon (Mcdc) | `Bn3mY5vN6QpKP5TPt4YfhBKeWFkxTBJfVYK8gNL2pump` | $0 |
| MRNA | MRNA (MRNA) | `aNnUXiWy2vtAR1eT2DQpQATrRsKt3rGtKaGyvNPDKQr` | $0 |
| MRNA | MRNA (MRNA) | `63dGibuvrRaWdtKiPnNgsDXLFQV9Q3nbEDiNtbfwxVZ4` | $0 |
| AAOI | AppliedOpto (AAOI) | `9AXgz7k217a6TCtBaMNn4wTitUiA73NRq6VGGgawoRyN` | $0 |
| LLY | EliLillyandCo (LLY) | `5JMDtEzbKeHuzmJmSD7hoB4ruSHBEyK9X2cyJUAZgBP5` | $0 |
| DJT | DJTcoinsol (DJT) | `568GEy1Rtos7u3byQGUZQ5uzv9t6ok5R6Wdwzqb4ho7b` | $0 |
| SECZ | securiteez an exchangee commizon (secz) | `CZqNK2ownyjoc4MGvCNbAC9DaYrHVQcVZm7anMGfxGs2` | $0 |
| GS | goatse singularity ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀  ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
AxHsFDMYcy3JKpdskPGhn34WpZQGmXBiid94jPVzpump
$GS ⠀⠀⠀⠀⠀⠀⠀ (GS) | `GSRvU8P4oHxeEsfFVTjgSrPeuLURFZoPjqtyZvhYjXSw` | $0 |
| GS | Bottom Gs (Gs) | `32NXACYMczNvNDB8HRhPXzoGULi7j7Aswt44yW1ZQJo9` | $0 |
| GS | Bottom Gs (Gs) | `FP8A5MfBJMW5uqr1banUioEDgzmq91NcG7wLnBxzkhAw` | $0 |
| GS | Bottom Gs (Gs) | `Cjo7D6UKrFwYcxjTBxEGYk66LF4axtrPy2u3mAjPmRfm` | $0 |
| GS | Bottom Gs (Gs) | `H5LUmahvLUCtaBaPMgrNSsVp4hECqYyKMq67ky2Zg9H7` | $0 |
| GS | Bottom Gs (Gs) | `C3dRg2zNhMt1J23te5hTUSevNpoLjPMhFSMNpKdcNHVk` | $0 |
| GS | Bottom Gs (Gs) | `ocwLd7MvgNFDZFG8HTHmXCyzXQCgS87yUYfnqKg18Yx` | $0 |
| GS | Bottom Gs (Gs) | `ByBrYUX3NEUNWXcvm1KowLvQ7ws6TWcLcNXE2BbHJ3oX` | $0 |
| GS | Bottom Gs (Gs) | `C7z2jxYADk7vPWQYx34PNEC6dbLGBnw3da6vaY3sqVgR` | $0 |
| GS | Bottom Gs (Gs) | `9CPVbjFrgJDgnMhThHLGvTyX2CRMtunJDQSBi25Ya2Pu` | $0 |
| GS | Bottom Gs (Gs) | `J6jEyfeh7UxycSSPP5RGe2ayfihaC8HkKCmvN248NC3q` | $0 |
| GS | Bottom Gs (Gs) | `D8mhSCToocMngfZTmwqbE4FEbud5vQtCVSBXCDLw5yfo` | $0 |
