import React, { useMemo, useState } from "react";
import "./sell-rent.css";

const categories = ["All", "Property", "Vehicles", "Heavy machinery", "Transport", "Household", "Business"];
const seed = [
  { id: "demo-1", title: "Modern 3-bedroom house", category: "Property", mode: "Rent", price: 45000, unit: "month", city: "Addis Ababa", description: "Bright family home with parking and secure access.", phone: "", image: "home" },
  { id: "demo-2", title: "Toyota pickup — 2022", category: "Vehicles", mode: "Sale", price: 2850000, unit: "", city: "Adama", description: "Well-maintained pickup. Contact owner for details.", phone: "", image: "car" },
  { id: "demo-3", title: "Wheel loader", category: "Heavy machinery", mode: "Lease", price: 12000, unit: "day", city: "Hawassa", description: "Equipment leasing inquiry. Availability to be confirmed.", phone: "", image: "machine" },
  { id: "demo-4", title: "Commercial shop space", category: "Business", mode: "Rent", price: 32000, unit: "month", city: "Bishoftu", description: "Street-facing commercial space.", phone: "", image: "shop" }
];
const money = n => new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 }).format(Number(n) || 0);

export default function SellRent({ onBack }) {
  const [listings, setListings] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mea-sell-rent-listings") || "null") || seed; }
    catch { return seed; }
  });
  const [category, setCategory] = useState("All");
  const [mode, setMode] = useState("All");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ title: "", category: "Property", mode: "Sale", price: "", unit: "", city: "Addis Ababa", description: "", phone: "" });
  const filtered = useMemo(() => listings.filter(item =>
    (category === "All" || item.category === category) &&
    (mode === "All" || item.mode === mode) &&
    (item.title + " " + item.city + " " + item.description).toLowerCase().includes(query.toLowerCase())
  ), [listings, category, mode, query]);

  function saveListing(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.price || !form.city.trim()) return;
    const next = [{ ...form, id: "local-" + Date.now(), price: Number(form.price), image: "new" }, ...listings];
    setListings(next);
    try { localStorage.setItem("mea-sell-rent-listings", JSON.stringify(next)); } catch {}
    setShowForm(false);
    setForm({ title: "", category: "Property", mode: "Sale", price: "", unit: "", city: "Addis Ababa", description: "", phone: "" });
    setNotice("Listing saved on this device. Connect the MEA BOKO database to publish it to all users.");
  }
  function askAbout(item) {
    const text = "Hello, I am interested in: " + item.title + " (" + item.mode + ") in " + item.city + ". Please share availability and details.";
    if (item.phone) window.open("https://wa.me/" + item.phone.replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
    else { navigator.clipboard?.writeText(text); setNotice("Inquiry message copied. Seller contact details have not been configured for this listing."); }
  }

  return <div className="sr-app">
    <header className="sr-top"><button className="sr-back" onClick={onBack}>← MEA BOKO</button><div className="sr-logo">MEA BOKO <span>SELL & RENT</span></div><button className="sr-post" onClick={() => setShowForm(true)}>＋ Post listing</button></header>
    <section className="sr-hero"><div className="sr-kicker">ETHIOPIA'S CONNECTED MARKETPLACE</div><h1>Find it. Own it.<br/><em>Rent it.</em></h1><p>Discover property, vehicles, machinery and business assets across Ethiopia.</p><div className="sr-search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, property or city..." aria-label="Search listings"/></div><div className="sr-hero-actions"><button onClick={() => {setMode("Sale"); document.getElementById("sr-listings")?.scrollIntoView({behavior:"smooth"});}}>Buy & sell</button><button onClick={() => {setMode("Rent"); document.getElementById("sr-listings")?.scrollIntoView({behavior:"smooth"});}}>Find rentals</button><button onClick={() => {setMode("Lease"); document.getElementById("sr-listings")?.scrollIntoView({behavior:"smooth"});}}>Lease equipment</button></div></section>
    <section className="sr-cats"><div className="sr-section-title"><div><small>EXPLORE</small><h2>Browse categories</h2></div><span>{listings.length} listings shown on this device</span></div><div className="sr-cat-row">{categories.map(c => <button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div></section>
    <section id="sr-listings" className="sr-listings"><div className="sr-demo-banner">PREVIEW MODE · Sample listings only. Public listings and cross-device posting activate after the dedicated MEA BOKO database is connected.</div><div className="sr-section-title"><div><small>MARKETPLACE</small><h2>Latest listings</h2></div><select value={mode} onChange={e=>setMode(e.target.value)} aria-label="Filter by transaction"><option>All</option><option>Sale</option><option>Rent</option><option>Lease</option></select></div>
      {notice && <div className="sr-notice" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
      {filtered.length ? <div className="sr-grid">{filtered.map(item=><article className="sr-card" key={item.id}><div className={"sr-photo " + item.image}><span>{item.category}</span><b>{item.mode}</b></div><div className="sr-card-body"><div className="sr-location">⌖ {item.city}</div><h3>{item.title}</h3><p>{item.description}</p><div className="sr-price"><strong>ETB {money(item.price)}</strong>{item.unit && <span> / {item.unit}</span>}</div><button className="sr-inquire" onClick={()=>askAbout(item)}>Contact / inquire ↗</button></div></article>)}</div> : <div className="sr-empty"><h3>No matching listings yet</h3><p>Try another category or search term, or post the first listing.</p><button onClick={()=>setShowForm(true)}>Post a listing</button></div>}
    </section>
    <section className="sr-trust"><div><b>Local discovery</b><p>Search by city and category throughout Ethiopia.</p></div><div><b>Clear inquiries</b><p>Contact the advertiser before making a decision.</p></div><div><b>Safer marketplace</b><p>Meet safely and verify ownership, documents and terms before payment.</p></div></section>
    <footer className="sr-footer"><b>MEA BOKO SELL & RENT</b><span>Independent marketplace module · Ethiopia</span></footer>
    {showForm && <div className="sr-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false);}}><form className="sr-form" onSubmit={saveListing}><div className="sr-form-head"><div><small>ADVERTISE AN ITEM</small><h2>Post a listing</h2></div><button type="button" onClick={()=>setShowForm(false)}>×</button></div><label>Listing title<input required maxLength="90" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. 2-bedroom apartment"/></label><div className="sr-form-grid"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Offer type<select value={form.mode} onChange={e=>setForm({...form,mode:e.target.value})}><option>Sale</option><option>Rent</option><option>Lease</option></select></label></div><div className="sr-form-grid"><label>Price (ETB)<input required type="number" min="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="Price"/></label><label>Price period<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}><option value="">One-time</option><option value="day">Per day</option><option value="week">Per week</option><option value="month">Per month</option></select></label></div><label>City / location<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="City, region"/></label><label>Seller phone (optional)<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Country code + number"/></label><label>Description<textarea rows="3" maxLength="500" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe condition, availability and important details"/></label><p className="sr-form-note">Demo mode: this saves only in this browser. Public posting requires account verification and the shared MEA BOKO database.</p><button className="sr-submit" type="submit">Save listing</button></form></div>}
  </div>;
}
