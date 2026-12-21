import { adminDb, FieldValue, requireUser, sendError } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  try {
    const user = await requireUser(req);
    const txRef = String(req.body?.txRef || "");
    const transactionId = String(req.body?.transactionId || "");
    if (!txRef || !transactionId) return res.status(400).json({ error: "Missing payment reference." });
    const db = adminDb();
    const depositRef = db.collection("walletDeposits").doc(txRef);
    const depositSnap = await depositRef.get();
    if (!depositSnap.exists || depositSnap.data()?.userId !== user.uid) {
      return res.status(404).json({ error: "Wallet deposit not found." });
    }
    if (depositSnap.data()?.status === "successful") return res.status(200).json({ verified: true });
    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("Flutterwave is not configured yet.");
    const response = await fetch("https://api.flutterwave.com/v3/transactions/" + encodeURIComponent(transactionId) + "/verify", {
      headers: { Authorization: "Bearer " + secret }
    });
    const result = await response.json();
    const data = result.data;
    if (!response.ok || result.status !== "success" || data?.status !== "successful" ||
        data?.currency !== "NGN" || data?.tx_ref !== txRef ||
        Number(data?.amount) < Number(depositSnap.data()?.amount)) {
      return res.status(400).json({ error: "Flutterwave could not verify this payment." });
    }
    await db.runTransaction(async tx => {
      const fresh = await tx.get(depositRef);
      if (!fresh.exists || fresh.data()?.status === "successful") return;
      const walletRef = db.collection("wallets").doc(user.uid);
      const walletSnap = await tx.get(walletRef);
      const wallet = walletSnap.data() || { availableBalance: 0, reservedBalance: 0 };
      tx.set(walletRef, {
        userId: user.uid, currency: "NGN",
        availableBalance: Number(wallet.availableBalance || 0) + Number(fresh.data()?.amount || 0),
        reservedBalance: Number(wallet.reservedBalance || 0),
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });
      tx.update(depositRef, {
        status: "successful", flutterwaveTransactionId: transactionId,
        verifiedAt: FieldValue.serverTimestamp()
      });
      tx.create(db.collection("walletTransactions").doc(txRef), {
        userId: user.uid, type: "deposit", amount: Number(fresh.data()?.amount || 0),
        status: "completed", reference: txRef,
        description: "Flutterwave wallet funding", createdAt: FieldValue.serverTimestamp()
      });
    });
    return res.status(200).json({ verified: true });
  } catch (error) { return sendError(res, error); }
}
