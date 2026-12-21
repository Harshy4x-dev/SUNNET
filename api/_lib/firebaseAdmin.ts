import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

function getAdminApp() {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not configured.");
  const serviceAccount = JSON.parse(raw);
  return initializeApp({ credential: cert(serviceAccount) });
}

export const adminAuth = () => getAuth(getAdminApp());
export const adminDb = () => getFirestore(getAdminApp());
export { FieldValue };

export async function requireUser(req: any) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw Object.assign(new Error("Please sign in to continue."), { status: 401 });
  try {
    return await adminAuth().verifyIdToken(token);
  } catch {
    throw Object.assign(new Error("Your session has expired. Please sign in again."), { status: 401 });
  }
}

export function requireAdmin(uid: string) {
  const allowed = [process.env.SUNNET_ADMIN_UID, ...(process.env.SUNNET_ADMIN_UIDS || "").split(",")].map(v => (v || "").trim()).filter(Boolean);
  if (!allowed.includes(uid)) throw Object.assign(new Error("Administrator access required."), { status: 403 });
}

export function sendError(res: any, error: any) {
  const status = Number(error?.status) || 500;
  res.status(status).json({ error: status === 500 ? "Something went wrong. Please try again." : error.message });
}
