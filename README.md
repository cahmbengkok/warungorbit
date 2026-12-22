# WarungOrbit 🛰️

**Split-bill & kasbon settlement for small counters, settled on Stellar.**

Built for **Stellar Hacks: Full Orbit** (the 2026 Year in Review hackathon).

## The problem

In Indonesia, warung stalls and BRILink agent counters run on *kasbon* — informal
tabs settled later, tracked in a paper notebook. When a group splits a bill,
the counter owner has no trustworthy record of who already paid their share.

## What WarungOrbit does

1. The counter enters the total bill and the participants.
2. WarungOrbit splits the bill exactly (stroop-precise, remainder distributed)
   and creates a **payment intent** per person: amount + destination + a unique
   Stellar text memo (`WO-<bill>-<name>`).
3. Each person pays their share in XLM with that memo.
4. The counter clicks **Verify** — WarungOrbit reads payments from **Horizon**
   and marks each share paid only when destination, amount, asset and memo all
   match on-chain. No screenshots, no "trust me, I paid".

## On-chain proof (testnet)

A real settlement was executed on Stellar testnet:

- Shop account: `GBFZQBB3LYSOTZXHVJJ5W4NJGCXNQFPLJRIHZCK7QVS47MVSJCO7MFHP`
- Payer account: `GB2N22EUGZUILTNIF6FP3JUPHRRYFVTBRSWPY26LPM5FQ7EJKYEC6SS3`
- Share settled: **3 XLM**, memo `WO-DEMO1-SARI`
- Transaction: [`10b8f8678e67aa6d9ad053fa2f6468a604bc900cf66da32d574138330380bcd4`](https://stellar.expert/explorer/testnet/tx/10b8f8678e67aa6d9ad053fa2f6468a604bc900cf66da32d574138330380bcd4)

See [`proof.json`](proof.json). Throwaway testnet accounts; secret keys are
intentionally never saved.

## Run it

```bash
npm install
npm test          # 5 unit tests for the split/verify logic
npm run demo      # fresh testnet accounts + a real memo payment + proof.json
npx serve .       # then open index.html for the counter UI
```

## How it works

- `src/logic.js` — pure, tested core: `splitBill`, `memoCode`, `makeIntents`,
  `verifyIntents`, `summarize`.
- `index.html` — counter UI; verifies against Horizon testnet in the browser.
- `scripts/demo-onchain.mjs` — Friendbot-funded testnet demo using
  `@stellar/stellar-sdk`, writes `proof.json`.

## Why Stellar

Payments settle in ~5 seconds for a fraction of a cent, text memos give every
share a human-readable reference, and Horizon makes verification a single API
call — exactly what a small counter needs to replace the paper kasbon book.

## Roadmap

- Mainnet mode with USDC/EURC stablecoins for rupiah-pegged tabs
- QR codes per intent for phone wallets (Freighter/Varial, MetaMask)
- Kasbon due-date reminders anchored to memo codes
