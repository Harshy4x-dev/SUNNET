import { randomUUID } from "node:crypto";
import { adminDb, FieldValue, requireUser, sendError } from "../_lib/firebaseAdmin";

const PACKAGES: Record<number, number> = {
  1: 500,
  3: 1200,
  7: 2500,
  14: 4000,
  30: 6500
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  try {
    const user = await requireUser(req);
    const businessName = String(req.body?.businessName || "").trim();
    const headline = String(req.body?.headline || "").trim();
    const description = String(req.body?.description || "").trim();
    const destinationUrl = String(req.body?.destinationUrl || "").trim();
    const days = Number(req.body?.days);
    const amount = PACKAGES[days];

    if (!businessName || businessName.length > 90) return res.status(400).json({ error: "Enter a business name (maximum 90 characters)." });
    if (!headline || headline.length > 100) return res.status(400).json({ error: "Enter an ad headline (maximum 100 characters)." });
    if (!description || description.length > 600) return res.status(400).json({ error: "Enter an ad description (maximum 600 characters)." });
    if (!amount) return res.status(400).json({ error: "Choose a valid advertising package." });
    if (destinationUrl) {
      try {
        const parsed = new URL(destinationUrl);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
      } catch {
        return res.status(400).json({ error: "Enter a valid website link beginning with https:// or http://." });
      }
    }

    const db = adminDb();
    const adId = "AD-" + randomUUID();
    const walletRef = db.collection("wallets").doc(user.uid);
    const adRef = db.collection("advertisingCampaigns").doc(adId);
    const ledgerRef = db.collection("walletTransactions").doc("ad_" + adId.replace(/[^a-zA-Z0-9_-]/g, "_"));

    await db.runTransaction(async tx => {
      const walletSnap = await tx.get(walletRef);
      const wallet = walletSnap.data();
      const balance = Number(wallet?.availableBalance || 0);
      if (!walletSnap.exists || balance < amount) {
        throw Object.assign(new Error("Your wallet balance is too low. Add money to your SUNNET wallet first."), { status: 400 });
      }

      tx.update(walletRef, {
        availableBalance: balance - amount,
        updatedAt: FieldValue.serverTimestamp()
      });
      tx.create(adRef, {
        adId,
        userId: user.uid,
        businessName,
        headline,
        description,
        destinationUrl: destinationUrl || null,
        durationDays: days,
        amount,
        currency: "NGN",
        status: "pending_review",
        createdAt: FieldValue.serverTimestamp()
      });
      tx.create(ledgerRef, {
        userId: user.uid,
        type: "ad_charge",
        amount,
        status: "completed",
        reference: adId,
        description: `SUNNET advertising package — ${days} day(s)`,
        metadata: { adId, durationDays: days },
        createdAt: FieldValue.serverTimestamp()
      });
    });

    return res.status(201).json({ adId, amount, status: "pending_review", message: "Your ad has been submitted and payment deducted from your SUNNET wallet. It is awaiting review." });
  } catch (error) {
    return sendError(res, error);
  }
}
