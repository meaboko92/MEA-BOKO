import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./global-marketplace.css";

const fallbackConnectors = [
  { provider_key: "alibaba", display_name: "Alibaba.com", website_url: "https://www.alibaba.com", directions: ["import","export"], connection_status: "application_required", is_enabled: false, public_notes: "Official partner API access and approved scopes are required." },
  { provider_key: "amazon", display_name: "Amazon", website_url: "https://www.amazon.com", directions: ["import"], connection_status: "application_required", is_enabled: false, public_notes: "Use only approved partner or seller APIs; regional eligibility applies." },
  { provider_key: "ebay", display_name: "eBay", website_url: "https://www.ebay.com", directions: ["import","export"], connection_status: "application_required", is_enabled: false, public_notes: "Developer application and API policy approval are required." },
  { provider_key: "made_in_china", display_name: "Made-in-China.com", website_url: "https://www.made-in-china.com", directions: ["import"], connection_status: "planned", is_enabled: false, public_notes: "Supplier discovery and approved external links only until a partnership is confirmed." }
];

const statusLabel = status => ({
  planned: "Planned",
  application_required: "Partner approval required",
  awaiting_credentials: "Awaiting secure credentials",
  connected: "Connected",
  paused: "Paused"
}[status] || "Not connected");

export default function GlobalMarketplaceConnector({ onBack }) {
  const [connectors, setConnectors] = useState(fallbackConnectors);
  const [user, setUser] = useState(null);
  const [direction, setDirection] = useState("import");
  const [form, setForm] = useState({ provider_key: "alibaba", product_name: "", quantity: "", destination_country: "Ethiopia", message: "" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("International connectors are being prepared. No external catalogue is copied until the relevant platform grants approved API or feed access.");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [{ data: authData }, { data, error }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("global_marketplace_connectors")
          .select("id,provider_key,display_name,website_url,directions,connection_status,is_enabled,public_notes")
          .eq("is_visible", true).order("display_name")
      ]);
      if (!active) return;
      setUser(authData?.user || null);
      if (!error && data?.length) setConnectors(data);
      else if (error) setNotice("Showing connector setup information. Database status could not be loaded: " + error.message);
    };
    load();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const available = connectors.filter(item => (item.directions || []).includes(direction));
  const selected = connectors.find(item => item.provider_key === form.provider_key);

  async function submitLead(event) {
    event.preventDefault();
    if (!user) {
      setNotice("Please sign in to MEA BOKO before submitting a sourcing or export inquiry.");
      return;
    }
    if (form.product_name.trim().length < 2) {
      setNotice("Enter a product or commodity name.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("global_trade_leads").insert({
      buyer_user_id: user.id,
      direction,
      connector_id: selected?.id || null,
      product_name: form.product_name.trim(),
      quantity: form.quantity.trim() || null,
      destination_country: form.destination_country.trim() || null,
      message: form.message.trim()
    });
    setBusy(false);
    if (error) {
      setNotice("Inquiry could not be saved: " + error.message);
      return;
    }
    setForm({ provider_key: form.provider_key, product_name: "", quantity: "", destination_country: direction === "import" ? "Ethiopia" : "", message: "" });
    setNotice("Your trade inquiry has been securely submitted to MEA BOKO. The team can review it and contact suitable suppliers or buyers.");
  }

  return <div className="global-market">
    <header className="global-market-top">
      <button type="button" onClick={onBack}>← Back</button>
      <span>MEA BOKO · GLOBAL TRADE CONNECTOR</span>
      <a href="https://github.com/meaboko92/MEA-BOKO" target="_blank" rel="noreferrer">PROJECT ↗</a>
    </header>
    <main className="global-market-main">
      <section className="global-market-hero">
        <p className="global-market-kicker">ETHIOPIA ↔ THE WORLD</p>
        <h1>One marketplace.<br/><em>Two-way global trade.</em></h1>
        <p>Connect Ethiopian buyers with international suppliers, and help international buyers discover Ethiopian products through approved supplier and marketplace connections.</p>
        <div className="global-market-pills"><span>Import to Ethiopia</span><span>Export from Ethiopia</span><span>Central AI coordinated</span></div>
      </section>

      <section className="global-market-directions">
        <button type="button" className={direction === "import" ? "active" : ""} onClick={() => { setDirection("import"); setForm(v => ({ ...v, destination_country: "Ethiopia" })); }}>
          <strong>IMPORT TO ETHIOPIA</strong><small>Source products and manufacturers abroad</small>
        </button>
        <button type="button" className={direction === "export" ? "active" : ""} onClick={() => { setDirection("export"); setForm(v => ({ ...v, destination_country: "" })); }}>
          <strong>EXPORT FROM ETHIOPIA</strong><small>Connect Ethiopian suppliers to global buyers</small>
        </button>
      </section>

      <section className="global-market-section">
        <div className="global-market-heading"><div><p className="global-market-kicker">PARTNER DIRECTORY</p><h2>International platforms</h2></div><span>{connectors.length} connectors</span></div>
        <div className="global-market-grid">
          {available.map(item => <article className="global-market-card" key={item.provider_key}>
            <div className="global-market-card-top"><span className="global-market-icon">◎</span><span className={item.connection_status === "connected" && item.is_enabled ? "global-market-status connected" : "global-market-status"}>{statusLabel(item.connection_status)}</span></div>
            <h3>{item.display_name}</h3>
            <p>{item.public_notes}</p>
            <div className="global-market-card-actions"><a href={item.website_url} target="_blank" rel="noreferrer">OPEN OFFICIAL PLATFORM ↗</a><span>{item.is_enabled ? "API enabled" : "External listing / application phase"}</span></div>
          </article>)}
        </div>
      </section>

      <section className="global-market-request">
        <div><p className="global-market-kicker">TRADE DESK</p><h2>Submit a trade inquiry</h2><p>{direction === "import" ? "Tell MEA BOKO what you want to source from international suppliers." : "Tell MEA BOKO which Ethiopian product you want to offer to international buyers."}</p></div>
        <form onSubmit={submitLead}>
          <label>Platform preference<select value={form.provider_key} onChange={e => setForm(v => ({ ...v, provider_key: e.target.value }))}>{available.map(item => <option key={item.provider_key} value={item.provider_key}>{item.display_name}</option>)}</select></label>
          <label>{direction === "import" ? "Product to import" : "Ethiopian product to export"}<input required maxLength="160" value={form.product_name} onChange={e => setForm(v => ({ ...v, product_name: e.target.value }))} placeholder={direction === "import" ? "e.g. agricultural machinery" : "e.g. Ethiopian sesame or leather goods"}/></label>
          <div className="global-market-form-row"><label>Quantity / volume<input maxLength="100" value={form.quantity} onChange={e => setForm(v => ({ ...v, quantity: e.target.value }))} placeholder="e.g. 1 container / 500 units"/></label><label>{direction === "import" ? "Delivery country" : "Target buyer country"}<input maxLength="100" value={form.destination_country} onChange={e => setForm(v => ({ ...v, destination_country: e.target.value }))} placeholder={direction === "import" ? "Ethiopia" : "e.g. UAE, Germany"}/></label></div>
          <label>Additional details<textarea rows="4" maxLength="2000" value={form.message} onChange={e => setForm(v => ({ ...v, message: e.target.value }))} placeholder="Specifications, quality, budget range, packaging or shipping requirements"/></label>
          <button type="submit" disabled={busy}>{busy ? "Submitting…" : "SUBMIT TRADE INQUIRY"}</button>
          {!user && <small className="global-market-auth-note">Sign in to your existing MEA BOKO account to submit an inquiry.</small>}
        </form>
      </section>

      <section className="global-market-guardrail"><strong>API and data protection</strong><p>Connector cards do not mean a partner API is already connected. MEA BOKO will only synchronize catalogue, supplier, or order data after official developer approval, permitted scopes, and secure server-side credentials are in place. No password, API key, or supplier secret belongs in this page.</p></section>
      <p className="global-market-notice" role="status">{notice}</p>
    </main>
  </div>;
}
