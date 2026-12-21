import { FieldValue, type Firestore } from "firebase-admin/firestore";

type WalletEntry = {
  userId: string;
  amount: number;
  reference: string;
  description: string;
  type: "ad_charge" | "purchase" | "seller_earning" | "refund" | "adjustment";
  metadata?: Record<string, unknown>;
};

function validateEntry(entry: WalletEntry) {
  if (!entry.userId || !entry.reference || !entry.description) {
    throw new Error("Wallet entry is missing required details.");
  }
  if (!Number.isSafeInteger(entry.amount) || entry.amount <= 0) {
    throw new Error("Wallet amounts must be positive whole Naira values.");
  }
  if (!/^[a-zA-Z0-9_-]{4,120}$/.test(entry.reference)) {
    throw new Error("Wallet reference contains unsupported characters.");
  }
}

function transactionId(userId: string, reference: string, direction: "debit" | "credit") {
  return `${direction}_${userId}_${reference}`.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/**
 * Server-only wallet debit. Call inside a trusted API route only after the
 * associated listing/order has passed its own validation.
 * The reference makes retries idempotent.
 */
export async function debitWallet(db: Firestore, entry: WalletEntry) {
  validateEntry(entry);
  const walletRef = db.collection("wallets").doc(entry.userId);
  const ledgerRef = db.collection("walletTransactions").doc(
    transactionId(entry.userId, entry.reference, "debit")
  );

  return db.runTransaction(async (tx) => {
    const [walletSnap, ledgerSnap] = await Promise.all([
      tx.get(walletRef),
      tx.get(ledgerRef)
    ]);

    if (ledgerSnap.exists) return { charged: false, duplicate: true };

    const wallet = walletSnap.data();
    const available = Number(wallet?.availableBalance || 0);
    if (!walletSnap.exists || available < entry.amount) {
      throw Object.assign(new Error("Insufficient available wallet balance."), { status: 400 });
    }

    tx.update(walletRef, {
      availableBalance: available - entry.amount,
      updatedAt: FieldValue.serverTimestamp()
    });
    tx.create(ledgerRef, {
      userId: entry.userId,
      type: entry.type,
      amount: entry.amount,
      status: "completed",
      reference: entry.reference,
      description: entry.description,
      ...(entry.metadata ? { metadata: entry.metadata } : {}),
      createdAt: FieldValue.serverTimestamp()
    });

    return { charged: true, duplicate: false, balance: available - entry.amount };
  });
}

/**
 * Server-only wallet credit for verified refunds or completed seller orders.
 * Never expose this helper through a client-controlled generic credit endpoint.
 */
export async function creditWallet(db: Firestore, entry: WalletEntry) {
  validateEntry(entry);
  const walletRef = db.collection("wallets").doc(entry.userId);
  const ledgerRef = db.collection("walletTransactions").doc(
    transactionId(entry.userId, entry.reference, "credit")
  );

  return db.runTransaction(async (tx) => {
    const [walletSnap, ledgerSnap] = await Promise.all([
      tx.get(walletRef),
      tx.get(ledgerRef)
    ]);

    if (ledgerSnap.exists) return { credited: false, duplicate: true };

    const wallet = walletSnap.data() || {
      availableBalance: 0,
      reservedBalance: 0
    };
    const nextBalance = Number(wallet.availableBalance || 0) + entry.amount;

    tx.set(walletRef, {
      userId: entry.userId,
      currency: "NGN",
      availableBalance: nextBalance,
      reservedBalance: Number(wallet.reservedBalance || 0),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });

    tx.create(ledgerRef, {
      userId: entry.userId,
      type: entry.type,
      amount: entry.amount,
      status: "completed",
      reference: entry.reference,
      description: entry.description,
      ...(entry.metadata ? { metadata: entry.metadata } : {}),
      createdAt: FieldValue.serverTimestamp()
    });

    return { credited: true, duplicate: false, balance: nextBalance };
  });
}
