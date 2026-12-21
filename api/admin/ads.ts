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
        if (snap.data()?.status !== "pending_review") {
          throw Object.assign(new Error("This advert has already been reviewed."), { status: 409 });
        }
        tx.update(adRef, {
          status: action === "approve" ? "approved" : "rejected",
          reviewedBy: user.uid,
          reviewedAt: FieldValue.serverTimestamp(),
          ...(action === "reject" ? { rejectionReason: rejectionReason || "Does not meet SUNNET advertising requirements." } : {})
        });
      });
      return res.status(200).json({ success: true, status: action === "approve" ? "approved" : "rejected" });
    }

    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    return sendError(res, error);
  }
}
