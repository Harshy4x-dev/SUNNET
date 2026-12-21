import { useEffect, useState, type FormEvent } from "react";
import { Megaphone, X, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const packages = [
  { days: 1, price: 500 },
  { days: 3, price: 1200 },
  { days: 7, price: 2500 },
  { days: 14, price: 4000 },
  { days: 30, price: 6500 }
];

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

type Campaign = { id: string; adId: string; userId: string; businessName: string; headline: string; description: string; amount: number; durationDays: number; destinationUrl?: string | null };

export default function AdvertisePanel({ onClose, onOpenWallet }: { onClose: () => void; onOpenWallet: () => void }) {
  const { user } = useAuth();
  const [businessName, setBusinessName] = useState("");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [days, setDays] = useState(7);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [adminCampaigns, setAdminCampaigns] = useState<Campaign[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  async function loadAdminQueue() {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/admin/ads", { headers: { Authorization: "Bearer " + token } });
      if (!response.ok) throw new Error("Not an admin");
      const data = await response.json();
      setAdminCampaigns(data.campaigns || []);
      setIsAdmin(true);
    } catch {
      setAdminCampaigns([]);
      setIsAdmin(false);
    }
  }

  useEffect(() => { loadAdminQueue(); }, [user?.uid]);

  async function reviewAd(adId: string, action: "approve" | "reject") {
    if (!user) return;
    setBusy(true);
    setMessage("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ adId, action })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not review advert.");
      setMessage(action === "approve" ? "Advert approved." : "Advert rejected.");
      await loadAdminQueue();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not review advert.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setMessage("Please sign in to your SUNNET account first.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/ads/create", {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ businessName, headline, description, destinationUrl, days })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not submit your ad.");
      setMessage(data.message + " Reference: " + data.adId);
      setBusinessName(""); setHeadline(""); setDescription(""); setDestinationUrl("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit your ad.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wallet-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="wallet-panel advertise-panel" role="dialog" aria-modal="true" aria-labelledby="advertise-title">
        <div className="wallet-panel-head">
          <div><span className="wallet-kicker">SUNNET FOR BUSINESS</span><h2 id="advertise-title">Create an advert</h2></div>
          <button className="wallet-close" onClick={onClose} aria-label="Close advertising form"><X size={20} /></button>
        </div>
        {!user ? <div className="wallet-login-form"><p className="wallet-notice">Sign in to your SUNNET account before creating an advert.</p><button onClick={onOpenWallet}>Sign in / Open wallet</button></div> : (
          <form className="wallet-login-form" onSubmit={submit}>
            <p className="wallet-notice">Choose a campaign duration. The package fee is deducted from your one SUNNET wallet when you submit.</p>
            <label htmlFor="ad-business">Business name</label>
            <input id="ad-business" value={businessName} onChange={e => setBusinessName(e.target.value)} maxLength={90} required />
            <label htmlFor="ad-headline">Ad headline</label>
            <input id="ad-headline" value={headline} onChange={e => setHeadline(e.target.value)} maxLength={100} required />
            <label htmlFor="ad-description">Description</label>
            <textarea id="ad-description" value={description} onChange={e => setDescription(e.target.value)} maxLength={600} rows={4} required />
            <label htmlFor="ad-url">Website / destination link (optional)</label>
            <input id="ad-url" type="url" placeholder="https://" value={destinationUrl} onChange={e => setDestinationUrl(e.target.value)} />
            <label htmlFor="ad-package">Advertising duration</label>
            <select id="ad-package" value={days} onChange={e => setDays(Number(e.target.value))}>
              {packages.map(item => <option key={item.days} value={item.days}>{item.days} day{item.days > 1 ? "s" : ""} — {money(item.price)}</option>)}
            </select>
            <div className="ad-total"><span>Package total</span><strong>{money(packages.find(item => item.days === days)?.price || 0)}</strong></div>
            {message && <p className="wallet-message" role="status">{message}</p>}
            <button disabled={busy}><Megaphone size={17} /> {busy ? "Submitting…" : "Pay with SUNNET wallet"}</button>
            <button type="button" className="wallet-secondary-button" onClick={onOpenWallet}><Wallet size={16} /> Open wallet / Add money</button>
          </form>
        )}
        {isAdmin && (
          <div className="wallet-history ad-review-queue">
            <h3>Advertising review queue</h3>
            {adminCampaigns.length === 0 ? <p className="wallet-empty">No adverts are waiting for review.</p> : adminCampaigns.map(ad => (
              <article className="wallet-admin-request" key={ad.id}>
                <strong>{ad.businessName} — {money(ad.amount)}</strong>
                <p>{ad.headline}</p>
                <p>{ad.description}</p>
                <small>{ad.durationDays} days · User: {ad.userId}</small>
                {ad.destinationUrl && <a href={ad.destinationUrl} target="_blank" rel="noreferrer">Open destination link</a>}
                <div className="wallet-admin-buttons">
                  <button disabled={busy} onClick={() => reviewAd(ad.adId, "approve")}>Approve advert</button>
                  <button className="wallet-reject" disabled={busy} onClick={() => reviewAd(ad.adId, "reject")}>Reject</button>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="wallet-panel-foot"><Megaphone size={15} /> Submitted adverts enter review before publication.</div>
      </section>
    </div>
  );
}
