import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./marketplace-hub.css";
import GoogleMapsExplorer from "./GoogleMapsExplorer.jsx";

const starterApps = [
  { id: "local-market", name: "MEA BOKO Local Market", url: "#sell-rent", category: "Local marketplace", description: "Buy, sell and rent approved goods, property, vehicles and services.", internal: true },
  { id: "equipment-market", name: "MEA BOKO Equipment Market", url: "#construction-equipment", category: "Machinery & equipment", description: "Construction machinery and equipment listings inside MEA BOKO.", internal: true },
  { id: "coffee-ethiopia", name: "MEA BOKO Coffee Ethiopia", url: "https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/#marketplace", category: "Specialist marketplace", description: "Independent Ethiopian coffee marketplace with its own app and database.", internal: false }
];

const fromRow = row => ({ ...row, internal: row.url.startsWith("#"), source: "database" });
const slugify = value => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 78);

export default function MarketplaceHub({ onBack }) {
  const [apps, setApps] = useState(starterApps);
  const [legacyApps, setLegacyApps] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [session, setSession] = useState(null);
  const [auth, setAuth] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [embeddedApp, setEmbeddedApp] = useState(null);
  const [notice, setNotice] = useState("Directory links are shared across devices. Only trusted MEA BOKO administrators can change the central directory.");
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", category: "Business service", description: "" });
  const isAdmin = session?.user?.app_metadata?.role === "admin";

  async function loadApps() {
    const { data, error } = await supabase.from("marketplace_mini_apps")
      .select("id,slug,name,url,category,description,is_active,sort_order")
      .order("sort_order", { ascending: true }).order("name", { ascending: true });
    if (error) {
      setNotice("Shared directory could not be loaded: " + error.message + ". Showing the built-in links.");
      setApps(starterApps);
      return;
    }
    setApps((data || []).filter(row => row.is_active).map(fromRow));
  }

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [{ data: sessionData }, { data, error }] = await Promise.all([
        supabase.auth.getSession(),
        supabase.from("marketplace_mini_apps").select("id,slug,name,url,category,description,is_active,sort_order").order("sort_order").order("name")
      ]);
      if (!active) return;
      setSession(sessionData.session || null);
      if (error) {
        setNotice("Shared directory could not be loaded: " + error.message + ". Showing the built-in links.");
        setApps(starterApps);
      } else {
        setApps((data || []).filter(row => row.is_active).map(fromRow));
      }
    };
    load();
    try {
      const saved = JSON.parse(localStorage.getItem("mea-boko-mini-apps") || "[]");
      if (Array.isArray(saved)) setLegacyApps(saved.map(app => ({ ...app, source: "device" })));
    } catch {}
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user?.app_metadata?.role !== "admin") {
        setShowForm(false);
        setShowLogin(false);
      }
    });
    const channel = supabase.channel("marketplace-mini-apps")
      .on("postgres_changes", { event: "*", schema: "public", table: "marketplace_mini_apps" }, () => loadApps())
      .subscribe();
    return () => {
      active = false;
      authListener.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

  const allApps = [...apps, ...legacyApps.filter(old => !apps.some(app => app.url === old.url))];
  const categories = useMemo(() => ["All", ...new Set(allApps.map(app => app.category || "Other"))], [apps, legacyApps]);
  const visible = allApps.filter(app => (category === "All" || app.category === category) &&
    (app.name + " " + app.category + " " + app.description).toLowerCase().includes(query.trim().toLowerCase()));

  async function sendMarketplaceAI(event) {
    event.preventDefault();
    const message = aiInput.trim();
    if (!message || aiBusy) return;
    setAiBusy(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        setNotice("Sign in to your MEA BOKO account before using Marketplace AI.");
        setShowLogin(true);
        return;
      }
      setAiInput("");
      setAiMessages(items => [...items, { role: "user", content: message }]);
      const response = await fetch("https://mea-boko-marketplace-ai-proxy.meabokocom.workers.dev/v1/dispatch", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + accessToken },
        body: JSON.stringify({ agent: "marketplace", message })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || result.message || "Marketplace AI request failed (" + response.status + ").");
      const reply = result.reply || result.output || result.message || result.response || "The AI service returned no readable reply.";
      setAiMessages(items => [...items, { role: "assistant", content: String(reply) }]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Please try again.";
      setAiMessages(items => [...items, { role: "assistant", content: "Marketplace AI is not available right now: " + detail }]);
    } finally {
      setAiBusy(false);
    }
  }

  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email: auth.email.trim(), password: auth.password });
    setBusy(false);
    if (error) return setNotice("Admin sign-in failed: " + error.message);
    if (data.user?.app_metadata?.role !== "admin") {
      await supabase.auth.signOut();
      return setNotice("This account does not have the trusted administrator role.");
    }
    setSession(data.session);
    setShowLogin(false);
    setNotice("Administrator access verified.");
  }

  async function addApp(event) {
    event.preventDefault();
    if (!isAdmin) return setNotice("Sign in with a trusted administrator account to manage the directory.");
    const name = form.name.trim();
    const url = form.url.trim();
    const slug = slugify(name);
    if (name.length < 2 || !slug || !/^(https?:\/\/|#)/i.test(url)) {
      return setNotice("Enter an app name and a valid https:// link or internal #route.");
    }
    setBusy(true);
    const { error } = await supabase.from("marketplace_mini_apps").insert({
      slug, name, url, category: form.category.trim() || "Business service",
      description: form.description.trim(), created_by: session.user.id
    });
    setBusy(false);
    if (error) return setNotice("Could not save app: " + error.message);
    setForm({ name: "", url: "", category: "Business service", description: "" });
    setShowForm(false);
    setNotice("Mini-app added to the shared MEA BOKO directory.");
    await loadApps();
  }

  async function removeApp(app) {
    if (!isAdmin || app.source !== "database") return;
    if (!window.confirm("Remove this mini-app link from the shared directory?")) return;
    setBusy(true);
    const { error } = await supabase.from("marketplace_mini_apps").delete().eq("id", app.id);
    setBusy(false);
    if (error) return setNotice("Could not remove app: " + error.message);
    setNotice("Mini-app link removed from the shared directory.");
    await loadApps();
  }

  return <div className="market-hub">
    <header className="market-hub-top"><button onClick={onBack}>← Back to MEA BOKO</button><span>MEA BOKO SUPER APP</span><button className="market-admin-entry" onClick={() => isAdmin ? supabase.auth.signOut() : setShowLogin(!showLogin)}>{isAdmin ? "Admin sign out" : "Admin sign in"}</button></header>
    <main className="market-hub-main">
      <section className="market-hub-hero">
        <p className="market-hub-kicker">ONE MARKETPLACE · MANY CONNECTED APPS</p>
        <h1>MEA BOKO <em>MARKETPLACE</em></h1>
        <p>One entry point for Ethiopia's local market, international trade, machinery and connected mini-apps.</p>
        <div className="market-hub-actions"><a href="#sell-rent">Open Local Buy / Sell / Rent</a><a href="#construction-equipment">Open Equipment Market</a></div>
      </section>

      <section className="market-hub-tools market-central-ai" aria-label="Central AI marketplace coordination">
        <div>
          <p className="market-hub-kicker">MEA BOKO SUPER CENTRAL AI</p>
          <h2>Marketplace operations, coordinated</h2>
          <p>Open the Central AI command hub for marketplace support, trade coordination and connected specialist departments. Existing listing, account and approval workflows remain in their own modules.</p>
        </div>
        <div className="market-hub-actions">
          <a href="#central-ai">Open Central AI command hub ↗</a>
          <a href="#sell-rent">Manage Buy / Sell / Rent ↗</a>
          <a href="#construction-equipment">Open Equipment Market ↗</a>
        </div>
      </section>

      <section className="marketplace-ai-chat" aria-label="Marketplace AI assistant">
        <div className="marketplace-ai-heading">
          <div><p className="market-hub-kicker">SECURE CENTRAL AI CONNECTION</p><h2>Ask MEA BOKO Marketplace AI</h2><p>Get help with marketplace navigation, trade enquiries and finding the right MEA BOKO department.</p></div>
          <span className="marketplace-ai-status">Account sign-in required</span>
        </div>
        <div className="marketplace-ai-transcript" aria-live="polite">
          {aiMessages.length === 0 ? <p className="marketplace-ai-empty">Example: “Which marketplace section should I use to list construction equipment?”</p> : aiMessages.map((item, index) => <div className={"marketplace-ai-message " + item.role} key={index}><strong>{item.role === "user" ? "You" : "MEA BOKO AI"}</strong><p>{item.content}</p></div>)}
          {aiBusy && <p className="marketplace-ai-loading">Central AI is preparing a response…</p>}
        </div>
        <form className="marketplace-ai-form" onSubmit={sendMarketplaceAI}>
          <input value={aiInput} onChange={event => setAiInput(event.target.value)} maxLength={8000} placeholder="Ask a marketplace question…" aria-label="Message Marketplace AI" disabled={aiBusy}/>
          <button type="submit" disabled={aiBusy || !aiInput.trim()}>{aiBusy ? "Sending…" : "Ask AI"}</button>
        </form>
        {!session && <p className="marketplace-ai-login-hint">Sign in with your existing MEA BOKO account to use the assistant.</p>}
      </section>

      <GoogleMapsExplorer />

      {showLogin && !isAdmin && <form className="market-admin-panel" onSubmit={signIn}>
        <strong>Administrator sign in</strong>
        <p>Use the existing MEA BOKO account with trusted admin access.</p>
        <label>Email<input type="email" autoComplete="username" required value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })}/></label>
        <label>Password<input type="password" autoComplete="current-password" required value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })}/></label>
        <button type="submit" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button>
      </form>}

      <section className="market-hub-tools">
        <div><p className="market-hub-kicker">APP DIRECTORY</p><h2>Your connected marketplace apps</h2></div>
        {isAdmin && <button onClick={() => setShowForm(!showForm)}>{showForm ? "Close form" : "+ Add mini-app link"}</button>}
      </section>
      {showForm && isAdmin && <form className="market-app-form" onSubmit={addApp}>
        <label>App name<input required maxLength="100" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Example: MEA BOKO Logistics"/></label>
        <label>App link<input required value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://your-app.example or #route"/></label>
        <label>Category<input maxLength="60" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Business service"/></label>
        <label>Description<input maxLength="500" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What this app does"/></label>
        <button type="submit" disabled={busy}>{busy ? "Saving…" : "Save app link"}</button>
      </form>}
      <div className="market-hub-search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search apps, services or categories…"/><span>{visible.length} apps</span></div>
      <nav className="market-hub-filters">{categories.map(item=><button className={category===item?"active":""} key={item} onClick={()=>setCategory(item)}>{item}</button>)}</nav>
      {embeddedApp && <section className="market-embedded-app" aria-label="Embedded mini-app">
        <div className="market-embedded-app-head"><div><p className="market-hub-kicker">CONNECTED MINI-APP</p><h2>{embeddedApp.name}</h2></div><div className="market-embedded-app-actions"><a href={embeddedApp.url} target="_blank" rel="noreferrer">Open in new tab ↗</a><button type="button" onClick={() => setEmbeddedApp(null)}>Close</button></div></div>
        <p className="market-embedded-help">If the app does not appear here, its hosting security settings may prevent embedding. Use “Open in new tab” to access the full app.</p>
        <iframe className="market-embedded-frame" src={embeddedApp.url} title={embeddedApp.name} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="fullscreen; clipboard-read; clipboard-write" allowFullScreen />
      </section>}
      <div className="market-app-grid">{visible.map(app=><article className="market-app-card" key={app.id}>
        <div className="market-app-card-top"><span>MB</span><small>{app.category}</small></div>
        <h3>{app.name}</h3><p>{app.description}</p>
        <div className="market-app-card-actions">{app.internal ? <a href={app.url}>OPEN MODULE ↗</a> : <><button type="button" className="market-embed-launch" onClick={() => { setEmbeddedApp(app); window.scrollTo({ top: 0, behavior: "smooth" }); }}>OPEN INSIDE MARKETPLACE</button><a href={app.url} target="_blank" rel="noreferrer">OPEN FULL APP ↗</a></>}
          {isAdmin && app.source === "database" && <button onClick={() => removeApp(app)} disabled={busy}>Remove</button>}
          {app.source === "device" && <small>Saved on this device only</small>}
        </div>
      </article>)}</div>
      {!visible.length && <p className="market-hub-empty">No apps match this search.</p>}
      <p className="market-hub-notice">{notice}</p>
      <section className="market-hub-note"><strong>Integration note</strong><p>The shared directory synchronizes app names and links across devices. It links to external apps; it does not copy their source code, databases, user accounts or payment systems. Existing device-only links remain visible on the device where they were saved.</p></section>
    </main>
  </div>;
}
