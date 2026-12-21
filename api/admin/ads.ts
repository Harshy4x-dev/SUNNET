import type { DocumentReference, DocumentSnapshot } from "firebase-admin/firestore";
import { adminDb, FieldValue, requireAdmin, requireUser, sendError } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  try {
    const user = await requireUser(req);
    requireAdmin(user.uid);
    const db = adminDb();

    if (req.method === "GET") {
      const snapshot = await db.collection("advertisingCampaigns")
        .where("status", "==", "pending_review")
        .limit(50)
        .get();
      const campaigns = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return res.status(200).json({ campaigns });
    }

    if (req.method === "POST") {
      const adId = String(req.body?.adId || "").trim();
      const action = String(req.body?.action || "");
      const rejectionReason = String(req.body?.rejectionReason || "").trim().slice(0, 300);
      if (!adId || !["approve", "reject"].includes(action)) {
        return res.status(400).json({ error: "Choose an advert and a valid review action." });
      }

      const adRef = db.collection("advertisingCampaigns").doc(adId);
      await db.runTransaction(async tx => {
        const snap = await tx.get(adRef);
        if (!snap.exists) throw Object.assign(new Error("Advert not found."), { status: 404 });
        const campaign = snap.data()!;
        if (campaign.status !== "pending_review") {
          throw Object.assign(new Error("This advert has already been reviewed."), { status: 409 });
        }

        let walletRef: DocumentReference | null = null;
        let refundRef: FirebaseFirestore.DocumentReference | null = null;
        let walletSnap: DocumentSnapshot | null = null;
        let refundSnap: FirebaseFirestore.DocumentSnapshot | null = null;
        if (action === "reject") {
          walletRef = db.collection("wallets").doc(String(campaign.userId));
          refundRef = db.collection("walletTransactions").doc("ad_refund_" + adId.replace(/[^a-zA-Z0-9_-]/g, "_"));
          [walletSnap, refundSnap] = await Promise.all([tx.get(walletRef), tx.get(refundRef)]);
        }

        tx.update(adRef, {
          status: action === "approve" ? "approved" : "rejected",
          reviewedBy: user.uid,
          reviewedAt: FieldValue.serverTimestamp(),
          ...(action === "reject" ? { rejectionReason: rejectionReason || "Does not meet SUNNET advertising requirements." } : {})
        });

        if (action === "reject" && walletRef && refundRef && walletSnap && !refundSnap?.exists) {
          const wallet = walletSnap.data() || {};
          const amount = Number(campaign.amount || 0);
          if (Number.isSafeInteger(amount) && amount > 0) {
            tx.set(walletRef, {
              userId: campaign.userId,
              currency: "NGN",
              availableBalance: Number(wallet.availableBalance || 0) + amount,
              reservedBalance: Number(wallet.reservedBalance || 0),
              updatedAt: FieldValue.serverTimestamp()
            }, { merge: true });
            tx.create(refundRef, {
              userId: campaign.userId,
              type: "refund",
              amount,
              status: "completed",
              reference: "refund_" + adId,
              description: "Advertising fee refund — rejected campaign",
              metadata: { adId },
              createdAt: FieldValue.serverTimestamp()
            });
          }
        }
      });
      return res.status(200).json({ success: true, status: action === "approve" ? "approved" : "rejected" });
    }

    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    return sendError(res, error);
  }
}
