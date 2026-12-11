import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import GlobalServiceFinder from "./GlobalServiceFinder.jsx";
import SellRent from "./SellRent.jsx";
import "./styles.css";

const modules = [
  ["MEA GEBERE", "Small farmers, agricultural products and finance discovery", "Agriculture"],
  ["MEA BOKO MARKET", "Buy, sell and discover business opportunities", "Commerce"],
  ["MEA RIDE", "Mobility, delivery and logistics services", "Transport"],
  ["MEA JOBS", "Job discovery and recruitment", "Careers"],
  ["MEA LEARN", "Training, export education and skills", "Education"],
  ["MEAGRAM", "Professional networking and community", "Social"],
  ["MEAPAY", "Payment service integrations", "Finance"],
  ["MEA SELL & RENT", "Property, vehicles and equipment listings", "Marketplace"],
  ["MEA MINING", "Mining opportunities and industry directory", "Industry"],
  ["MEA CREATOR", "Creator, podcast and promotion tools", "Media"],
  ["MEA BOKO COFFEE", "Independent COFDEE coffee marketplace", "Independent"]
];


function CentralAssistant() {
  const endpoint = import.meta.env.VITE_MEABOKO_AI_WEBHOOK_URL;
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conversationId] = useState(() => `web-${Date.now()}`);

  async function sendMessage(event) {
    event.preventDefault();
    const clean = message.trim();
    if (!clean || busy) return;
    if (!endpoint) {
      setError("The AI connection is being configured. Please try again later.");
      return;
    }
    setBusy(true); setError(""); setReply("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, channel: "super-app", conversation_id: conversationId, user_name: "website-visitor" })
      });
      if (!response.ok) throw new Error("The assistant is temporarily unavailable.");
      const data = await response.json();
      setReply(data.response || data.reply || "I received your request, but no reply text was returned.");
      setMessage("");
    } catch (err) {
      setError(err.message || "Could not reach MEA BOKO AI. Please try again.");
    } finally { setBusy(false); }
  }

  return <section className="central-assistant" aria-labelledby="central-ai-title">
    <div className="assistant-heading"><div><p className="eyebrow">MEA BOKO SUPER AI</p><h2 id="central-ai-title">Ask the central assistant</h2><p>Get help finding the right MEA BOKO department or understanding our services.</p></div><span className="assistant-live">AI ASSISTANT</span></div>
    <form className="assistant-form" onSubmit={sendMessage}>
      <label className="sr-only" htmlFor="assistant-message">Your message</label>
      <textarea id="assistant-message" value={message} onChange={e => setMessage(e.target.value)} placeholder="How can MEA BOKO help you?" rows="3" maxLength="2000" />
      <button type="submit" disabled={busy || !message.trim()}>{busy ? "Connecting…" : "Send message"}</button>
    </form>
    {error && <p className="assistant-error" role="alert">{error}</p>}
    {reply && <div className="assistant-reply" role="status"><strong>MEA BOKO AI</strong><p>{reply}</p></div>}
    <p className="assistant-note">Do not enter passwords, payment details or private credentials.</p>
  </section>;
}

function App() {
  const [sellRent, setSellRent] = useState(window.location.hash === "#sell-rent");
  useEffect(() => {
    const syncRoute = () => setSellRent(window.location.hash === "#sell-rent");
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);
  if (sellRent) return <SellRent onBack={() => { window.location.hash = "modules"; setSellRent(false); }} />;

  return <div className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">MB</span><span>MEA BOKO<small>SUPER APP</small></span></a>
      <span className="status"><i /> FOUNDATION PHASE</span>
    </header>
    <main>
      <section className="hero">
        <p className="eyebrow">ONE PLATFORM · MANY SERVICES</p>
        <h1>Business, services<br/><em>connected.</em></h1>
        <p className="intro">A unified digital platform built in Ethiopia, designed to connect businesses, communities and services locally and globally.</p>
        <div className="hero-actions"><a className="primary" href="#modules">Explore modules</a><a className="secondary" href="https://github.com/meaboko92/MEA-BOKO">GitHub repository ↗</a></div>
      </section>
      <section className="ai-panel">
        <div className="ai-icon">✦</div><div><p className="eyebrow">CENTRAL INTELLIGENCE</p><h2>MEA BOKO SUPER AI</h2><p>One central AI coordinating specialist agents across the platform, with coffee kept independent.</p></div>
        <span className="tag">CONNECTING</span>
      </section>
      <CentralAssistant />
      <section id="modules" className="modules">
        <div className="section-heading"><div><p className="eyebrow">THE ECOSYSTEM</p><h2>Platform modules</h2></div><span>11 starter modules</span></div>
        <div className="module-grid">{modules.map(([name, desc, type], i) => <article className="module" key={name}>
          <div className="module-top"><span className="module-num">{String(i+1).padStart(2,"0")}</span><span className="module-type">{type}</span></div>
          <h3>{name}</h3><p>{desc}</p>
          {name === "MEA SELL & RENT" ? <a className="module-open" href="#sell-rent">OPEN MARKETPLACE →</a> : <span className="module-foot">FOUNDATION DIRECTORY <b>↗</b></span>}
        </article>)}</div>
      </section>
      <GlobalServiceFinder />
      <section className="boundary"><strong>Independent coffee system</strong><p>COFDEE / MEA BOKO Coffee Ethiopia remains a separate application, repository and database. This app only lists it as an independent module; it does not merge or modify that system.</p></section>
    </main>
    <footer><span>© {new Date().getFullYear()} MEA BOKO</span><span>ETHIOPIA FIRST · BUILT FOR GLOBAL REACH</span></footer>
  </div>;
}

if ("serviceWorker" in navigator && import.meta.env.PROD) { window.addEventListener("load", () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})); }

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
