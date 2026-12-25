"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity, AlertTriangle, CheckCircle2, ChevronRight, Clock3,
  LayoutDashboard, LogOut, RefreshCw, ShieldCheck, Store, WalletCards,
  Users, Package, ShoppingBag, Banknote, Tags
} from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import { formatNaira } from "@/lib/api";

type AdminUser = { _id: string; firstName: string; lastName: string; email: string; roles: string[]; accountStatus: string; isEmailVerified: boolean; lastLoginAt?: string };
type VendorStore = { _id: string; storeName: string; description?: string; status: string; createdAt?: string; owner?: { firstName?: string; lastName?: string; email?: string; accountStatus?: string } };
type AdminProduct = { _id: string; name: string; category: string; priceKobo: number; stock: number; status: string; createdAt: string; store?: { storeName: string; status: string } };
type AdminOrder = { id: number; reference: string; buyer_id: string; total_kobo: string; currency: string; status: string; created_at: string; buyer?: { firstName: string; lastName: string; email: string }; subOrders: Array<{ id: number; status: string; vendor_id: string }> };
type AdminPayout = { id: number; user_id: string; amount_kobo: string; reference: string; status: string; created_at: string; vendor?: { firstName: string; lastName: string; email: string } };
type AdminCategory = { _id: string | null; name: string; slug: string; description?: string; managed: boolean; productCount: number };
type AdminActivity = { _id: string; action: string; targetType: string; targetId: string; details?: Record<string, unknown>; createdAt: string; actor?: { firstName?: string; lastName?: string; email?: string } };
type Dispute = { id: number; sub_order_id: number; order_id: number; buyer_id: string; vendor_id: string; reason: string; description: string; status: string; created_at: string };
type PageResult<T> = { success: boolean; data: T[]; pagination?: { total: number; page: number; pages: number } };
type Overview = { users: { total: number; active: number; suspended: number }; vendors: { total: number; pending: number; active: number }; products: { total: number; active: number }; orders: { total: number; active: number; grossSalesKobo: string }; payouts: { total: number; pending: number; paidAmountKobo: string }; openDisputes: number };
type Section = "overview" | "vendors" | "products" | "users" | "orders" | "payouts" | "disputes" | "activity" | "categories";

const sections: Array<{ id: Section; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "vendors", label: "Vendors", icon: Store },
  { id: "products", label: "Products", icon: Package },
  { id: "users", label: "Customers & users", icon: Users },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "payouts", label: "Payouts", icon: Banknote },
  { id: "disputes", label: "Disputes", icon: AlertTriangle },
  { id: "activity", label: "Activity log", icon: Activity },
  { id: "categories", label: "Categories", icon: Tags }
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ firstName?: string; roles?: string[] } | null>(null);
  const [section, setSection] = useState<Section>("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [stores, setStores] = useState<VendorStore[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [payouts, setPayouts] = useState<AdminPayout[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [activities, setActivities] = useState<AdminActivity[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | number | null>(null);
  const [resolution, setResolution] = useState<Record<number, string>>({});
  const [refunds, setRefunds] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});

  const loadDashboard = useCallback(async () => {
    setLoading(true); setError("");
    const tasks = await Promise.allSettled([
      apiRequest<{ data: Overview }>("/admin/overview"),
      apiRequest<PageResult<VendorStore>>("/admin/vendors?limit=100"),
      apiRequest<PageResult<AdminProduct>>("/admin/products?limit=100"),
      apiRequest<PageResult<AdminUser>>("/admin/users?limit=100"),
      apiRequest<PageResult<AdminOrder>>("/admin/orders?limit=100"),
      apiRequest<PageResult<AdminPayout>>("/admin/payouts?limit=100"),
      apiRequest<{ data: Dispute[] }>("/disputes/admin/open"),
      apiRequest<PageResult<AdminActivity>>("/admin/activity?limit=100"),
      apiRequest<PageResult<AdminCategory>>("/admin/categories")
    ]);
    const failures: string[] = [];
    const apply = <T,>(index: number, setter: (value: T) => void, select: (result: any) => T) => {
      const item = tasks[index];
      if (item.status === "fulfilled") setter(select(item.value));
      else failures.push(item.reason instanceof Error ? item.reason.message : "Some administrator data could not be loaded.");
    };
    apply(0, setOverview, result => result.data);
    apply(1, setStores, result => result.data || []);
    apply(2, setProducts, result => result.data || []);
    apply(3, setUsers, result => result.data || []);
    apply(4, setOrders, result => result.data || []);
    apply(5, setPayouts, result => result.data || []);
    apply(6, setDisputes, result => result.data || []);
    apply(7, setActivities, result => result.data || []);
    apply(8, setCategories, result => result.data || []);
    if (failures.length) setError([...new Set(failures)].join(" "));
    setLoading(false);
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem("kobomarket_access_token");
    const saved = sessionStorage.getItem("kobomarket_user");
    if (!token) { router.replace("/login"); return; }
    let current: { firstName?: string; roles?: string[] } = {};
    try { current = saved ? JSON.parse(saved) : {}; } catch {}
    setUser(current);
    if (!current.roles?.includes("admin")) {
      setLoading(false); setError("This account does not have administrator permissions."); return;
    }
    void loadDashboard();
  }, [router, loadDashboard]);

  async function vendorAction(storeId: string, action: "approve" | "reject" | "suspend") {
    let reason = "";
    if (action !== "approve") {
      const entered = window.prompt(action === "reject" ? "Reason for rejecting this store:" : "Reason for suspending this store:");
      if (entered === null) return;
      reason = entered.trim();
      if (!reason) { setError("A reason is required for this action."); return; }
    }
    setBusyId(storeId); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/vendors/${storeId}/${action}`, { method: "PATCH", ...(reason ? { body: JSON.stringify({ reason }) } : {}) });
      setNotice(`Vendor store ${action}d successfully.`); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Vendor action failed."); }
    finally { setBusyId(null); }
  }

  async function moderateProduct(product: AdminProduct, status: string) {
    setBusyId(product._id); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/products/${product._id}/moderation`, { method: "PATCH", body: JSON.stringify({ status }) });
      setNotice(`Product status changed to ${status}.`); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Product moderation failed."); }
    finally { setBusyId(null); }
  }

  async function changeUserStatus(target: AdminUser) {
    const status = target.accountStatus === "active" ? "suspended" : "active";
    const reason = window.prompt(status === "suspended" ? "Reason for suspending this account:" : "Reason for reactivating this account:");
    if (reason === null) return;
    if (reason.trim().length < 3) { setError("Please enter a reason of at least 3 characters."); return; }
    if (!window.confirm(`Confirm ${status} for ${target.email}?`)) return;
    setBusyId(target._id); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/users/${target._id}/status`, { method: "PATCH", body: JSON.stringify({ status, reason: reason.trim() }) });
      setNotice(`Account ${status} successfully. Active sessions were revoked when suspended.`); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Account update failed."); }
    finally { setBusyId(null); }
  }

  async function resolveDispute(event: React.FormEvent<HTMLFormElement>, dispute: Dispute) {
    event.preventDefault();
    const selected = resolution[dispute.id] || "rejected";
    const refundAmountKobo = Number(refunds[dispute.id]);
    if (selected === "partial_refund" && (!Number.isSafeInteger(refundAmountKobo) || refundAmountKobo <= 0)) {
      setError("Enter a valid partial refund amount in kobo."); return;
    }
    if (!window.confirm("Confirm this dispute resolution? Any refund will be posted to the financial ledger.")) return;
    setBusyId(dispute.id); setError(""); setNotice("");
    try {
      await apiRequest(`/disputes/admin/${dispute.id}/resolve`, { method: "PATCH", body: JSON.stringify({ resolution: selected, ...(selected === "partial_refund" ? { refundAmountKobo } : {}), adminNote: notes[dispute.id] || "" }) });
      setNotice("Dispute resolved and ledger transaction recorded."); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Dispute resolution failed."); }
    finally { setBusyId(null); }
  }


  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusyId("new-category"); setError(""); setNotice("");
    try {
      await apiRequest("/admin/categories", { method: "POST", body: JSON.stringify({ name: categoryName.trim(), description: categoryDescription.trim() }) });
      setCategoryName(""); setCategoryDescription("");
      setNotice("Category created successfully."); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Category creation failed."); }
    finally { setBusyId(null); }
  }

  async function renameCategory(category: AdminCategory) {
    if (!category._id) {
      setCategoryName(category.name);
      setNotice("This is an existing product category. Create it above to adopt it into the managed category list.");
      return;
    }
    const name = window.prompt("New category name:", category.name);
    if (name === null) return;
    const description = window.prompt("Category description:", category.description || "");
    if (description === null) return;
    setBusyId(category._id); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/categories/${category._id}`, { method: "PATCH", body: JSON.stringify({ name: name.trim(), description: description.trim() }) });
      setNotice("Category updated. Products assigned to it were moved to the new category name."); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Category update failed."); }
    finally { setBusyId(null); }
  }

  async function removeCategory(category: AdminCategory) {
    if (!category._id) { setError("Adopt this existing category before managing it."); return; }
    if (category.productCount > 0) { setError("This category still has products. Move or archive those products before deleting it."); return; }
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setBusyId(category._id); setError(""); setNotice("");
    try {
      await apiRequest(`/admin/categories/${category._id}`, { method: "DELETE" });
      setNotice("Category deleted."); await loadDashboard();
    } catch (err) { setError(err instanceof Error ? err.message : "Category deletion failed."); }
    finally { setBusyId(null); }
  }

  async function logout() {
    const refreshToken = sessionStorage.getItem("kobomarket_refresh_token");
    try { if (refreshToken) await apiRequest("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }); } catch {}
    sessionStorage.removeItem("kobomarket_access_token"); sessionStorage.removeItem("kobomarket_refresh_token"); sessionStorage.removeItem("kobomarket_user"); router.replace("/");
  }

  const isAdmin = user?.roles?.includes("admin");
  const money = (kobo: string | number) => formatNaira(Number(kobo || 0));
  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <Link href="/" className="brand admin-brand"><span className="brand-mark">K</span><span>Kobo<span className="brand-accent">Market</span></span></Link>
      <p className="admin-sidebar-label">ADMINISTRATION</p>
      {sections.map(item => { const Icon = item.icon; return <button key={item.id} className={`admin-nav-item ${section === item.id ? "active" : ""}`} onClick={() => setSection(item.id)}><Icon size={17}/>{item.label}<span>{item.id === "disputes" ? disputes.length : item.id === "vendors" ? stores.filter(store => store.status === "pending").length : ""}</span></button>; })}
      <div className="admin-sidebar-bottom"><ShieldCheck size={18}/><div><b>Protected area</b><small>Administrator access only</small></div></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="eyebrow">KOBOMARKET CONTROL CENTRE</span><h1>{sections.find(item => item.id === section)?.label || "Admin dashboard"}</h1></div><div className="admin-top-actions"><span className="admin-user">{user?.firstName || "Administrator"}</span><button className="admin-logout" onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
      {!isAdmin ? <section className="admin-message error"><ShieldCheck size={22}/><div><b>Administrator access required</b><p>{error || "This account is not authorized to view the admin dashboard."}</p><Link href="/account">Return to account</Link></div></section> : <>
        {error && <div className="admin-alert error" role="alert">{error}</div>}
        {notice && <div className="admin-alert success" role="status"><CheckCircle2 size={16}/>{notice}</div>}
        <div className="admin-toolbar"><span>{loading ? "Refreshing live platform data…" : "Live data from KoboMarket services"}</span><button className="admin-refresh" onClick={() => void loadDashboard()} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
        {section === "overview" && <>
          <section className="admin-stats">
            <article className="admin-stat"><div className="admin-stat-icon"><Users/></div><span>Registered users</span><strong>{overview?.users.total ?? "—"}</strong><small>{overview?.users.active ?? "—"} active · {overview?.users.suspended ?? "—"} suspended</small></article>
            <article className="admin-stat"><div className="admin-stat-icon"><Store/></div><span>Vendor stores</span><strong>{overview?.vendors.total ?? "—"}</strong><small>{overview?.vendors.pending ?? "—"} pending approval</small></article>
            <article className="admin-stat"><div className="admin-stat-icon"><Package/></div><span>Products</span><strong>{overview?.products.total ?? "—"}</strong><small>{overview?.products.active ?? "—"} active listings</small></article>
            <article className="admin-stat"><div className="admin-stat-icon blue"><ShoppingBag/></div><span>Orders</span><strong>{overview?.orders.total ?? "—"}</strong><small>{overview?.orders.active ?? "—"} active / paid orders</small></article>
            <article className="admin-stat"><div className="admin-stat-icon amber"><WalletCards/></div><span>Gross sales</span><strong>{overview ? money(overview.orders.grossSalesKobo) : "—"}</strong><small>Paid and in-progress order value</small></article>
            <article className="admin-stat"><div className="admin-stat-icon amber"><AlertTriangle/></div><span>Open disputes</span><strong>{overview?.openDisputes ?? "—"}</strong><small>{overview?.payouts.pending ?? "—"} payouts pending</small></article>
          </section>
          <div className="admin-section-heading"><div><span className="eyebrow">MARKETPLACE OPERATIONS</span><h2>Needs attention</h2><p>Queues that may need administrator review.</p></div></div>
          <div className="admin-quick-grid"><button onClick={() => setSection("vendors")}><Store/><b>{stores.filter(store => store.status === "pending").length} vendor applications</b><span>Review new vendor stores</span></button><button onClick={() => setSection("disputes")}><AlertTriangle/><b>{disputes.length} open disputes</b><span>Review buyer complaints</span></button><button onClick={() => setSection("payouts")}><Banknote/><b>{overview?.payouts.pending ?? 0} payouts in progress</b><span>Monitor transfer status</span></button></div>
        </>}
        {section === "vendors" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><Store size={18}/> Vendor stores</h3><p>Review applications and moderate active stores.</p></div><span className="admin-count">{stores.length} stores</span></div>{loading ? <div className="admin-empty"><Clock3/>Loading vendor stores…</div> : stores.length === 0 ? <div className="admin-empty"><CheckCircle2/><b>No vendor stores found</b></div> : <div className="admin-record-list">{stores.map(store => <article className="admin-record" key={store._id}><div className="admin-record-main"><div className="admin-record-avatar"><Store size={19}/></div><div><b>{store.storeName}</b><span>{store.owner?.firstName || ""} {store.owner?.lastName || ""} · {store.owner?.email || "No owner details"}</span><small>{store.description || "No store description"} · {store.status}</small></div></div><div className="admin-record-actions">{store.status === "pending" && <><button className="admin-action approve" disabled={busyId === store._id} onClick={() => void vendorAction(store._id,"approve")}>Approve</button><button className="admin-action reject" disabled={busyId === store._id} onClick={() => void vendorAction(store._id,"reject")}>Reject</button></>}{store.status === "active" && <button className="admin-action reject" disabled={busyId === store._id} onClick={() => void vendorAction(store._id,"suspend")}>Suspend store</button>}</div></article>)}</div>}</section>}
        {section === "products" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><Package size={18}/> Product catalogue</h3><p>Review product listings and update moderation status.</p></div><span className="admin-count">{products.length} products</span></div>{loading ? <div className="admin-empty">Loading products…</div> : products.length === 0 ? <div className="admin-empty"><Package/><b>No products have been listed yet</b></div> : <div className="admin-record-list">{products.map(product => <article className="admin-record" key={product._id}><div className="admin-record-main"><div className="admin-record-avatar"><Package size={19}/></div><div><b>{product.name}</b><span>{product.store?.storeName || "Unknown store"} · {product.category}</span><small>{money(product.priceKobo)} · Stock {product.stock} · {product.status}</small></div></div><select className="admin-status-select" value={product.status} disabled={busyId === product._id} onChange={event => void moderateProduct(product,event.target.value)}><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></select></article>)}</div>}</section>}
        {section === "users" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><Users size={18}/> Customer and user accounts</h3><p>Review account status. Admin accounts are protected from suspension here.</p></div><span className="admin-count">{users.length} users</span></div>{loading ? <div className="admin-empty">Loading users…</div> : users.length === 0 ? <div className="admin-empty">No users found.</div> : <div className="admin-record-list">{users.map(target => <article className="admin-record" key={target._id}><div className="admin-record-main"><div className="admin-record-avatar"><Users size={19}/></div><div><b>{target.firstName} {target.lastName}</b><span>{target.email}</span><small>{target.roles.join(", ")} · {target.accountStatus} · {target.isEmailVerified ? "Verified" : "Unverified"}</small></div></div>{!target.roles.includes("admin") && <button className={`admin-action ${target.accountStatus === "active" ? "reject" : "approve"}`} disabled={busyId === target._id} onClick={() => void changeUserStatus(target)}>{target.accountStatus === "active" ? "Suspend account" : "Reactivate"}</button>}</article>)}</div>}</section>}
        {section === "orders" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><ShoppingBag size={18}/> Customer orders</h3><p>Order status and fulfilment overview. Financial order changes remain in the controlled order workflow.</p></div><span className="admin-count">{orders.length} orders</span></div>{loading ? <div className="admin-empty">Loading orders…</div> : orders.length === 0 ? <div className="admin-empty">No orders yet.</div> : <div className="admin-record-list">{orders.map(order => <article className="admin-record" key={order.id}><div className="admin-record-main"><div className="admin-record-avatar"><ShoppingBag size={19}/></div><div><b>{order.reference}</b><span>{order.buyer ? `${order.buyer.firstName} ${order.buyer.lastName} · ${order.buyer.email}` : `Buyer ${order.buyer_id}`}</span><small>{new Date(order.created_at).toLocaleString()} · {order.subOrders.length} vendor sub-order(s)</small></div></div><div className="admin-record-end"><b>{money(order.total_kobo)}</b><span className="admin-state">{order.status}</span></div></article>)}</div>}</section>}
        {section === "payouts" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><Banknote size={18}/> Vendor payouts</h3><p>Monitor payout transfer states. This screen does not initiate or reverse transfers.</p></div><span className="admin-count">{payouts.length} payouts</span></div>{loading ? <div className="admin-empty">Loading payouts…</div> : payouts.length === 0 ? <div className="admin-empty">No payout requests yet.</div> : <div className="admin-record-list">{payouts.map(payout => <article className="admin-record" key={payout.id}><div className="admin-record-main"><div className="admin-record-avatar"><Banknote size={19}/></div><div><b>{payout.reference}</b><span>{payout.vendor ? `${payout.vendor.firstName} ${payout.vendor.lastName} · ${payout.vendor.email}` : `Vendor ${payout.user_id}`}</span><small>{new Date(payout.created_at).toLocaleString()}</small></div></div><div className="admin-record-end"><b>{money(payout.amount_kobo)}</b><span className="admin-state">{payout.status}</span></div></article>)}</div>}</section>}
        {section === "disputes" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><AlertTriangle size={18}/> Open disputes</h3><p>Review buyer disputes and submit a recorded resolution.</p></div><span className="admin-count">{disputes.length} open</span></div>{loading ? <div className="admin-empty"><Clock3/>Loading disputes…</div> : disputes.length === 0 ? <div className="admin-empty"><CheckCircle2/><b>No open disputes</b><span>There are currently no disputes awaiting review.</span></div> : <div className="admin-record-list">{disputes.map(dispute => <article className="admin-dispute" key={dispute.id}><div className="admin-dispute-meta"><b>Dispute #{dispute.id}</b><span>Order #{dispute.order_id} · Sub-order #{dispute.sub_order_id}</span><small>{new Date(dispute.created_at).toLocaleString()}</small></div><p className="admin-dispute-reason"><b>{dispute.reason}</b><br/>{dispute.description}</p><form className="admin-resolution-form" onSubmit={event => void resolveDispute(event,dispute)}><label>Resolution<select value={resolution[dispute.id] || "rejected"} onChange={event=>setResolution(current=>({...current,[dispute.id]:event.target.value}))}><option value="rejected">Reject dispute (release escrow)</option><option value="full_refund">Full refund to buyer</option><option value="partial_refund">Partial refund</option></select></label>{resolution[dispute.id] === "partial_refund" && <label>Refund amount (kobo)<input type="number" min="1" step="1" required value={refunds[dispute.id] || ""} onChange={event=>setRefunds(current=>({...current,[dispute.id]:event.target.value}))} placeholder="e.g. 500000"/></label>}<label>Admin note<input value={notes[dispute.id] || ""} onChange={event=>setNotes(current=>({...current,[dispute.id]:event.target.value}))} placeholder="Reasoning for the audit trail"/></label><button className="admin-action approve" disabled={busyId === dispute.id}>{busyId === dispute.id ? "Submitting…" : "Confirm resolution"} <ChevronRight size={14}/></button></form></article>)}</div>}</section>}
        {section === "categories" && <><section className="admin-panel"><div className="admin-panel-heading"><div><h3><Tags size={18}/> Marketplace categories</h3><p>Manage category names used by the product catalogue.</p></div><span className="admin-count">{categories.length} categories</span></div><form className="admin-category-form" onSubmit={createCategory}><label>Category name<input value={categoryName} onChange={event => setCategoryName(event.target.value)} minLength={2} maxLength={60} required placeholder="e.g. Home & Living"/></label><label>Description (optional)<input value={categoryDescription} onChange={event => setCategoryDescription(event.target.value)} maxLength={250} placeholder="Short category description"/></label><button className="admin-action approve" disabled={busyId === "new-category"}>{busyId === "new-category" ? "Creating…" : "Add category"}</button></form>{loading ? <div className="admin-empty">Loading categories…</div> : categories.length === 0 ? <div className="admin-empty"><Tags/><b>No categories yet</b><span>Create the first marketplace category above.</span></div> : <div className="admin-record-list">{categories.map(category => <article className="admin-record" key={category._id || category.slug}><div className="admin-record-main"><div className="admin-record-avatar"><Tags size={19}/></div><div><b>{category.name}</b><span>{category.productCount} product(s) · {category.managed ? "Managed category" : "Existing product category"}</span><small>{category.description || category.slug}</small></div></div><div className="admin-record-actions"><button className="admin-action approve" disabled={busyId === category._id} onClick={() => void renameCategory(category)}>{category.managed ? "Edit" : "Adopt"}</button>{category.managed && <button className="admin-action reject" disabled={busyId === category._id || category.productCount > 0} onClick={() => void removeCategory(category)}>Delete</button>}</div></article>)}</div>}</section><div className="admin-notice"><Tags size={18}/><div><b>Category safeguards</b><p>Renaming a category updates the category value on its existing products. A category cannot be deleted while products are assigned to it.</p></div></div></>}
        {section === "activity" && <section className="admin-panel"><div className="admin-panel-heading"><div><h3><Activity size={18}/> Administrator activity log</h3><p>Recorded moderation and account actions, newest first.</p></div><span className="admin-count">{activities.length} events</span></div>{loading ? <div className="admin-empty">Loading activity…</div> : activities.length === 0 ? <div className="admin-empty"><Activity/><b>No administrator activity recorded yet</b><span>Future account and product moderation actions will appear here.</span></div> : <div className="admin-record-list">{activities.map(entry => <article className="admin-record" key={entry._id}><div className="admin-record-main"><div className="admin-record-avatar"><ShieldCheck size={19}/></div><div><b>{entry.action.replaceAll(".", " ").replaceAll("_", " ")}</b><span>{entry.actor ? `${entry.actor.firstName || ""} ${entry.actor.lastName || ""} · ${entry.actor.email || ""}` : "Administrator"} · {entry.targetType} #{entry.targetId}</span><small>{new Date(entry.createdAt).toLocaleString()}{typeof entry.details?.reason === "string" ? ` · Reason: ${entry.details.reason}` : ""}</small></div></div><span className="admin-state">{entry.targetType}</span></article>)}</div>}</section>}
        <section className="admin-notice"><WalletCards size={19}/><div><b>Financial safety controls</b><p>Order and payout data is read-only in this dashboard. Refunds are processed only through the dispute ledger workflow; payout transfers and reversals are not triggered from this screen.</p></div></section>
      </>}
      <footer className="admin-footer">KoboMarket Admin · Secure operations console</footer>
    </main>
  </div>;
}
