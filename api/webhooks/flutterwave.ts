import { adminDb, FieldValue } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).end();
  const signature = req.headers["verif-hash"];
  if (!process.env.FLUTTERWAVE_WEBHOOK_SECRET || signature !== process.env.FLUTTERWAVE_WEBHOOK_SECRET) {
    return res.status(401).json({ error: "Invalid webhook signature." });
  }
  try {
    const event = req.body?.data || {};
    if (event.status !== "successful" || !event.id || !event.tx_ref) return res.status(200).json({ received: true });
    const verifyResponse = await fetch("https://api.flutterwave.com/v3/transactions/" + encodeURIComponent(String(event.id)) + "/verify", {
      headers: { Authorization: "Bearer " + process.env.FLUTTERWAVE_SECRET_KEY }
    });
    const verified = await verifyResponse.json();
    const data = verified.data;
    if (!verifyResponse.ok || verified.status !== "success" || data?.status !== "successful" ||
        data?.currency !== "NGN" || data?.tx_ref !== event.tx_ref) {
      return res.status(400).json({ error: "Payment verification failed." });
    }
    const txRef = String(data.tx_ref);
    const depositRef = adminDb().collection("walletDeposits").doc(txRef);
    const db = adminDb();
    await db.runTransaction(async tx => {
      const depositSnap = await tx.get(depositRef);
      if (!depositSnap.exists) throw new Error("Unknown wallet deposit.");
      const deposit = depositSnap.data()!;
      if (deposit.status === "successful") return;
      if (deposit.status !== "pending" || Number(data.amount) < Number(deposit.amount)) throw new Error("Deposit amount or status mismatch.");
      const walletRef = db.collection("wallets").doc(deposit.userId);
      const walletSnap = await tx.get(walletRef);
      const wallet = walletSnap.data() || { availableBalance: 0, reservedBalance: 0 };
      tx.set(walletRef, {
        userId: deposit.userId, currency: "NGN",
        availableBalance: Number(wallet.availableBalance || 0) + Number(deposit.amount),
        reservedBalance: Number(wallet.reservedBalance || 0),
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });
      tx.update(depositRef, { status: "successful", flutterwaveTransactionId: String(data.id), verifiedAt: FieldValue.serverTimestamp() });
      tx.create(db.collection("walletTransactions").doc(txRef), {
        userId: deposit.userId, type: "deposit", amount: Number(deposit.amount),
        status: "completed", reference: txRef, description: "Flutterwave wallet funding",
        createdAt: FieldValue.serverTimestamp()
      });
    });
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Flutterwave wallet webhook error", error);
    return res.status(500).json({ error: "Webhook processing failed." });
  }
}
