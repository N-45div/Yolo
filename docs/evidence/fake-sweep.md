# Fake stock-token sweep

Run 2026-12-12T15:03:26.403Z with `proxy/scripts/sweep.ts`. Data by CoinGecko API.

For the 47 most-traded tokenized stocks with an official Solana mint, we searched CoinGecko's Solana pools by ticker, issuer symbol and name, kept every token that is not an official issuer mint but uses the stock's name or symbol, and ran it through Second Look.

| | Count |
|---|---|
| Official issuer mints | 130 |
| Look-alike tokens found | 316 |
| Flagged IMPOSTOR (claims the stock's name, an issuer symbol or an issuer brand) | 151 |
| Unverified (names an issuer with no listed token for this stock, e.g. Backpack) | 10 |
| Ticker squatters (only share the plain ticker; shown as "not a stock") | 155 |
| Look-alikes wrongly called REAL | 0 |
| Stocks with at least one impostor | 33 |
| Holders of impostors, added up per token (a wallet holding two counts twice) | 53,466 |

Liquidity below is CoinGecko's pool reserve. Fakes are often paired with another worthless token, so a fake's reported liquidity can be huge and meaningless; holder counts are the better signal.

## Impostors

| Stock | Token | Mint | Liquidity | Holders | Verdict |
|---|---|---|---|---|---|
| MRVL | MRVLX (MRVLX) | `3mFtp8EqhXpKohNFzH9s2CmoYSFwrboDmso54MA8wRju` | $4,227,372,926 | 22 | Impostor: calls itself MRVLX (MRVLX) but isn't any official Marvell Technology token. |
| SPCX | SpaceX (SPCX) | `AoY1QDCr3YcQv7LDWQgMkdPhVRcPNUMsc7UXT3YmwALv` | $2,950,043,584 | 44 | Impostor: calls itself SpaceX (SPCX) but isn't any official SpaceX token. |
| ANT | Anthropic (ANT) | `E6cBNczCb6QNvV5xWKeK7D2h3xJq8ki3V2Lprxax4BNL` | $2,515,719,802 | 25 | Impostor: calls itself Anthropic (ANT) but isn't any official Anthropic token. |
| SPCX | SpaceX (SPCX) | `DK2FpfhDXvgGw7RSnKnrDaLSRHFXzmWM5En73V8Y7r15` | $1,251,933,192 | 25 | Impostor: calls itself SpaceX (SPCX) but isn't any official SpaceX token. |
| SPCX | SpaceX (SPCX) | `HrCTrGbkmDKk8jqfUSv13fyQVmadyf25BjCubpS6Lm6u` | $452,412,233 | 17 | Impostor: calls itself SpaceX (SPCX) but isn't any official SpaceX token. |
| GME | GameStop (GME) | `8wXtPeU6557ETkp9WHFY1n1EcU6NxDvbAggHGsMYiHsB` | $678,048 | 47595 | Impostor: calls itself GameStop (GME) but isn't any official GameStop token. |
| KO | COCA-COLA (COCACOLA) | `3Qrw7ptXwbEpXe3Bz1eRw8wLESSQTu5P2zEBqXyapump` | $12,889 | 3 | Impostor: calls itself COCA-COLA (COCACOLA) but isn't any official Coca-Cola token. |
| MSFT | Microsoft (MICROSOFT) | `BMSRDsDhwqyc14eYqbngEVMDmRHBfaa5y2G1644FBAGS` | $11,644 | 3 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| AMZN | Amazon.com xStock (AMZNx) | `4vmDuN8o2e1C3ks4AwdQPVCHCq8MN1d4MH7Acana1YsR` | $8,462 | 175 | Impostor: calls itself Amazon.com xStock (AMZNx) but isn't any official Amazon token. |
| ORCL | Oracle (ORACLE) | `2NZPnL4rQt54W4vyHsqjTg68C7nDVC5aWTL9pGKkBih1` | $7,085 | 1380 | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| MRNA | Moderna Inc. (MRNA) | `J6vt7grtjxTg253u44uUcTyKhzqqC1ueG11PGLzPH5c2` | $5,401 | 1 | Impostor: calls itself Moderna Inc. (MRNA) but isn't any official Moderna token. |
| ORCL | ORACLE (ORCL) | `CuBKmDjzFu8W6sePSbzLPzmiH8iffn3cnrrAHneupump` | $4,287 | ? | Impostor: calls itself ORACLE (ORCL) but isn't any official Oracle token. |
| OPENAI | OpenAI (OAI) | `4k7sGMc1GYngk1sgeXes33BAS9Dw5hTEfGZFPYamSTNK` | $3,552 | 15 | Impostor: calls itself OpenAI (OAI) but isn't any official OpenAI (Pre-IPO) token. |
| ANT | Anton Kutcher (Anton) | `EX4Uj8zQoT3tr7Ysbpnf7eQHy5Joh67LUb2Hhcsfpump` | $3,438 | 10 | Impostor: calls itself Anton Kutcher (Anton) but isn't any official Anthropic token. |
| ANT | Anton Kutcher (Anton) | `6nXH5qpzMiH4RvL8J7mj3yrU4brjwJ15NZfX9nbcpump` | $2,982 | 2 | Impostor: calls itself Anton Kutcher (Anton) but isn't any official Anthropic token. |
| AMC | AMC Entertainment (Ondo Tokenize (AMCon) | `8MAfPr1i5Aqivn6wzVdN4rbfhSG5VdgbpjnRuBu5c47f` | $2,912 | 1 | Impostor: calls itself AMC Entertainment (Ondo Tokenize (AMCon) but isn't any official AMC Entertainment token. |
| SNDK | SanDisk (SNDK) | `3RAdup6rpDofWoiTKZUWjRynKR2hMcwmcRP5N5jJpump` | $2,776 | 42 | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| MSFT | Microsoft (MICROSOFT) | `FcbLWSZHFYH3Mmc1Ghnr7RkV7uyXyzmFyFsc8GDg2c9Z` | $2,701 | 1 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| AVGO | Avgoon (AVGOON) | `9yd8GygLCC3PkaQnUb61ju8CwN1svBfC524tpPnWgcs2` | $2,687 | 5 | Impostor: calls itself Avgoon (AVGOON) but isn't any official Broadcom token. |
| MSFT | Microsoft (MICROSOFT) | `DyxxGTHaahzdXRQBitukzBPULMjWfQcrT92NU7V23k8E` | $2,673 | 4 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| ORCL | Elon Oracle (ORCLON) | `7qpVudv587qoKA7NQittSozi9r9TStYUSRj9EBMpump` | $2,633 | 1 | Impostor: calls itself Elon Oracle (ORCLON) but isn't any official Oracle token. |
| AAPL | Apple (AAPLB) | `A7zLaGaecEiKaN93BkbNpFYWZmf4XZcGn7bL7r71fpit` | $2,603 | 1 | Impostor: calls itself Apple (AAPLB) but isn't any official Apple token. |
| MSFT | Microsoft (MICROSOFT) | `ExhpZDauQuyDptigg7HFFPLzDYtWaD5SxZ2rah74pump` | $2,597 | 1 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| KO | Coca-Cola (COKE) | `G6w29wmiqXuuJXeuAGsV7KZr7QPCyqGgrptVjNzepump` | $2,589 | 16 | Impostor: calls itself Coca-Cola (COKE) but isn't any official Coca-Cola token. |
| ANT | Anton Kurtaj (ANTON) | `5HCPigUwk9pqJa5WmvRsZH51cNcwUaCfQG29fuZypump` | $2,574 | 1 | Impostor: calls itself Anton Kurtaj (ANTON) but isn't any official Anthropic token. |
| AVGO | Broadcom Inc. (AVGO) | `hPRZzdqTDmgTSzuHpVXHYjiBt6AK9BCjgFNWcazpump` | $2,536 | 2 | Impostor: calls itself Broadcom Inc. (AVGO) but isn't any official Broadcom token. |
| GME | Gamestop (CRAYON) | `Cb1B2CepjANYeG7ExGtyTxqGzoDouU6yfKmGPnJVpump` | $2,527 | ? | Impostor: calls itself Gamestop (CRAYON) but isn't any official GameStop token. |
| MSFT | Microsoft (MSFT) | `4w73VuoqkcPND5oGdeypdPi19hApcM26ZhvUvZwKtuJz` | $2,511 | 1 | Impostor: calls itself Microsoft (MSFT) but isn't any official Microsoft token. |
| MSFT | Microsoft (MICROSOFT) | `qaZs24WWSiBmyyfCSc458bQ3UaQiAGjp1Snh3KS2D7v` | $2,508 | 1 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| MSFT | Microsoft (MICROSOFT) | `3WYQ74QhZYas1YwB2CMifdL6Wb2c3fYW9PYfvUfNpump` | $2,508 | ? | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| MSFT | Microsoft (MSFT) | `FJmUgZRhW86XBurP5i193iPrPreZLN3tjQfVD1dToYwU` | $2,504 | 1 | Impostor: calls itself Microsoft (MSFT) but isn't any official Microsoft token. |
| HOOD | Robinhood Stock Tokens (RHOOD) | `7YQt8RrK1uLHyMWBGEZ2RwVeYmdWBC6hU49QEn3wpump` | $2,420 | 1 | Impostor: uses a tokenized-stock issuer's brand ("Robinhood Stock Tokens") but isn't a listed stock token. |
| GME | GameStop (GME) | `GP3dnzBgGLRRHiRGHxiAkRsXAcDVnmE9f2WjkpCYpump` | $2,418 | 42 | Impostor: calls itself GameStop (GME) but isn't any official GameStop token. |
| BMNR | Bitmine Immersion Technologies (BMNR) | `6fnoWG6JCqGTS59YLdLWMXz3YpnddF3t6MUbbh3Tpump` | $2,412 | 8 | Impostor: calls itself Bitmine Immersion Technologies (BMNR) but isn't any official BitMine Immersion Technologies token. |
| ANT | Anton Chigurh (Anton) | `DECh4XEVguGrHcxDrfXSww6FV4L89xpXUZoUuKNWpump` | $2,330 | 24 | Impostor: calls itself Anton Chigurh (Anton) but isn't any official Anthropic token. |
| SKHY | SK Hynix (SKHYB) | `6TsjfdSHWnkCrWEsvPkBWB1RoqKXT6f9HZMM9coLie4b` | $2,322 | 1 | Impostor: calls itself SK Hynix (SKHYB) but isn't any official SK Hynix token. |
| MRNA | Moderna (Moderna) | `93W1y9D6FX5mhPTjb9i6rCkTQMjqJrt1en1LTjrHiheA` | $2,312 | 159 | Impostor: calls itself Moderna (Moderna) but isn't any official Moderna token. |
| SKHY | SK Hynix (SKHYB) | `9ZztDZucBMRvjF6KDXC1JfW1EWpaYXTUYJtv5Ujspump` | $2,298 | 1 | Impostor: calls itself SK Hynix (SKHYB) but isn't any official SK Hynix token. |
| SNDK | Sandisk (Sandisk) | `B28NbAh6LFQ42Dk2tJ3Ax3dMFCLWgtr4dULo61Fspump` | $2,103 | 10 | Impostor: calls itself Sandisk (Sandisk) but isn't any official SanDisk token. |
| GME | GameStop (GME) | `8s65iEf6SQLbQcAxCsqWJenvAVsbrNiUUb9XgeHhpump` | $1,992 | 77 | Impostor: calls itself GameStop (GME) but isn't any official GameStop token. |
| MSFT | Microsoft (MSFT) | `EBHE1Jrdgrg7gzKZ7Q7PJ9PerPEqT1eZfSE9KKApump` | $1,949 | 22 | Impostor: calls itself Microsoft (MSFT) but isn't any official Microsoft token. |
| MSFT | microsoft (microsoft) | `CqTSXwgHPksQ6RxDMX2kr5TYcejJYAVBQ5h4Nu5ppump` | $1,925 | 22 | Impostor: calls itself microsoft (microsoft) but isn't any official Microsoft token. |
| META | Meta tokenized stock (xStock) (METAX) | `CbrSxzp4Xpuu1iJ3TkYxvU6ugQPKjwm38KxY6sJMpump` | $1,480 | 5 | Impostor: calls itself Meta tokenized stock (xStock) (METAX) but isn't any official Meta Platforms token. |
| ORCL | Oracle (ORCL) | `HS7u8vjZzXGaFZTTduEscChbpi3PYn87YmGK8xQfpump` | $1,465 | ? | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| MSFT | Microsoft (MICROSOFT) | `BLtrUS8cJjRfdfEmAxp8UFxxE1WUw8TrKrq3wQYapump` | $1,376 | 1 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| MSFT | microsoft (microsoft) | `CaNdbgyVCfXddJZDxr4YJYXXqv3N82LM9aAWdKrVpump` | $1,316 | 3 | Impostor: calls itself microsoft (microsoft) but isn't any official Microsoft token. |
| MSFT | Microsoft (MICROSOFT) | `CMNjJCFte1hBXXT16352arVmEfiPzXRNwjaRLTKepump` | $1,316 | 3 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| AMZN | Amazon (AMZN) | `AMZN6U5X5V7amsfEYbV4h5xW2PBLxFjwmQf7wvCDbTm8` | $1,301 | 6 | Impostor: calls itself Amazon (AMZN) but isn't any official Amazon token. |
| KO | Coca-Cola (CA) | `6DG8aw3xMXjAqVjFXBc5qy4XLjEFpotinmFVu398pump` | $1,301 | ? | Impostor: calls itself Coca-Cola (CA) but isn't any official Coca-Cola token. |
| MSTR | Strategy (STRATEGY) | `2at434DBfGWbQcokhb5yUm16wwSr37o5QGWeMgYepump` | $1,291 | 1 | Impostor: calls itself Strategy (STRATEGY) but isn't any official Strategy token. |
| MSFT | Microsoft (MICROSOFT) | `7F2YJJqyKU9m218PLDCmtWd4GZtjUeXfhMCZ2Be6pump` | $1,290 | 1 | Impostor: calls itself Microsoft (MICROSOFT) but isn't any official Microsoft token. |
| SKHY | Skhyb (SKHYB) | `2icuJ6PLSUp1N4JrcDcEQi8QWvCUwYaVd4di9kr3pump` | $422 | 1 | Impostor: calls itself Skhyb (SKHYB) but isn't any official SK Hynix - ADR token. |
| ORCL | Oracle (Orcl) | `ARMg2hjVgNHLXhCDPG5nmcGvDGJ6SL6sdgnTShBvpump` | $216 | 2 | Impostor: calls itself Oracle (Orcl) but isn't any official Oracle token. |
| AMZN | Amazon.com xStock (AMZNx) | `AJH5uKmc2JDixMmdfTtLdBJK5DtCj879mAAJoNNMWBxC` | $208 | 126 | Impostor: calls itself Amazon.com xStock (AMZNx) but isn't any official Amazon token. |
| KO | COCA-COLA (COCACOLA) | `9ooXvZu1HsndbEw9yKHZqNYFGx1FqfP9hn74rAVHpump` | $71 | ? | Impostor: calls itself COCA-COLA (COCACOLA) but isn't any official Coca-Cola token. |
| TSLA | Tesla (TSLA) | `TSLAbRfxZrjuneMzeHMVSRXEkapMuwbW3j59hEnHLQW` | $40 | 3 | Impostor: calls itself Tesla (TSLA) but isn't any official Tesla token. |
| META | Meta Platforms (META) | `Bd72E8yKH3tQ2YE2GSaswxswRqa75xtT7BQ61wzheq7F` | $40 | 1 | Impostor: calls itself Meta Platforms (META) but isn't any official Meta Platforms token. |
| ORCL | ORACLE. (ORCL.) | `7TU5pJGQ2DnxFT78w7RwNK5ANb47mqgc8UpZXtZ1pump` | $30 | ? | Impostor: calls itself ORACLE. (ORCL.) but isn't any official Oracle token. |
| AAOI | Applied Optoelectronics Inc (AAOI) | `a8TtLryufA2HHiDxMPk2HCTqrPHjy43drziJ1Q4Qtkg` | $2 | 18 | Impostor: calls itself Applied Optoelectronics Inc (AAOI) but isn't any official Applied Optoelectronics token. |
| MU | mubcat (mub) | `GP1nPs2EThm8pWeAoQSTn4V33JhBa53QhcNzaAA8CBb8` | $1 | 16 | Impostor: calls itself mubcat (mub) but isn't any official Micron Technology token. |
| META | Meta Platforms (META) | `EydgPergp9jtvCAiiKucP25VSmYZZGPHfJqD1paQqmCP` | $1 | 15 | Impostor: calls itself Meta Platforms (META) but isn't any official Meta Platforms token. |
| ORCL | Oracle (ORACLE) | `DR9Bqysx7fgkZ57hHF4evR5F57njAYHdjNVkfTReu1mx` | $1 | 17 | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| ORCL | Oracle (ORACLE) | `CBge1xvkFHCUuJDMXPuJkJeZr6yRjr9dwUaMkHn6tW92` | $1 | ? | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| MRNA | Moderna (Moderna) | `EDGn2bb17GG3V6h7fEp5J1VPzCjqjuqvkR86LMQrd4rq` | $1 | 10 | Impostor: calls itself Moderna (Moderna) but isn't any official Moderna token. |
| MRNA | MODERNA (MRNA) | `HRsfEgfAvn5QuXiXUCewT4aQ1azvUWbPWH3t632xW4h4` | $1 | 24 | Impostor: calls itself MODERNA (MRNA) but isn't any official Moderna token. |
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
| MU | Micron Technology, Inc. (MU) | `GB29F8X2xSxisXh2XPkjj7YPdeoWrAeF3hhbmUHMySvS` | $0 | ? | Impostor: calls itself Micron Technology, Inc. (MU) but isn't any official Micron Technology token. |
| MU | mubcat (mub) | `AwJm41A7UfBvF2wLTjfmhWV4hyzxpLAW1wwsJ3xTxVUV` | $0 | 8 | Impostor: calls itself mubcat (mub) but isn't any official Micron Technology token. |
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
| SNDK | SanDisk (SNDK) | `Ffv9RKCnkfVXvhMaEs5YVgY2ZRtjEBZeiKXpua6HRB9m` | $0 | ? | Impostor: calls itself SanDisk (SNDK) but isn't any official SanDisk token. |
| SNDK | Sandisk Corporation (SNDKB) | `9ZKYe1S79xAtxLxmaMPjybWdpgg3GsRjCAioF1hwALyN` | $0 | 44 | Impostor: calls itself Sandisk Corporation (SNDKB) but isn't any official SanDisk token. |
| GOOGL | GOOGLon (GOOGLon) | `56yfdQMD2QLKypdbznBQB6maRj3qSmp43uH78hz8yVog` | $0 | 20 | Impostor: calls itself GOOGLon (GOOGLon) but isn't any official Alphabet Class A token. |
| TSLA | Tesla (Ondo Tokenized) (TSLAon) | `aRBpufBF1SNxwj8SiEs2GqNcKbJ8KeisNvrXXJcondo` | $0 | 2 | Impostor: calls itself Tesla (Ondo Tokenized) (TSLAon) but isn't any official Tesla token. |
| TSLA | TSLAB COIN (TSLAB) | `F4si4xdqMNEAUqYYd6rkGEkZsXE1PLXHpLaquQ5eVPt9` | $0 | 4 | Impostor: calls itself TSLAB COIN (TSLAB) but isn't any official Tesla token. |
| TSLA | TSLAB COIN (TSLAB) | `EM7urVSF5xu2RkVCPz3L9Ba8u1sDGbEAtu9by4rWB3p7` | $0 | 4 | Impostor: calls itself TSLAB COIN (TSLAB) but isn't any official Tesla token. |
| TSLA | TSLAB COIN (TSLAB) | `BBgtM323f4fBNCAroJWTfWSS9tC2nrpWyGCa5fr7tVeJ` | $0 | 11 | Impostor: calls itself TSLAB COIN (TSLAB) but isn't any official Tesla token. |
| TSLA | Token Tesla, Inc. (TSLAB) | `BJP9Z7rAoEzriAJLinLdzSDMp8nRVHueKYjQfjoMq5uk` | $0 | 7 | Impostor: calls itself Token Tesla, Inc. (TSLAB) but isn't any official Tesla token. |
| TSLA | Token Tesla, Inc. (TSLAB) | `DVijTfERr7vC2dGGwqNAeFpwBQWhZ1njqfauYYpGTLxh` | $0 | 4 | Impostor: calls itself Token Tesla, Inc. (TSLAB) but isn't any official Tesla token. |
| CRCL | Circle Internet Group (CRCL) | `99NtoWvjTcPUPQir3YjR7SzKresCKMJ8GvxkXkWfRgan` | $0 | 2 | Impostor: calls itself Circle Internet Group (CRCL) but isn't any official Circle Internet Group token. |
| META | Meta Platforms (Meta) | `EW9M9ajRGdJL23Wf6mJ9EFS1YfDyptX8fc8ZGYR1Exu9` | $0 | 10 | Impostor: calls itself Meta Platforms (Meta) but isn't any official Meta Platforms token. |
| AMZN | Amazon.com xStock (AMZNx) | `c7XYoqmtQvDGiFEwZVHGewNeZptqHgVwgqYQjaBNH5m` | $0 | 2166 | Impostor: calls itself Amazon.com xStock (AMZNx) but isn't any official Amazon token. |
| AMZN | Amazon (AMZNB) | `9vcyx4JAuxkeNB4V7nBN8T7bFxRR5F55gQ6nFNDBNGrW` | $0 | 6 | Impostor: calls itself Amazon (AMZNB) but isn't any official Amazon token. |
| AAPL | AAPLON (AAPLON) | `2uTejxKLt6BD4SL73uAeTNSBMD38uUxFGXnyf6V9sumi` | $0 | 19 | Impostor: calls itself AAPLON (AAPLON) but isn't any official Apple token. |
| ORCL | Oracle (ORCL) | `F4nHFijid2u1CsctBviaT9YhHTDmYWbZzXZsBXPMdtCH` | $0 | 3 | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| ORCL | Oracle (ORCL) | `9BbuS6g6DVgojKCYSJwEgAt7pA2Zeg6myZpjN6ZCMXaN` | $0 | 22 | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| ORCL | Oracle (ORCL) | `E1kXpndqjFSkfMLbccSPdigkPrfCkusje6kphBaU22hZ` | $0 | 22 | Impostor: calls itself Oracle (ORCL) but isn't any official Oracle token. |
| ORCL | Oracle (ORACLE) | `Eb7m71TeqG5sSFdT6tds8zgWnSpbyLRZn5XEDQaVGCRT` | $0 | 4 | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| ORCL | Oracle (ORACLE) | `3DjVGCfiR4mrERezXYnQCUfRDtKXqjm9BEsNK5R2bq75` | $0 | ? | Impostor: calls itself Oracle (ORACLE) but isn't any official Oracle token. |
| MSFT | Microsoft Corporation (MSFTB) | `7NjPGtDQfhh8bQeAuyFm8bLu8hynboAKfCHtfqmJgWQm` | $0 | 13 | Impostor: calls itself Microsoft Corporation (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft Corporation (MSFTB) | `3sgNaDfj3DRvMnhvzAanbKAsmocZXDsNYFRbHXnE4iPy` | $0 | 17 | Impostor: calls itself Microsoft Corporation (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft Corporation (MSFTB) | `5f9gXwuSgN37UhU9zgXfHS4E5pScRuAhfP8HvAVfswvc` | $0 | 8 | Impostor: calls itself Microsoft Corporation (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft (MSFTB) | `rscTMV8UJoEYN8Mwpzmj5Uwq8Zh3vESSeXSyEHXWLDX` | $0 | 16 | Impostor: calls itself Microsoft (MSFTB) but isn't any official Microsoft token. |
| MSFT | Microsoft (MSFTB) | `8dqAmGSvHgmsurHD5bgdREgHYfbRyTcWEdWuzRz6Qjeh` | $0 | 13 | Impostor: calls itself Microsoft (MSFTB) but isn't any official Microsoft token. |
| SKHY | BOOst l2 SK HYNIX ONDO TOKENIZED (SKHYON) | `FCKRzv3mM7xgufDrGfzrHXBFoMPToHRH13zZRzh8qbQD` | $0 | 24 | Impostor: calls itself BOOst l2 SK HYNIX ONDO TOKENIZED (SKHYON) but isn't any official SK Hynix - ADR token. |
| OPENAI | OpenAI (preOPAI) | `EsC5CVSVN64Y6cpLFXH3WZnxBmvcy3mvp93NC1swaHVB` | $0 | 11 | Impostor: calls itself OpenAI (preOPAI) but isn't any official OpenAI (Pre-IPO) token. |
| AVGO | BROADCOM ROCKET (AVGOX) | `CS9i5MmVXouwgP3ZuqVCBGavMEGBczDM5aqRSEB2bonk` | $0 | 10 | Impostor: calls itself BROADCOM ROCKET (AVGOX) but isn't any official Broadcom token. |
| INTC | Ethereum (INTCon) | `FkTFUUMYZYDdfWRGqSTrHXaaNLiyAFQX9FZYwg4DJ3VB` | $0 | 23 | Impostor: calls itself Ethereum (INTCon) but isn't any official Intel token. |
| INTC | Intel (INTCon) | `E4vfirV3icLg3DhQFtP5wf3dE9JVMTsFP9Bb1oKiy8y4` | $0 | 22 | Impostor: calls itself Intel (INTCon) but isn't any official Intel token. |
| INTC | Intel (INTCon) | `FtZqxi1hkvtcb4U7FfG17FppaiRNK32XJtkcE5tdck4c` | $0 | 20 | Impostor: calls itself Intel (INTCon) but isn't any official Intel token. |
| INTC | Intel (INTCon) | `ANZJL8RvbCx3Q2C1ck9uLkDLPiM2m6iAUEPofDJnSdEo` | $0 | 22 | Impostor: calls itself Intel (INTCon) but isn't any official Intel token. |
| PLTR | Palantir Technologies (PLTR) | `DAwSA6SXeNF7XBfSeHVS2w6tny9Z3sEbVHkf12HJFxQ` | $0 | 6 | Impostor: calls itself Palantir Technologies (PLTR) but isn't any official Palantir Technologies token. |
| PLTR | Palantir xStock (PLTRx) | `8Uxg4ND89Qzn7sacPFgAczNUmywk2bFWHuojSFXKua5b` | $0 | 7 | Impostor: calls itself Palantir xStock (PLTRx) but isn't any official Palantir Technologies token. |
| NFLX | Netflix Inc (NFLX) | `NFLXiTq54K41NszeRKvbKDhfPsH3PKXwayvKwbsR2Rd` | $0 | 1 | Impostor: calls itself Netflix Inc (NFLX) but isn't any official Netflix token. |
| LITE | Lumentum (LITE) | `6g9qszfaQ9CWMsJip9MPFVGKrMpAhq5YjWPPMyDheZ3B` | $0 | 6 | Impostor: calls itself Lumentum (LITE) but isn't any official Lumentum token. |
| LITE | Lumentum (LITE) | `E8U85VmsXTPfmPUyBo55BF5uuYhfm3hkcFfREaUAuCig` | $0 | 6 | Impostor: calls itself Lumentum (LITE) but isn't any official Lumentum token. |
| BMNR | Bitmine Immersion Technologies (BMNR) | `BsRmj4xKXcssbTc2CAjrfRFqwBLrbtFKdqac81g7mGcW` | $0 | 8 | Impostor: calls itself Bitmine Immersion Technologies (BMNR) but isn't any official BitMine Immersion Technologies token. |
| MRVL | Marvell Technology Inc (MRVL) | `5kEDt7ztDdaqoXecabhqvZLxYTQiXuwzQ1pQS8ykf244` | $0 | 12 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology Inc (MRVL) | `B6zZBqeCkx8YvVfv7UM2zJsqNM1TFhpCipoL4FNEu2pX` | $0 | 8 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology Inc (MRVL) | `Dp7H4dNowYZL4UaGYjdgtvzvzyDsdvL4jG9gTAThRpb8` | $0 | 21 | Impostor: calls itself Marvell Technology Inc (MRVL) but isn't any official Marvell Technology token. |
| MRVL | Marvell Technology (MRVL) | `9sjWPjd2FNm6r8MVNE74m6iU214z3EbFtiRUmEuwbqo6` | $0 | 20 | Impostor: calls itself Marvell Technology (MRVL) but isn't any official Marvell Technology token. |
| CRWV | Coreweave (CRWV) | `xdYaQjZtL8veRwK4H2nhtgXM6Nd1Dc5M4Fpp1VXpump` | $0 | 5 | Impostor: calls itself Coreweave (CRWV) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `H3NFPreAfbk6ME4npaBCrRj74QQEodhWaUYbwerGtMFc` | $0 | 22 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `EdRf8zGek8QtKB7ZNxS5tok31ceBFBvdMGYsqzks3fK2` | $0 | 19 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `CfXDFr7kbDTPMRMKW8QAJGVcx3ydCMj1qLamXodUPoGX` | $0 | 21 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| CRWV | CoreWeave (CRWVB) | `48n1ruRDW2mEm6msG6oob42PcbALiZketWtujR8guScT` | $0 | 20 | Impostor: calls itself CoreWeave (CRWVB) but isn't any official CoreWeave token. |
| MRNA | Moderna (MODERNA) | `rmgpdeSU1ELYCFKGMAbxMLqBwxRKRvft9eErjfq1oyq` | $0 | 11 | Impostor: calls itself Moderna (MODERNA) but isn't any official Moderna token. |
| BABA | Alibaba (BABAB) | `J9NGKWKsuj3rfThNimzvaTMb6xzWmn6aQvH7yf2ij8pt` | $0 | 3 | Impostor: calls itself Alibaba (BABAB) but isn't any official Alibaba - ADR token. |
| BABA | Alibaba (BABAB) | `BagMAPkwc7osZShA6H1Js58aypYFBLc5m5LCrWs6oWXF` | $0 | 3 | Impostor: calls itself Alibaba (BABAB) but isn't any official Alibaba - ADR token. |
| SECZ | Securitize (SECZ) | `92nKK1Qxsdi8UqemFhns3tmjnUHRDSbTeGVb98hJ2B41` | $0 | 18 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `2unidPUxQApVMFqveT9dNus81dKMea66LJjFFDNPLNte` | $0 | 25 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `6Gy37g24bke63QsGhLc4UJe81njAv7m5mQxngGLvUEuH` | $0 | 79 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `A32tKrLFXXreALdyDvQ1GeQm4LbffdC7Ta2pWhwrxy76` | $0 | 18 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| SECZ | Securitize (SECZ) | `5SJgmYdPcybJ7k9Nmoxj74w51b5PWCMQqL7pWijj9H1v` | $0 | 17 | Impostor: calls itself Securitize (SECZ) but isn't any official Securitize token. |
| CBRS | Cerebras Systems (CBRS) | `EvncwioAhtQp8sPLSAQKBN6m9T2Luaj2n9MYx3pD8R5h` | $0 | 6 | Impostor: calls itself Cerebras Systems (CBRS) but isn't any official Cerebras Systems token. |
| ARM | Arm Holdings plc (ARMon) | `EM4bbKTrWQfeMajXxsijke12aBk2C1NwYXhD7G2eidcp` | $0 | 5 | Impostor: calls itself Arm Holdings plc (ARMon) but isn't any official Arm Holdings plc token. |
| KO | KOX (KOX) | `9KbQ3e6HdHabww8AurfUideWVw2VTTuoFKrJLCeKCaw9` | $0 | ? | Impostor: calls itself KOX (KOX) but isn't any official Coca-Cola token. |

## Unverified

| Stock | Token | Mint | Liquidity | Holders |
|---|---|---|---|---|
| ANT | Anthropic - Backpack Securities (ANT) | `ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe` | $3,438 | 31282 |
| NFLX | Netflix - Backpack Securities (NFLX) | `NFLX7qV57zuVxCoHy3s1jiGZyALraLNwttbxdvmYJLJ` | $105,432 | 7249 |
| ARM | Arm Holdings - Backpack Securities (ARM) | `ARMbSB1MBRQrY6PNMao1HdQ431VafC6JRJCsGZ2Yv3iJ` | $54,525 | 1576 |
| CRWV | CoreWeave - Backpack Securities (CRWV) | `CRWVJeR2yEZuDUKYfGuKCHvLz8ywn4LGvovHfy5WiFmi` | $60,228 | 1421 |
| BE | Bloom Energy - Backpack Securities (BE) | `BEBVfXZ8uCxRBuunEbW9wcq9r7W9ySNo14oJBJkDgpZx` | $66,096 | 1328 |
| TSM | Taiwan Semiconductor Manufacturing Company - Backpack Securities (TSM) | `TSM2Hiuf7Z9REcwZFQvsBEekBYCYziWBABfFnj6V6gQ` | $85,718 | 1061 |
| IREN | IREN - Backpack Securities (IREN) | `RENzhrJQgmAnfcLhU1U5XwAMc6TC15UA6jCbPBaasnj` | $55,705 | 840 |
| CBRS | Cerebras Systems - Backpack Securities (CBRS) | `CBRSFBbQPpp77NpMcwbTN6fhBHmZM94oFLJvruytw4Fi` | $60,592 | 479 |
| MSFT | Microsoft - Backpack Securities (MSFT) | `MSFThX899B1DddH5jkyMpdArWXzP85VXLYDrbGGcRJM` | $251,781 | 319 |
| HOOD | Robinhood Markets (HOOD) | `86bMHCGZZKqnRF7QEtDyBkNv8kT5gXGwedbM5LhkGZKf` | $0 | 13 |

## Ticker squatters

| Stock | Token | Mint | Liquidity |
|---|---|---|---|
| META | MetaDAO (META) | `METAwkXcqyXKy1AtsSgJ8JiUHwGCafnZL38n3vYmeta` | $1,813,115 |
| ANT | AntMiner (ANT) | `7ypCq2CJ4fnbtS3z2B1W1UT2he5E3u7Md6Gy1ri7uGrQ` | $69,691 |
| AMD | Always Moist Downstairs (AMD) | `HjiBij1BcEwjcgPEb22K8y7imdgaf1kHGMHuEgcDpump` | $56,091 |
| SNDK | Sand Kitten (SNDK) | `8t5C4AWDg4CroMChxdo7rG2e8nJM31QG2GG7Czx9X7x2` | $45,813 |
| AMD | A Meme Dog (AMD) | `DDmGnuvroxVrb7CSyjYcezFU8gnAfhKasg4ZZezmpump` | $41,248 |
| MRNA | Most Retarded Nigga Alive (MRNA) | `5bRJABA8cQuYXQHuedz3VpcRnGQBYzdx99RYqSGfLoat` | $24,004 |
| BE | Bacon Egg and Cheese (BEC) | `6xWNKJAagkJ1c6TgxYJLG5JtBXwhW6JyKxQgaRs45oWV` | $18,320 |
| AAPL | Apple (Apple) | `Aw5SxKyYhXFdZj2BHCqs11UaV5ohwpFQjauB9jFhpump` | $11,985 |
| AMC | a meme cat (AMC) | `GpTEmPGmgx9HDThCR44xMyJoXZkDYtzTkPs5zAY7YDcY` | $10,338 |
| MCD | McDonaldsCoin (MCDC) | `DHS1JnKrzmaxGScdcNigkgBRpY4pNeLeoTaoPZhipump` | $9,154 |
| MCD | McDonaldsCoin (MCDC) | `AQ9KPW9cKSni5rjtNMtD3uPMQy9mg8FbUzRZkDEYpump` | $6,237 |
| AMC | A Mario Cat (AMC) | `J7bLsZcpkfky92ir8k36Munz91nHKtcDNhDy8d3Qpump` | $6,231 |
| AMD | Advanced Micro Dog (AMD) | `4ArNPRk8ATz6vVobaLgpvWxK2dQm6BeGi8TPDhCrfSPX` | $5,396 |
| KO | Bandit (Koon) | `iGrv56fEQ5xck7BbGWpQjiN1LNEh5HQgK44rsj7jups` | $5,113 |
| GME | Gigantic Milker Enjoyers (GME) | `9gexoGn8qnxT1XpncwNXJDwQci9cPGuNXG3uNfDkpump` | $4,957 |
| KO | BITchcoin (KO) | `DagN8o5rLYsE6eJ7qXXPSDnm1PpnA5uhP18HTGrupump` | $4,683 |
| CBRS | Cerebras (CBRS) | `4yEjcMiy6GAgrpWpUvhUXfaP1vQmJXfqJjEyxBSZpump` | $3,958 |
| AMD | a micro dick (AMD) | `2Er3UtbQGWyNgeKMyUs218i11Z6v4gtfgwmqoSNPpump` | $3,799 |
| GME | GMELon (GME) | `8GgoeSWS9VG7HkkHBaANGZKYyHVPHUBsjNV7bLVcpump` | $3,706 |
| HIMS | Hims &amp; Hers Health Inc (HIMS) | `2jxQsDaphKBfDnSKuJ7V42dRHB3UDnrGyAfUGbDqpump` | $3,573 |
| MSTR | MASTARBATE (MSTRB) | `3RfVodi96yC2rszUpcvfgyXHSY4hPZGLBk6W2uM5pump` | $3,383 |
| AMC | A Massive Cake (AMC) | `5S6DGS6W6wvME7gE9NstvDj73bqURTLvHp8VQ42spump` | $3,316 |
| TSM | RTSM (RTSM) | `3N5K6QsHgqd49wRQCcTvG3k94HWEPeiansusAU1kwMzP` | $3,306 |
| SKHY | Zero (SKHYB) | `4JZ7eBsGJMVV1Ls6VKsthc8AzLiENzW3b2bzGVNkpump` | $3,185 |
| MCD | McDavid Coin (MCDC) | `AY3fzjE8emCmQ7mgDqCZM9SVaAdmTvxc9i8UnWvopump` | $3,091 |
| MCD | Ronald McDonald (RMCD) | `ucYmrWBP6JvBmyvTSGQLWjHyUi4fReF2rhLtHYBhGbC` | $2,896 |
| BE | Bacon Egg and Cheese (BEC) | `6nAJ6ZimrUFxXjBH7Tsj4zVp1oARo2uafz7dLGgMpump` | $2,875 |
| BE | Bacon Egg and Cheese (BEC) | `Gi4LwXgXB1mo3SRouMEyfD1ndbEnbj7jVWNPHGzepump` | $2,808 |
| AVGO | Ai Ventures Gamble Only (AVGO) | `ARshnJ6iugTkVatdAX4qwTCgj35veahxB4eSRzahpump` | $2,748 |
| PLTR | Palantir Coin (PLTR) | `DQra4FV7JaEfJ1anWx5Z7ydiAdeGmHqohMbBVLzhpump` | $2,684 |
| SKHY | Zero (SKHYB) | `GBdy6oL86yGhye78D3WMUZfzZ9SWi8GzocX6d4sDpump` | $2,661 |
| PLTR | Palantir Coin (PLTR) | `GCTSxyxQuJ6CPMT94WSDgXije8hu67QZur1qXC2Apump` | $2,603 |
| AVGO | Always Very Good Oral (AVGO) | `E9V9D6vh1sn6xGAWZCWpEg3KamaW9ZQ9ayG3eU7A3qip` | $2,591 |
| MCD | Meme Coin Dog (MCD) | `Dyr6N9bSWoGY5KKqwzGpKWwnA7iM9N1S9JiESqK1pump` | $2,535 |
| NBIS | NBIS (NBIS) | `tTDt55oFHawcHnYmT56wAbDgRnafGZQ9i25cnLgryaV` | $2,481 |
| BE | Bacon Egg and Cheese (BEC) | `BFey5FpPmVYZB7UcQXjPwDJYBXpSoD8nwt8xqmrmpump` | $2,423 |
| OPENAI | OPAIPon (OPAIPon) | `pbbFkfYBRDqUMNSUL97fEKmtjx35rKvnDNmXAN1pump` | $2,405 |
| TSM | Team Solo Mid (TSM) | `52b8EhUdBHFoiz2EDbTSf8sBgZZnx8s7unLGRGv1Mzaq` | $2,405 |
| GME | GMECOIN (GME) | `F3snf6mro4NdVPjJEy3AB6ZUYm9ebRGTUtKxuGBycdwS` | $2,375 |
| AMD | A Massive Dog (AMD) | `D6EfajTrW3RKztsayUQFEVucFLGrYf8cTd8f3o2Apump` | $2,241 |
| MRNA | Synthetic mRNA (mRNA) | `ABpfAYtndZKLVJLufFe9JyPcB8JjnVCx6b11miRepump` | $2,125 |
| KO | BITchcoin (KO) | `5fbuHsSQkHJzf1EnaR9uvc8EhLjS1xUH11drzeDDpump` | $2,112 |
| AMD | A Mega Dick (AMD) | `PjFXJg22oDaUri3t3zodk9gLhaqiHNdAwPCbx7rpump` | $1,787 |
| AMC | A McDonalds Coin (AMC) | `7xJ7xeumLDsor6eNfjZrU4g56sMbZyaEP9QSx2rCSTJT` | $1,639 |
| CRCL | Just A Circle (CRCL) | `AXbPeDzCmiQR4HExK6ZU4hVG6PHRbrdcL2yXa9tQpump` | $1,548 |
| AMD | Amadeus-X (AMDX) | `H1U3HdPQZhgRt4UxLW1wQLDESxPzsi7gbMAcrXWvpump` | $1,520 |
| BE | Bacon Egg and Cheese (BEC) | `6W65Hc1xr7V58F996SUYjrp5RsAEz4xgG9DUxBxKpump` | $1,484 |
| MSTR | MASTURBEAST (MSTRB) | `Ea9CKknBq75c1FeTkyBAtd5FmtUXB5chyTTSqoTopump` | $1,380 |
| BE | Bacon Egg and Cheese (BEC) | `A7qMqsJLPRwZGwb31ptypojUd31JopA7L1A5jqEzpump` | $1,346 |
| HOOD | HOOD6900 (HOOD) | `FTAat9Wt3wHkLkjHXXifJG6TmbUH5yVVWEfAGBhMpump` | $1,315 |
| MU | mu chan (mu) | `3upvYJrwjZfCr7rGsUJujH1SM2kwwnbtUB5VMVGApump` | $1,307 |
| TSLA | TSLA (TSLA) | `8ks37nVC6vuW9A4dAnaV2AbjjcCG6dTDJMRKxaqCpump` | $1,296 |
| BABA | BABACOIN (BABA) | `AvukAvSuxyx9t5W64uBwdZrVwnij8A8JAawbAPuopump` | $1,295 |
| BABA | BABACOIN (BABA) | `GpgXpNeHgg1dVL8T7LgEBJaeWut7m8zp5nAWJWqtpump` | $1,292 |
| AMC | A Merry Christmas (AMC) | `wehR2wwRDZLD1mMtQ4KCP4xzHeiGi4jvWu3eJS2pump` | $1,159 |
| AMC | A Merry Christmas (AMC) | `EXxLSrcNov22pfaNDSSwVsdnwPLXjJtj91NJjJizoVr` | $1,149 |
| AMC | A Merry Christmas (AMC) | `FVxXCmGXnS9jhcaXyTLD9mkUkTuHovmZxrQqyM758ABM` | $1,148 |
| AMC | A Merry Christmas (AMC) | `g1WpBUrEejVMPnjgT1U7P19m7jhEXLobw17dkGspump` | $1,144 |
| AMC | A Merry Christmas (AMC) | `Hhyyw6WLsDPzxfSVohAW7TL88p7DJCv75eU2Bb8hBVxg` | $1,104 |
| NBIS | Nebius Group NV (NBIS) | `Di9Kjaxidt6Zym38rMWxcKahCg3P7bQhnrRs2PZkpump` | $1,043 |
| LITE | Litebulb (LITE) | `Fyakemg6GNtajgVRyrK7XRSw2AK6i2XfszdBWAeupump` | $405 |
| BABA | BABACOIN (BABA) | `DAsU5ahAKSkTTsZyCECpJBs8kpAJbU2V3tnpZQmDpump` | $392 |
| KO | BITchcoin (KO) | `CMVwjbDevkqAd1vfTVex8fVD8xnKcmQh8oqzsjebpump` | $202 |
| BABA | BABACOIN (BABA) | `Ax9mR2kDaFdMwi8o3eBYhronYv3JwwR6cF5DSwiqpump` | $201 |
| KO | BITchcoin (KO) | `BXufzSbDuuzqkvM4MSbx1AcUUy6Gxwi266jHA15Npump` | $103 |
| TSM | tsmreport (TSM) | `EZYVKRRGDVvp11pvMBrmLoWbRDeUHrPCP8scCYoGbcS5` | $13 |
| KO | Kyuzo's Friends KO (KO) | `DL8Hc4qqNvHDLRBx8r37LJVMhb7CqvQFqDLG3bAqbJQo` | $13 |
| KO | Kyuzo's Friends (KO) | `CthDTF4BTC3in8ybwXjYgPq7BovSe7DGgn2Wt9jAgWF` | $12 |
| KO | Kyuzo's Friends (KO) | `HjQkxPeVyRNTgAF5Mjnt8cJgwomh63TQBvgrTJ46nEyf` | $12 |
| MU | lil mu (mu) | `Am7ikH6N3cGMdJkj3XtvPA1bQQUUSfkwYxt1JAFY5YV8` | $9 |
| BE | RGBPEPE (RBE) | `bPMUDBiHNEsrhSW3tm3JDyV44RGAkLzXHRXpqJcZPBm` | $9 |
| MU | mu (mu) | `GfB5YZ7FhxTGHjUcfdxfxZvwYNT7ztVUfDv8qumQpump` | $7 |
| LLY | LeapLily (LLY) | `BhpnZXsSznnAtt65ggtoMynMYZhPcKPhA7u9Cw5fd3fV` | $4 |
| KO | FwogPaulVsPepeTyson (KO) | `8c7qSi7ErAR2h2UioRn9gkzPnydtRMWn5dLXCBtCpump` | $4 |
| KO | Ansem's K.O (ko) | `4Tc81PkCw6CQKrBvb3LXfPyaM82VKKHzGF1k2M138NwD` | $3 |
| OPENAI | preOPAI (preOPAI) | `CmRjZ2MGr168BBv9HmA1NiL1NLdD2GCzrGkm8FWA3XJb` | $1 |
| IREN | Irenmen (IREN) | `DpY4NMNjZAg1vfm5YGqJouuAZis8P3K7Eq85rjT34PYq` | $1 |
| KO | RKO Outta Nowhere (RKO) | `FyGyiRxL1dyRfq5yP124yKv3tXL7FZM1DN5aw2HMBuKo` | $1 |
| MU | Mu-Chan (MU) | `4t6bGpUbq9ETcPFCKYfnkwunTBWx1zGybSnWnt4apump` | $0 |
| MU | Rainbow Maraca Unicorn (RMU) | `v7hCoB1e2tsnkhdCLgppmFQVB4KTeTJwDeBVuYdpump` | $0 |
| MSTR | MSTR (MSTR) | `MSTRBbyrMnDy5qWkcLesFcJZhXkrZis9fuemeMFwxfm` | $0 |
| CRCL | rCRCL (RCRCL) | `8UGPNdVuERLjU67No398y8Cv6MovkeriLE7n2vxBHCrU` | $0 |
| META | MetaCat (META) | `2pQjbsKmCffUwPaQ34ors7evVM3eWJL6K9CpeS3mo3rw` | $0 |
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
| HOOD | Robinhood Gang (RHOOD) | `8QuaoDhwMgtTcLTHjvbKP9238V1pQ6cRDBH3US7gQ4vy` | $0 |
| ORCL | ORACLE AI FINANCE (ORCL) | `5piVd3AEepwbZfehLd63veyHcPUtASju7MpviDDpump` | $0 |
| ORCL | ORACLE AI FINANCE (ORCL) | `UTxuFxknLvCNWovuVdLM1rF7E2Sg9K6f5akoVC7pump` | $0 |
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
| HIMS | HIMS (HIMS) | `HahPBvN4DH7DSKSCCbWAink97jpXB7UvBeprqUk4fGz3` | $0 |
| HIMS | HIMS (HIMS) | `GEEasBHWXbW94trg4h7m8sZ7hw2qyHrH1N24bCZHzPcv` | $0 |
| HIMS | Hims &amp; Hers Health Inc (HIMS) | `Cvb7cNucSDLQYomBakYYEUdY6iyYxCgQcLYfghioUPJU` | $0 |
| INTC | INTC (INTC) | `82JCsp8MXD4oAAsVSkoRsi8nZUZ9neK2XN4Rr1nQLPwC` | $0 |
| INTC | INTC (INTC) | `GhEVjUQzf5qrxMbpWGbCxemxLssh63Q1AhWYHEb6qC28` | $0 |
| INTC | INTC (INTC) | `AKF6oWWTyPm7Lg5qBeX7gQEmdhLji1RB7NCpGNFRkbex` | $0 |
| INTC | INTC (INTC) | `HhfyyqJpkhV3UYJxqi4qULMQKgCXVBs8aiLE1P3d9oM6` | $0 |
| INTC | INTC (INTC) | `8V4akxHDYMTMJ34hM5ZVvGBDd3eBt1JK47tp2WFbBCd7` | $0 |
| PLTR | Polatrix (PLTRX) | `9ZRPBqUehNm4FzGxjbdBejHxHQnEo6Z3ffKfSMGpAggq` | $0 |
| NBIS | NBIS Stock (NBIS) | `2P5zohxDyYRnmTs485wGxyzBKM4aHQyGTt9KXGThYruQ` | $0 |
| NBIS | NBIS Stock (NBIS) | `Ga69GP8xcsNM2Z8qRMQvrQ6BxkiSwmSV1j5LTzLUL3UN` | $0 |
| NBIS | Nebius Group NV (NBIS) | `Pf3DtCEvWGXfqpEmC3UGTUEHiy4tPxWU8E3KkQDEyHq` | $0 |
| NBIS | Nebius (NBIS) | `6x18KkpEHCRUSGj2mpGLkm3Vg24w7U8EUruFrTx6dKZf` | $0 |
| NBIS | ANUBIS (ANBIS) | `CgLpbmGH33Jfq9iG6G4MbVNxtBfa1HiMtiGrMtgDHhJy` | $0 |
| BE | Retired Billionaire Energy (RBE) | `ZEUXcoQfoaBsBRDzopW5P3mAUGiYCLb1uYL6EtVUNQP` | $0 |
| BE | Raydium Burn &amp; Earn (RBE) | `GzBqB6fvokg6eWWgjmZRyiKg22oD6WHF3s1iLTzWDwaE` | $0 |
| MRNA | MRNA (MRNA) | `aNnUXiWy2vtAR1eT2DQpQATrRsKt3rGtKaGyvNPDKQr` | $0 |
| SECZ | securiteez an exchangee commizon (secz) | `CZqNK2ownyjoc4MGvCNbAC9DaYrHVQcVZm7anMGfxGs2` | $0 |
| AAOI | AppliedOpto (AAOI) | `9AXgz7k217a6TCtBaMNn4wTitUiA73NRq6VGGgawoRyN` | $0 |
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
| TSM | TSMC Ltd. (TSM) | `BTm5xRE3pAdzKJZWCEkTJ9E4AiBKzz2tsxWBUz2vSGX1` | $0 |
| TSM | TSMC Ltd. (TSM) | `BqqPPe4epwb2ewwS9Cmo68M7KvxQtq9oKbUTjc7Ewinu` | $0 |
| TSM | Taylor Ball (Tsmb) | `356ciyexkv5NLvTUjSWaJbzf9fK3MX3EN5Q1BPfTpump` | $0 |
| LLY | EliLillyandCo (LLY) | `5JMDtEzbKeHuzmJmSD7hoB4ruSHBEyK9X2cyJUAZgBP5` | $0 |
| ARM | Armcat (ARMC) | `6Vayc8NEmHr8qZjtYg21PFUwn3LGvMpCTPhWSno4pump` | $0 |
| GEV | GEVernova (GEV) | `EMv4dyUEeLuyq698dDMKmMWXb4BnDXwM8Vi5kRAZEJgB` | $0 |
| GEV | GEVernova (GEV) | `7pfg8brVPApVhRUa58YWUXUPaVC6WCquPhREv8kGJhuv` | $0 |
| KO | ko (ko) | `G8m9VZHQZuy1NeYT2ZdPT9UbtbXZNXA8pXCJacosWaAP` | $0 |
| KO | KO (KO) | `2hMJ5in3fue8iKFjfZeAtPxHkMikzMNmLsZH7rY5oyfx` | $0 |
