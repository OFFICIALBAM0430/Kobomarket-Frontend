"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity, AlertTriangle, CheckCircle2, ChevronRight, Clock3,
  LayoutDashboard, LogOut, RefreshCw, ShieldCheck, Store, WalletCards
} from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { formatNaira } from "@/lib/api";

type AdminUser = { firstName?: string; lastName?: string; email?: string; roles?: string[] };
type VendorStore = {
  _id: string; storeName: string; description?: string; status: string;
  createdAt?: string; owner?: { firstName?: string; lastName?: string; email?: string };
};
type Dispute = {
  id: number; sub_order_id: number; order_id: number; buyer_id: string;
  vendor_id: string; reason: string; description: string; status: string;
  created_at: string; sub_order_status?: string;
};
type ListResponse<T> = { success: boolean; count: number; data: T[] };

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [stores, setStores] = useState<VendorStore[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | number | null>(null);
  const [resolution, setResolution] = useState<Record<number, string>>({});
  const [refunds, setRefunds] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});

  const loadDashboard = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [vendorResult, disputeResult] = await Promise.all([
        apiRequest<ListResponse<VendorStore>>("/admin/vendors/pending"),
        apiRequest<ListResponse<Dispute>>("/disputes/admin/open")
      ]);
      setStores(vendorResult.data || []);
      setDisputes(disputeResult.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load administrator data.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem("kobomarket_access_token");
    const saved = sessionStorage.getItem("kobomarket_user");
    if (!token) { router.replace("/login"); return; }
    let current: AdminUser = {};
    try { current = saved ? JSON.parse(saved) as AdminUser : {}; } catch {}
    setUser(current);
    if (!current.roles?.includes("admin")) {
      setLoading(false);
      setError("This account does not have administrator permissions.");
      return;
    }
    void loadDashboard();
  }, [router, loadDashboard]);

  async function vendorAction(storeId: string, action: "approve" | "reject" | "suspend") {
    let reason = "";
    if (action !== "approve") {
      const entered = window.prompt(action === "reject" ? "Enter a reason for rejecting this store:" : "Enter a reason for suspending this store:");
      if (entered === null) return;
      reason = entered.trim();
      if (!reason) { setError("A reason is required for this action."); return; }
    }
    setBusyId(storeId); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/vendors/${storeId}/${action}`, {
        method: "PATCH",
        ...(reason ? { body: JSON.stringify({ reason }) } : {})
      });
      setNotice(`Vendor store ${action === "approve" ? "approved" : action === "reject" ? "rejected" : "suspended"} successfully.`);
      await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Vendor action failed."); }
    finally { setBusyId(null); }
  }

  async function resolveDispute(event: FormEvent<HTMLFormElement>, dispute: Dispute) {
    event.preventDefault();
    const selected = resolution[dispute.id] || "rejected";
    const refundAmountKobo = Number(refunds[dispute.id]);
    if (selected === "partial_refund" && (!Number.isSafeInteger(refundAmountKobo) || refundAmountKobo <= 0)) {
      setError("Enter a valid partial refund amount in kobo."); return;
    }
    if (!window.confirm("Confirm this dispute resolution? Any refund will be posted to the financial ledger and cannot be casually reversed.")) return;
    setBusyId(dispute.id); setError(""); setNotice("");
    try {
      await apiRequest(`/disputes/admin/${dispute.id}/resolve`, {
        method: "PATCH",
        body: JSON.stringify({
          resolution: selected,
          ...(selected === "partial_refund" ? { refundAmountKobo } : {}),
          adminNote: notes[dispute.id] || ""
        })
      });
      setNotice("Dispute resolved and ledger transaction recorded.");
      await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Dispute resolution failed."); }
    finally { setBusyId(null); }
  }

  async function logout() {
    const refreshToken = sessionStorage.getItem("kobomarket_refresh_token");
    try { if (refreshToken) await apiRequest("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }); } catch {}
    sessionStorage.removeItem("kobomarket_access_token");
    sessionStorage.removeItem("kobomarket_refresh_token");
    sessionStorage.removeItem("kobomarket_user");
    router.replace("/");
  }

  const isAdmin = user?.roles?.includes("admin");
  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <Link href="/" className="brand admin-brand"><span className="brand-mark">K</span><span>Kobo<span className="brand-accent">Market</span></span></Link>
      <p className="admin-sidebar-label">ADMINISTRATION</p>
      <a className="admin-nav-item active" href="#overview"><LayoutDashboard size={17}/> Overview</a>
      <a className="admin-nav-item" href="#vendors"><Store size={17}/> Vendor approvals <span>{stores.length}</span></a>
      <a className="admin-nav-item" href="#disputes"><AlertTriangle size={17}/> Disputes <span>{disputes.length}</span></a>
      <div className="admin-sidebar-bottom"><ShieldCheck size={18}/><div><b>Protected area</b><small>Administrator access only</small></div></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="eyebrow">KOBOMARKET CONTROL CENTRE</span><h1>Admin dashboard</h1></div><div className="admin-top-actions"><span className="admin-user">{user?.firstName || "Administrator"}</span><button className="admin-logout" onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
      {!isAdmin ? <section className="admin-message error"><ShieldCheck size={22}/><div><b>Administrator access required</b><p>{error || "This account is not authorized to view the admin dashboard."}</p><Link href="/account">Return to account</Link></div></section> : <>
        {error && <div className="admin-alert error" role="alert">{error}</div>}
        {notice && <div className="admin-alert success" role="status"><CheckCircle2 size={16}/>{notice}</div>}
        <section id="overview" className="admin-stats">
          <article className="admin-stat"><div className="admin-stat-icon"><Store/></div><span>Pending vendor stores</span><strong>{loading ? "—" : stores.length}</strong><small>Awaiting administrator review</small></article>
          <article className="admin-stat"><div className="admin-stat-icon amber"><AlertTriangle/></div><span>Open disputes</span><strong>{loading ? "—" : disputes.length}</strong><small>Require resolution</small></article>
          <article className="admin-stat"><div className="admin-stat-icon blue"><Activity/></div><span>Admin data status</span><strong className="admin-status-text">{loading ? "Loading" : error ? "Attention" : "Live"}</strong><small>Connected to KoboMarket API</small></article>
        </section>
        <div className="admin-section-heading"><div><span className="eyebrow">MARKETPLACE OPERATIONS</span><h2>Platform activity</h2><p>Review the live queues currently available in the admin API.</p></div><button className="admin-refresh" onClick={() => void loadDashboard()} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
        <section id="vendors" className="admin-panel">
          <div className="admin-panel-heading"><div><h3><Store size={18}/> Vendor approvals</h3><p>Approve, reject or suspend vendor stores.</p></div><span className="admin-count">{stores.length} pending</span></div>
          {loading ? <div className="admin-empty"><Clock3/>Loading vendor applications…</div> : stores.length === 0 ? <div className="admin-empty"><CheckCircle2/><b>No pending vendor applications</b><span>New applications will appear here when submitted.</span></div> :
            <div className="admin-record-list">{stores.map(store => <article className="admin-record" key={store._id}>
              <div className="admin-record-main"><div className="admin-record-avatar"><Store size={19}/></div><div><b>{store.storeName}</b><span>{store.owner?.firstName || ""} {store.owner?.lastName || ""}{store.owner?.email ? ` · ${store.owner.email}` : ""}</span><small>{store.description || "No store description provided"}{store.createdAt ? ` · Applied ${new Date(store.createdAt).toLocaleDateString()}` : ""}</small></div></div>
              <div className="admin-record-actions"><button className="admin-action approve" disabled={busyId === store._id} onClick={() => void vendorAction(store._id,"approve")}>Approve</button><button className="admin-action reject" disabled={busyId === store._id} onClick={() => void vendorAction(store._id,"reject")}>Reject</button></div>
            </article>)}</div>}
        </section>
        <section id="disputes" className="admin-panel">
          <div className="admin-panel-heading"><div><h3><AlertTriangle size={18}/> Open disputes</h3><p>Review buyer disputes and submit a recorded resolution.</p></div><span className="admin-count">{disputes.length} open</span></div>
          {loading ? <div className="admin-empty"><Clock3/>Loading disputes…</div> : disputes.length === 0 ? <div className="admin-empty"><CheckCircle2/><b>No open disputes</b><span>There are currently no disputes awaiting review.</span></div> :
            <div className="admin-record-list">{disputes.map(dispute => <article className="admin-dispute" key={dispute.id}>
              <div className="admin-dispute-meta"><b>Dispute #{dispute.id}</b><span>Order #{dispute.order_id} · Sub-order #{dispute.sub_order_id}</span><small>{new Date(dispute.created_at).toLocaleString()}</small></div>
              <p className="admin-dispute-reason"><b>{dispute.reason}</b><br/>{dispute.description}</p>
              <form className="admin-resolution-form" onSubmit={event => void resolveDispute(event,dispute)}>
                <label>Resolution<select value={resolution[dispute.id] || "rejected"} onChange={event=>setResolution(current=>({...current,[dispute.id]:event.target.value}))}><option value="rejected">Reject dispute (release escrow)</option><option value="full_refund">Full refund to buyer</option><option value="partial_refund">Partial refund</option></select></label>
                {resolution[dispute.id] === "partial_refund" && <label>Refund amount (kobo)<input type="number" min="1" step="1" required value={refunds[dispute.id] || ""} onChange={event=>setRefunds(current=>({...current,[dispute.id]:event.target.value}))} placeholder="e.g. 500000"/></label>}
                <label>Admin note<input value={notes[dispute.id] || ""} onChange={event=>setNotes(current=>({...current,[dispute.id]:event.target.value}))} placeholder="Reasoning for the audit trail"/></label>
                <button className="admin-action approve" disabled={busyId === dispute.id}>{busyId === dispute.id ? "Submitting…" : "Confirm resolution"} <ChevronRight size={14}/></button>
              </form>
            </article>)}</div>}
        </section>
        <section className="admin-notice"><WalletCards size={19}/><div><b>Financial and order administration</b><p>Order-wide management, product moderation, user management, payout controls and financial reporting need dedicated admin endpoints in the backend. They are not exposed by the current API yet, so this dashboard does not display fabricated figures or offer unsupported actions.</p></div></section>
      </>}
      <footer className="admin-footer">KoboMarket Admin · Secure operations console</footer>
    </main>
  </div>;
}
