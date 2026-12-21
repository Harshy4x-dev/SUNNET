import { adminDb, FieldValue, requireUser, sendError } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed." });
  try {
    const user = await requireUser(req);
    const db = adminDb();
    const walletRef = db.collection("wallets").doc(user.uid);
    await db.runTransaction(async tx => {
      const snap = await tx.get(walletRef);
      if (!snap.exists) tx.create(walletRef, {
        userId: user.uid, currency: "NGN", availableBalance: 0,
        reservedBalance: 0, createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      });
    });
    const wallet = await walletRef.get();
    const transactions = await db.collection("walletTransactions")
      .where("userId", "==", user.uid).limit(30).get();
    return res.status(200).json({
      wallet: wallet.data(),
      transactions: transactions.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
    });
  } catch (error) { return sendError(res, error); }
}
