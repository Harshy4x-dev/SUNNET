import { adminDb, FieldValue, requireAdmin, requireUser, sendError } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  try {
    const user = await requireUser(req);
    requireAdmin(user.uid);
    const db = adminDb();
    if (req.method === "GET") {
      const rows = await db.collection("withdrawalRequests").where("status", "==", "pending").orderBy("createdAt", "asc").limit(100).get();
      return res.status(200).json({ withdrawals: rows.docs.map(d => ({ id: d.id, ...d.data() })) });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
    const requestId = String(req.body?.requestId || "");
    const action = String(req.body?.action || "");
    const payoutReference = String(req.body?.payoutReference || "").trim();
    if (!requestId || !["paid", "reject"].includes(action)) return res.status(400).json({ error: "Invalid withdrawal action." });
    if (action === "paid" && !payoutReference) return res.status(400).json({ error: "Enter the bank transfer reference before marking paid." });
    const requestRef = db.collection("withdrawalRequests").doc(requestId);
    const requestSnap = await requestRef.get();
    if (!requestSnap.exists) return res.status(404).json({ error: "Withdrawal request not found." });
    const request = requestSnap.data()!;
    if (request.status !== "pending") return res.status(409).json({ error: "This request has already been processed." });
    const walletRef = db.collection("wallets").doc(request.userId);
    const transactionRef = db.collection("walletTransactions").doc(requestId);
    await db.runTransaction(async tx => {
      const fresh = await tx.get(requestRef);
      const walletSnap = await tx.get(walletRef);
      if (!fresh.exists || fresh.data()?.status !== "pending") throw Object.assign(new Error("This request has already been processed."), { status: 409 });
      const wallet = walletSnap.data() || {};
      const reserved = Number(wallet.reservedBalance || 0);
      const amount = Number(fresh.data()?.amount || 0);
      if (reserved < amount) throw new Error("Reserved wallet balance does not match this withdrawal.");
      tx.update(walletRef, {
        reservedBalance: reserved - amount,
        ...(action === "reject" ? { availableBalance: Number(wallet.availableBalance || 0) + amount } : {}),
        updatedAt: FieldValue.serverTimestamp()
      });
      tx.update(requestRef, {
        status: action === "paid" ? "paid" : "rejected",
        payoutReference: action === "paid" ? payoutReference : null,
        processedBy: user.uid, processedAt: FieldValue.serverTimestamp()
      });
      tx.update(transactionRef, {
        status: action === "paid" ? "completed" : "rejected",
        payoutReference: action === "paid" ? payoutReference : null,
        description: action === "paid" ? "Withdrawal paid by bank transfer" : "Withdrawal rejected; funds returned",
        updatedAt: FieldValue.serverTimestamp()
      });
    });
    return res.status(200).json({ message: action === "paid" ? "Withdrawal marked paid." : "Withdrawal rejected and funds returned." });
  } catch (error) { return sendError(res, error); }
}
