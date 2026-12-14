import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./product-catalog.css";

const DEPARTMENTS = [
  ["agriculture", "Agriculture"], ["marketplace", "General marketplace"],
  ["shopping", "Shopping & retail"], ["mining", "Mining products"],
  ["global_trade", "Global trade"], ["other", "Other"]
];
const CURRENCIES = ["ETB", "USD", "EUR", "KES", "AED"];
const EMPTY = {
  title: "", category: "General goods", department_key: "marketplace",
  description: "", unit: "piece", price: "", currency: "ETB",
  price_type: "fixed", price_status: "indicative", price_valid_until: "",
  stock_quantity: "", stock_status: "available", supplier_name: "",
  origin_country: "Ethiopia", region: "", photo_url: ""
};
const money = (value, currency) => value == null
  ? "Price on request"
  : new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(value));

export default function ProductCatalog({ onBack }) {
  const [session, setSession] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [authForm, setAuthForm] = useState({ email: "", password: "" });
  const [authMode, setAuthMode] = useState("signin");
  const isAdmin = session?.user?.app_metadata?.role === "admin";

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("marketplace_products")
      .select("*").order("updated_at", { ascending: false }).limit(300);
    if (error) setNotice("Product catalogue is not ready yet. Apply the reviewed database migration first.");
    else { setProducts(data || []); setNotice(""); }
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session || null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    load();
    return () => { active = false; subscription.unsubscribe(); };
  }, [load]);

  const visible = useMemo(() => products.filter(item => {
    const term = search.trim().toLowerCase();
    const matchesText = !term || [item.title, item.category, item.description, item.supplier_name, item.region]
      .some(value => String(value || "").toLowerCase().includes(term));
    return matchesText && (department === "all" || item.department_key === department);
  }), [products, search, department]);

  function startEdit(item) {
    setEditing(item.id);
    setForm({
      ...EMPTY, ...item,
      price: item.price == null ? "" : String(item.price),
      stock_quantity: item.stock_quantity == null ? "" : String(item.stock_quantity),
      price_valid_until: item.price_valid_until || ""
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() { setForm(EMPTY); setEditing(null); setShowForm(false); }

  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setNotice("");
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: authForm.email.trim(), password: authForm.password })
      : await supabase.auth.signInWithPassword({ email: authForm.email.trim(), password: authForm.password });
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else if (authMode === "signup" && !result.data.session) setNotice("Account created. Confirm your email, then sign in.");
    else { setSession(result.data.session); setAuthForm({ email: "", password: "" }); setNotice("Signed in successfully."); await load(); }
  }

  async function saveProduct(event) {
    event.preventDefault();
    if (!session) { setNotice("Sign in to submit a product."); return; }
    if (form.price_type !== "request_quote" && (!form.price || Number(form.price) <= 0)) {
      setNotice("Enter a positive price or choose Price on request."); return;
    }
    if (form.stock_quantity !== "" && Number(form.stock_quantity) < 0) {
      setNotice("Stock quantity cannot be negative."); return;
    }
    setBusy(true); setNotice("");
    const payload = {
      ...form,
      price: form.price_type === "request_quote" ? null : Number(form.price),
      stock_quantity: form.stock_quantity === "" ? null : Number(form.stock_quantity),
      price_valid_until: form.price_valid_until || null,
      owner_id: session.user.id,
      status: isAdmin ? (editing ? form.status : "published") : (editing ? form.status : "pending")
    };
    delete payload.id; delete payload.created_at; delete payload.updated_at;
    const result = editing
      ? await supabase.from("marketplace_products").update(payload).eq("id", editing)
      : await supabase.from("marketplace_products").insert(payload);
    setBusy(false);
    if (result.error) { setNotice("Could not save product: " + result.error.message); return; }
    setNotice(editing ? "Product and price list updated." : isAdmin
      ? "Product published." : "Product submitted. It will appear publicly after admin approval.");
    resetForm(); await load();
  }

  async function review(item, status) {
    setBusy(true);
    const { error } = await supabase.from("marketplace_products").update({ status }).eq("id", item.id);
    setBusy(false);
    setNotice(error ? "Review failed: " + error.message : "Product status updated.");
    if (!error) await load();
  }

  return <div className="catalog-shell">
    <header className="catalog-header">
      <button type="button" className="catalog-back" onClick={onBack}>← Back to Super App</button>
      <div><p className="catalog-eyebrow">MEA BOKO MARKETPLACE</p><h1>Products & Price List</h1>
        <p>Browse supplier products, compare listed prices and submit your own catalogue.</p></div>
      {session && <button className="catalog-primary" onClick={() => { setShowForm(v => !v); if (showForm) resetForm(); }}>＋ Add product</button>}
    </header>

    {showForm && <form className="catalog-form" onSubmit={saveProduct}>
      <div className="catalog-form-heading"><h2>{editing ? "Edit product & price" : "Add a product"}</h2>
        <span>{isAdmin ? "Administrator" : "Supplier submission · approval required"}</span></div>
      <div className="catalog-fields">
        <label>Product name<input required minLength="2" maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
        <label>Category<input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="e.g. Sesame, honey, machinery"/></label>
        <label>Department<select value={form.department_key} onChange={e=>setForm({...form,department_key:e.target.value})}>{DEPARTMENTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        <label>Unit of measure<input required value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} placeholder="kg, ton, piece, box"/></label>
        <label>Price type<select value={form.price_type} onChange={e=>setForm({...form,price_type:e.target.value})}><option value="fixed">Fixed price</option><option value="negotiable">Negotiable</option><option value="request_quote">Price on request</option></select></label>
        <label>Price<input type="number" min="0.01" step="0.01" disabled={form.price_type==="request_quote"} required={form.price_type!=="request_quote"} value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="Enter price"/></label>
        <label>Currency<select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}>{CURRENCIES.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Price status<select value={form.price_status} onChange={e=>setForm({...form,price_status:e.target.value})}><option value="indicative">Indicative · verify with supplier</option><option value="confirmed">Supplier confirmed</option></select></label>
        <label>Price valid until<input type="date" value={form.price_valid_until} onChange={e=>setForm({...form,price_valid_until:e.target.value})}/></label>
        <label>Available quantity<input type="number" min="0" step="0.01" value={form.stock_quantity} onChange={e=>setForm({...form,stock_quantity:e.target.value})} placeholder="Optional"/></label>
        <label>Stock status<select value={form.stock_status} onChange={e=>setForm({...form,stock_status:e.target.value})}><option value="available">Available</option><option value="limited">Limited</option><option value="out_of_stock">Out of stock</option><option value="preorder">Pre-order</option></select></label>
        <label>Supplier / business name<input value={form.supplier_name} onChange={e=>setForm({...form,supplier_name:e.target.value})}/></label>
        <label>Country of origin<input value={form.origin_country} onChange={e=>setForm({...form,origin_country:e.target.value})}/></label>
        <label>Region / city<input value={form.region} onChange={e=>setForm({...form,region:e.target.value})}/></label>
        <label>Product photo URL<input type="url" value={form.photo_url} onChange={e=>setForm({...form,photo_url:e.target.value})} placeholder="https://…"/></label>
      </div>
      <label className="catalog-description">Description<textarea rows="3" maxLength="3000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      {isAdmin && editing && <label className="catalog-status-field">Publication status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="pending">Pending</option><option value="published">Published</option><option value="rejected">Rejected</option><option value="archived">Archived</option></select></label>}
      <div className="catalog-form-actions"><button className="catalog-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Submit product"}</button><button type="button" className="catalog-secondary" onClick={resetForm}>Cancel</button></div>
    </form>}

    <section className="catalog-toolbar">
      <input aria-label="Search products" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products, suppliers, categories…"/>
      <select aria-label="Filter department" value={department} onChange={e=>setDepartment(e.target.value)}><option value="all">All departments</option>{DEPARTMENTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
      <button className="catalog-secondary" onClick={load}>Refresh list</button>
      
    </section>
    {!session && <form className="catalog-signin" onSubmit={authenticate}><strong>{authMode === "signup" ? "Create supplier account" : "Supplier sign in"}</strong><input type="email" required autoComplete="email" placeholder="Email address" value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/><input type="password" required minLength="6" autoComplete={authMode === "signup" ? "new-password" : "current-password"} placeholder="Password" value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})}/><button className="catalog-primary" disabled={busy}>{authMode === "signup" ? "Create account" : "Sign in"}</button><button type="button" className="catalog-text-button" onClick={()=>setAuthMode(v=>v==="signup"?"signin":"signup")}>{authMode === "signup" ? "Already registered? Sign in" : "New supplier? Create an account"}</button></form>}
    {notice && <p className="catalog-notice" role="status">{notice}</p>}
    <section className="catalog-results">
      <div className="catalog-results-head"><h2>Published product list</h2><span>{visible.filter(x=>x.status==="published").length} products shown</span></div>
      {visible.filter(x=>x.status==="published" || x.owner_id===session?.user?.id || isAdmin).length===0
        ? <div className="catalog-empty"><h3>No products listed yet</h3><p>Supplier listings will appear here after approval. Sign in to submit the first product.</p></div>
        : <div className="catalog-grid">{visible.filter(x=>x.status==="published" || x.owner_id===session?.user?.id || isAdmin).map(item=><article className="catalog-card" key={item.id}>
          {item.photo_url ? <img src={item.photo_url} alt={item.title} loading="lazy" onError={e=>{e.currentTarget.style.display="none";}}/> : <div className="catalog-photo-placeholder">MEA BOKO</div>}
          <div className="catalog-card-body">
            <div className="catalog-card-top"><span>{item.category}</span><span className={"catalog-state "+item.status}>{item.status.replaceAll("_"," ")}</span></div>
            <h3>{item.title}</h3><p className="catalog-price">{money(item.price,item.currency)} <small>/ {item.unit}</small></p>
            <p className="catalog-price-note">{item.price_status==="confirmed"?"Supplier confirmed":"Indicative price · confirm before ordering"}{item.price_valid_until ? " · Valid until "+item.price_valid_until : ""}</p>
            <p className="catalog-description-text">{item.description || "Supplier details available on inquiry."}</p>
            <div className="catalog-meta"><span>{item.supplier_name || "Verified supplier pending"}</span><span>{item.region || item.origin_country || "Ethiopia"}</span><span>{item.stock_status.replaceAll("_"," ")}</span></div>
            {(item.owner_id===session?.user?.id || isAdmin) && <div className="catalog-card-actions">
              <button className="catalog-secondary" onClick={()=>startEdit(item)}>Edit</button>
              {isAdmin && item.status==="pending" && <><button className="catalog-primary" onClick={()=>review(item,"published")}>Approve</button><button className="catalog-secondary" onClick={()=>review(item,"rejected")}>Reject</button></>}
            </div>}
          </div>
        </article>)}</div>}
    </section>
    <p className="catalog-footnote">Price transparency: currencies are shown as submitted; no automatic exchange-rate conversion is applied. Indicative prices must be reconfirmed with the supplier before a transaction. The independent COFDEE coffee marketplace is not included in this catalogue.</p>
  </div>;
}
