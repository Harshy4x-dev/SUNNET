import { randomUUID } from "node:crypto";
import { adminDb, FieldValue, requireUser, sendError } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  try {
    const user = await requireUser(req);
    const amount = Number(req.body?.amount);
    const bankName = String(req.body?.bankName || "").trim();
    const accountName = String(req.body?.accountName || "").trim();
    const accountNumber = String(req.body?.accountNumber || "").replace(/\s/g, "");
    if (!Number.isSafeInteger(amount) || amount < 1000) return res.status(400).json({ error: "Minimum withdrawal is ₦1,000." });
    if (!bankName || !accountName || !/^\d{10}$/.test(accountNumber)) {
      return res.status(400).json({ error: "Enter a bank, account name and valid 10-digit account number." });
    }
    const db = adminDb();
    const walletRef = db.collection("wallets").doc(user.uid);
    const requestId = "WDR-" + randomUUID();
    const requestRef = db.collection("withdrawalRequests").doc(requestId);
    const transactionRef = db.collection("walletTransactions").doc(requestId);
    await db.runTransaction(async tx => {
      const walletSnap = await tx.get(walletRef);
      const wallet = walletSnap.data();
      const available = Number(wallet?.availableBalance || 0);
      if (!walletSnap.exists || available < amount) {
        throw Object.assign(new Error("Insufficient available wallet balance."), { status: 400 });
      }
      tx.update(walletRef, {
        availableBalance: available - amount,
        reservedBalance: Number(wallet?.reservedBalance || 0) + amount,
        updatedAt: FieldValue.serverTimestamp()
      });
      tx.create(requestRef, {
        requestId, userId: user.uid, amount, currency: "NGN",
        bankName, accountName, accountNumber, status: "pending",
        createdAt: FieldValue.serverTimestamp()
      });
      tx.create(transactionRef, {
        userId: user.uid, type: "withdrawal", amount,
        status: "pending", reference: requestId,
        description: "Withdrawal request reserved",
        createdAt: FieldValue.serverTimestamp()
      });
    });
    return res.status(201).json({ requestId, message: "Withdrawal request submitted for admin review." });
  } catch (error) { return sendError(res, error); }
}
