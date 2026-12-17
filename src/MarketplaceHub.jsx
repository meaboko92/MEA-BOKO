import React, { useMemo, useState } from "react";
import "./marketplace-hub.css";

const starterApps = [
  { id: "local-market", name: "MEA BOKO Local Market", url: "#sell-rent", category: "Local marketplace", description: "Buy, sell and rent goods, property, vehicles and equipment in Ethiopia.", internal: true },
  { id: "global-trade", name: "MEA BOKO International Trade", url: "https://github.com/meaboko92/MEA-BOKO", category: "Import & export", description: "International buyer, supplier, importer and exporter discovery.", internal: false },
  { id: "equipment", name: "MEA BOKO Equipment Market", url: "#construction-equipment", category: "Machinery & equipment", description: "Construction machinery, excavators and equipment listings.", internal: true },
  { id: "coffee", name: "MEA BOKO Coffee Ethiopia", url: "https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/#marketplace", category: "Specialist marketplace", description: "Independent Ethiopian coffee marketplace.", internal: false }
];

export default function MarketplaceHub({ onBack }) {
  const [apps, setApps] = useState(() => {
    try { return [...starterApps, ...JSON.parse(localStorage.getItem("mea-boko-mini-apps") || "[]")]; }
    catch { return starterApps; }
  });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", category: "Business service", description: "" });
  const [notice, setNotice] = useState("Add links to your existing mini-apps here. External apps remain hosted in their own projects.");

  const categories = useMemo(() => ["All", ...new Set(apps.map(app => app.category))], [apps]);
  const visible = apps.filter(app => (category === "All" || app.category === category) &&
    (app.name + " " + app.category + " " + app.description).toLowerCase().includes(query.trim().toLowerCase()));

  function addApp(event) {
    event.preventDefault();
    const trimmed = { ...form, name: form.name.trim(), url: form.url.trim(), description: form.description.trim(), id: "custom-" + Date.now(), internal: false };
    if (!trimmed.name || !/^https?:\/\//i.test(trimmed.url)) {
      setNotice("Enter an app name and a full link beginning with https:// or http://.");
      return;
    }
    const custom = [...apps.filter(app => app.id.startsWith("custom-")), trimmed];
    try { localStorage.setItem("mea-boko-mini-apps", JSON.stringify(custom)); } catch {}
    setApps([...starterApps, ...custom]);
    setForm({ name: "", url: "", category: "Business service", description: "" });
    setShowForm(false);
    setNotice("Mini-app link saved on this device. It has not been imported or merged into the linked app.");
  }

  return <div className="market-hub">
    <header className="market-hub-top"><button onClick={onBack}>← Back to MEA BOKO</button><span>MEA BOKO SUPER APP</span></header>
    <main className="market-hub-main">
      <section className="market-hub-hero">
        <p className="market-hub-kicker">ONE MARKETPLACE · MANY CONNECTED APPS</p>
        <h1>MEA BOKO <em>MARKETPLACE</em></h1>
        <p>One entry point for Ethiopia's local market, international trade, machinery and connected mini-apps.</p>
        <div className="market-hub-actions"><a href="#sell-rent">Open Local Buy / Sell / Rent</a><a href="#construction-equipment">Open Equipment Market</a></div>
      </section>
      <section className="market-hub-tools">
        <div><p className="market-hub-kicker">APP DIRECTORY</p><h2>Your connected marketplace apps</h2></div>
        <button onClick={() => setShowForm(!showForm)}>{showForm ? "Close form" : "+ Add mini-app link"}</button>
      </section>
      {showForm && <form className="market-app-form" onSubmit={addApp}>
        <label>App name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Example: MEA BOKO Logistics"/></label>
        <label>App link<input required type="url" value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://your-app.example"/></label>
        <label>Category<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Business service"/></label>
        <label>Description<input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What this app does"/></label>
        <button type="submit">Save app link</button>
      </form>}
      <div className="market-hub-search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search apps, services or categories…"/><span>{visible.length} apps</span></div>
      <nav className="market-hub-filters">{categories.map(item=><button className={category===item?"active":""} key={item} onClick={()=>setCategory(item)}>{item}</button>)}</nav>
      <div className="market-app-grid">{visible.map(app=><article className="market-app-card" key={app.id}>
        <div className="market-app-card-top"><span>MB</span><small>{app.category}</small></div>
        <h3>{app.name}</h3><p>{app.description}</p>
        <a href={app.url} target={app.internal ? undefined : "_blank"} rel={app.internal ? undefined : "noreferrer"}>{app.internal ? "OPEN MODULE" : "OPEN APP LINK"} ↗</a>
      </article>)}</div>
      {!visible.length && <p className="market-hub-empty">No apps match this search.</p>}
      <p className="market-hub-notice">{notice}</p>
      <section className="market-hub-note"><strong>Integration note</strong><p>This first directory stores custom links in this browser. It does not copy external app source code, databases, user accounts or payment systems. Full integrations require each app's authorized API or backend connection.</p></section>
    </main>
  </div>;
}
