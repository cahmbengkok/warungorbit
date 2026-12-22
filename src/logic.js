// WarungOrbit core logic — pure functions, no network, fully testable.

export function splitBill(totalXlm, participants) {
  if (!Array.isArray(participants) || participants.length === 0)
    throw new Error("participants required");
  const totalStroops = Math.round(Number(totalXlm) * 1e7);
  if (!Number.isFinite(totalStroops) || totalStroops <= 0)
    throw new Error("total must be positive");
  const base = Math.floor(totalStroops / participants.length);
  let remainder = totalStroops - base * participants.length;
  return participants.map((name) => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder--;
    return { name: String(name), amountXlm: (base + extra) / 1e7 };
  });
}

export function memoCode(billId, name) {
  const clean = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  return `WO-${clean(billId)}-${clean(name)}`.slice(0, 28); // Stellar text memo limit
}

export function makeIntents(billId, totalXlm, participants, destination) {
  return splitBill(totalXlm, participants).map((share) => ({
    billId,
    payer: share.name,
    amountXlm: share.amountXlm,
    destination,
    memo: memoCode(billId, share.name),
    status: "pending",
  }));
}

// payments: Horizon payment records (with memo merged in by caller)
export function verifyIntents(intents, payments) {
  return intents.map((intent) => {
    const hit = payments.find(
      (p) =>
        p.to === intent.destination &&
        p.memo === intent.memo &&
        Math.abs(Number(p.amount) - intent.amountXlm) < 1e-7 &&
        (p.asset_type === "native" || p.asset_code === "XLM")
    );
    return hit
      ? { ...intent, status: "paid", txHash: hit.transaction_hash }
      : intent;
  });
}

export function summarize(intents) {
  const paid = intents.filter((i) => i.status === "paid");
  return {
    total: intents.length,
    paidCount: paid.length,
    collectedXlm: paid.reduce((s, i) => s + i.amountXlm, 0),
    outstandingXlm: intents
      .filter((i) => i.status !== "paid")
      .reduce((s, i) => s + i.amountXlm, 0),
    settled: paid.length === intents.length && intents.length > 0,
  };
}
