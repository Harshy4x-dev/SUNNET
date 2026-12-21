import { randomUUID } from "node:crypto";
import { adminDb, FieldValue, requireUser, sendError } from "../_lib/firebaseAdmin";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  try {
    const user = await requireUser(req);
    const amount = Number(req.body?.amount);
    if (!Number.isSafeInteger(amount) || amount < 100 || amount > 5000000) {
      return res.status(400).json({ error: "Enter an amount between ₦100 and ₦5,000,000." });
    }
    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("Flutterwave is not configured yet.");
    const txRef = "SUNNET-" + randomUUID();
    const db = adminDb();
    await db.collection("walletDeposits").doc(txRef).create({
      userId: user.uid, amount, currency: "NGN", status: "pending",
      createdAt: FieldValue.serverTimestamp()
    });
    const response = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: txRef, amount, currency: "NGN",
        redirect_url: (process.env.APP_URL ? process.env.APP_URL.replace(/\/$/, "") : "https://" + process.env.VERCEL_URL) + "/?wallet=1",
        customer: { email: user.email || "", name: user.name || "SUNNET user" },
        customizations: { title: "SUNNET Wallet", description: "Wallet funding" },
        meta: { userId: user.uid }
      })
    });
    const result = await response.json();
    if (!response.ok || result.status !== "success" || !result.data?.link) {
      await db.collection("walletDeposits").doc(txRef).update({ status: "failed" });
      throw new Error("Flutterwave could not start this payment.");
    }
    return res.status(200).json({ checkoutUrl: result.data.link, txRef });
  } catch (error) { return sendError(res, error); }
}
