import { useEffect, useState, type FormEvent } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Clock3, Wallet as WalletIcon, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

type WalletData = { availableBalance: number; reservedBalance: number; currency: string };
type WalletTransaction = { id: string; type: string; amount: number; status: string; description?: string; createdAt?: { _seconds?: number } };
type Withdrawal = { id: string; userId: string; amount: number; bankName: string; accountName: string; accountNumber: string; createdAt?: { _seconds?: number } };

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(value || 0);

export default function WalletPanel({ onClose }: { onClose: () => void }) {
  const { user, login } = useAuth();
  const [wallet, setWallet] = useState<WalletData>({ availableBalance: 0, reservedBalance: 0, currency: "NGN" });
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [payoutReference, setPayoutReference] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  async function api(path: string, method = "GET", body?: unknown) {
    if (!user) throw new Error("Please log in to use your wallet.");
    const token = await user.getIdToken();
    const response = await fetch(path, {
      method,
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  }

  async function refresh() {
    const params = new URLSearchParams(window.location.search);
    const txRef = params.get("tx_ref");
    const transactionId = params.get("transaction_id");
    if (txRef && transactionId) {
      await api("/api/wallet/verify", "POST", { txRef, transactionId });
      window.history.replaceState({}, "", window.location.pathname);
      setMessage("Your wallet funding has been verified.");
    }
    const data = await api("/api/wallet");
    setWallet(data.wallet);
    setTransactions(data.transactions || []);
    try {
      const adminData = await api("/api/admin/withdrawals");
      setWithdrawals(adminData.withdrawals || []);
      setIsAdmin(true);
    } catch {
      setIsAdmin(false);
      setWithdrawals([]);
    }
  }

  useEffect(() => {
    refresh().catch(error => setMessage(error.message));
  }, [user?.uid]);

  async function signIn(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try { await login(loginEmail.trim(), loginPassword); setLoginPassword(""); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }

  async function fundWallet(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const data = await api("/api/wallet/deposit", "POST", { amount: Number(depositAmount) });
      window.location.assign(data.checkoutUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start wallet funding.");
      setBusy(false);
    }
  }

  async function requestWithdrawal(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      await api("/api/wallet/withdraw", "POST", { amount: Number(withdrawAmount), bankName, accountName, accountNumber });
      setWithdrawAmount(""); setBankName(""); setAccountName(""); setAccountNumber("");
      setMessage("Withdrawal request submitted for review.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit withdrawal.");
    } finally { setBusy(false); }
  }

  async function processWithdrawal(requestId: string, action: "paid" | "reject") {
    setBusy(true); setMessage("");
    try {
      await api("/api/admin/withdrawals", "POST", { requestId, action, payoutReference: payoutReference[requestId] || "" });
      setMessage(action === "paid" ? "Withdrawal marked as paid." : "Withdrawal rejected; funds returned.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not process withdrawal.");
    } finally { setBusy(false); }
  }

  const dateText = (value?: { _seconds?: number }) => value?._seconds ? new Date(value._seconds * 1000).toLocaleString() : "Just now";

  return (
    <div className="wallet-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="wallet-panel" role="dialog" aria-modal="true" aria-labelledby="wallet-title">
        <div className="wallet-panel-head">
          <div><span className="wallet-kicker">YOUR SUNNET ACCOUNT</span><h2 id="wallet-title">My Wallet</h2></div>
          <button className="wallet-close" onClick={onClose} aria-label="Close wallet"><X size={20} /></button>
        </div>
        {!user ? <form className="wallet-login-form" onSubmit={signIn}><p className="wallet-notice">Sign in to your SUNNET account to access your wallet.</p>{message && <p className="wallet-message">{message}</p>}<label htmlFor="wallet-login-email">Email address</label><input id="wallet-login-email" type="email" autoComplete="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required /><label htmlFor="wallet-login-password">Password</label><input id="wallet-login-password" type="password" autoComplete="current-password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required /><button disabled={busy}>Sign in</button></form> : <>
          <div className="wallet-balance-card">
            <span>Available balance</span>
            <strong>{money(wallet.availableBalance)}</strong>
            <small>{money(wallet.reservedBalance)} reserved for pending withdrawals</small>
          </div>
          {message && <p className="wallet-message" role="status">{message}</p>}
          <div className="wallet-actions-grid">
            <form onSubmit={fundWallet} className="wallet-action-card">
              <h3><ArrowDownToLine size={17} /> Add money</h3>
              <label htmlFor="wallet-fund-amount">Amount (NGN)</label>
              <input id="wallet-fund-amount" type="number" min="100" max="5000000" step="1" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} placeholder="e.g. 5000" required />
              <button disabled={busy}>Fund with Flutterwave</button>
            </form>
            <form onSubmit={requestWithdrawal} className="wallet-action-card">
              <h3><ArrowUpFromLine size={17} /> Withdraw money</h3>
              <label htmlFor="wallet-withdraw-amount">Amount (minimum ₦1,000)</label>
              <input id="wallet-withdraw-amount" type="number" min="1000" step="1" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} placeholder="e.g. 5000" required />
              <input aria-label="Bank name" value={bankName} onChange={e => setBankName(e.target.value)} placeholder="Bank name" required />
              <input aria-label="Account name" value={accountName} onChange={e => setAccountName(e.target.value)} placeholder="Account name" required />
              <input aria-label="Account number" inputMode="numeric" maxLength={10} value={accountNumber} onChange={e => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit account number" required />
              <button disabled={busy}>Request withdrawal</button>
            </form>
          </div>
          <div className="wallet-history">
            <h3><Clock3 size={17} /> Recent transactions</h3>
            {transactions.length === 0 ? <p className="wallet-empty">Your wallet transactions will appear here.</p> : transactions.map(item => (
              <div className="wallet-transaction" key={item.id}>
                <div><strong>{item.description || item.type}</strong><small>{dateText(item.createdAt)} · {item.status}</small></div>
                <b>{item.type === "withdrawal" ? "−" : "+"}{money(item.amount)}</b>
              </div>
            ))}
          </div>
          {isAdmin && <div className="wallet-history">
            <h3>Pending withdrawal approvals</h3>
            {withdrawals.length === 0 ? <p className="wallet-empty">No pending withdrawal requests.</p> : withdrawals.map(item => (
              <div className="wallet-admin-request" key={item.id}>
                <strong>{money(item.amount)}</strong>
                <p>{item.bankName} · {item.accountName} · {item.accountNumber}</p>
                <small>User: {item.userId}</small>
                <input value={payoutReference[item.id] || ""} onChange={e => setPayoutReference(old => ({ ...old, [item.id]: e.target.value }))} placeholder="Bank transfer reference" />
                <div className="wallet-admin-buttons">
                  <button disabled={busy || !payoutReference[item.id]?.trim()} onClick={() => processWithdrawal(item.id, "paid")}>Mark paid</button>
                  <button className="wallet-reject" disabled={busy} onClick={() => processWithdrawal(item.id, "reject")}>Reject</button>
                </div>
              </div>
            ))}
          </div>}
        </>}
        <div className="wallet-panel-foot"><WalletIcon size={15} /> One wallet for shopping, advertising and seller earnings.</div>
      </section>
    </div>
  );
}
