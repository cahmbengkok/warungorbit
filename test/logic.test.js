import { test } from "node:test";
import assert from "node:assert/strict";
import { splitBill, memoCode, makeIntents, verifyIntents, summarize } from "../src/logic.js";

test("splitBill divides evenly and keeps total exact", () => {
  const shares = splitBill(10, ["A", "B", "C"]);
  assert.equal(shares.length, 3);
  assert.ok(Math.abs(shares.reduce((s, x) => s + x.amountXlm, 0) - 10) < 1e-9);
});

test("splitBill rejects empty participants", () => {
  assert.throws(() => splitBill(10, []));
});

test("memoCode fits Stellar 28-byte text memo", () => {
  assert.ok(memoCode("bill-very-long-id-123456", "LongParticipantName").length <= 28);
});

test("verifyIntents marks matching on-chain payment paid", () => {
  const intents = makeIntents("B1", 6, ["Sari", "Budi"], "GDEST");
  const payments = [{
    to: "GDEST", memo: intents[0].memo, amount: "3.0000000",
    asset_type: "native", transaction_hash: "abc123",
  }];
  const out = verifyIntents(intents, payments);
  assert.equal(out[0].status, "paid");
  assert.equal(out[0].txHash, "abc123");
  assert.equal(out[1].status, "pending");
  const s = summarize(out);
  assert.equal(s.paidCount, 1);
  assert.equal(s.settled, false);
});

test("summarize settled when all paid", () => {
  const intents = makeIntents("B2", 4, ["A", "B"], "GDEST").map((i) => ({ ...i, status: "paid" }));
  assert.equal(summarize(intents).settled, true);
});
