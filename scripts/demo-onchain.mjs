// WarungOrbit on-chain proof (Stellar TESTNET only — no real funds).
// Creates two throwaway testnet accounts via Friendbot, settles one
// split-bill share with a memo, and writes proof.json (public data only).
import * as StellarSdk from "@stellar/stellar-sdk";
import { writeFileSync } from "node:fs";
import { makeIntents } from "../src/logic.js";

if (process.env.HTTPS_PROXY) {
  const { ProxyAgent, setGlobalDispatcher } = await import("undici");
  setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
}
const server = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");
const shop = StellarSdk.Keypair.random();   // warung counter account
const payer = StellarSdk.Keypair.random();  // customer

for (const kp of [shop, payer]) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${kp.publicKey()}`);
  if (!res.ok) throw new Error(`Friendbot failed: ${res.status}`);
}
console.log("Funded testnet accounts:", shop.publicKey(), payer.publicKey());

const [intent] = makeIntents("DEMO1", 6, ["Sari", "Budi"], shop.publicKey());
const account = await server.loadAccount(payer.publicKey());
const tx = new StellarSdk.TransactionBuilder(account, {
  fee: StellarSdk.BASE_FEE,
  networkPassphrase: StellarSdk.Networks.TESTNET,
})
  .addOperation(StellarSdk.Operation.payment({
    destination: intent.destination,
    asset: StellarSdk.Asset.native(),
    amount: intent.amountXlm.toFixed(7),
  }))
  .addMemo(StellarSdk.Memo.text(intent.memo))
  .setTimeout(60)
  .build();
tx.sign(payer);
const result = await server.submitTransaction(tx);
console.log("Settled share:", intent, "tx:", result.hash);

writeFileSync(new URL("../proof.json", import.meta.url), JSON.stringify({
  network: "stellar-testnet",
  shopAccount: shop.publicKey(),
  payerAccount: payer.publicKey(),
  intent,
  txHash: result.hash,
  explorer: `https://stellar.expert/explorer/testnet/tx/${result.hash}`,
  note: "Throwaway testnet accounts; secret keys intentionally not saved.",
}, null, 2));
console.log("proof.json written");
