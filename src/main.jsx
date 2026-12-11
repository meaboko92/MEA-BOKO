import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const modules = [
  { name: "MEAPODCAST", desc: "Audio and video podcasts, interviews, creator channels and sponsorships.", type: "Media", status: "Core", icon: "◉" },
  { name: "MEA PRODUCT PROMOTION", desc: "Promote products, services, brands and campaigns across local and global markets.", type: "Marketing", status: "Core", icon: "✦" },
  { name: "MEA TELEPHONE DATABASE", desc: "Consent-based business contacts, company listings and supplier directories.", type: "Directory", status: "Core", icon: "☎" },
  { name: "MEA TV", desc: "Video channels, business programmes and broadcast-ready content.", type: "Media", status: "Planned", icon: "▣" },
  { name: "MEA RADIO", desc: "Audio channels, interviews, programmes and streaming-ready radio.", type: "Media", status: "Planned", icon: "◖" },
  { name: "MEA ADS AI", desc: "Assisted ad copy, campaign concepts and creative production workflows.", type: "Marketing", status: "Planned", icon: "✧" },
  { name: "MEA INFLUENCER", desc: "Creator profiles, brand partnerships and campaign collaboration.", type: "Marketing", status: "Planned", icon: "◎" },
  { name: "MEA BILLBOARD", desc: "Digital advertising placements and sponsored business showcases.", type: "Marketing", status: "Planned", icon: "▤" },
  { name: "MEA MARKETING AI", desc: "Campaign planning, audience insights and performance assistance.", type: "Marketing", status: "Planned", icon: "⌁" },
  { name: "MEA BUSINESS DIRECTORY", desc: "Discover businesses by country, city, industry and service.", type: "Directory", status: "Planned", icon: "⌕" },
  { name: "MEA BRAND STUDIO", desc: "Create brand kits, promotional artwork, posters and campaign assets.", type: "Creative", status: "Planned", icon: "✎" },
  { name: "MEA ANALYTICS", desc: "Campaign views, clicks, enquiries and business performance reporting.", type: "Business", status: "Planned", icon: "▥" },
  { name: "MEA AFFILIATE", desc: "Referral links, partner attribution and commission reporting.", type: "Business", status: "Planned", icon: "⛓" },
  { name: "MEA GEBERE", desc: "Small farmers, agricultural products and finance discovery.", type: "Agriculture", status: "Existing plan", icon: "⌂" },
  { name: "MEA BOKO MARKET", desc: "Buy, sell and discover business opportunities.", type: "Commerce", status: "Existing plan", icon: "◇" },
  { name: "MEA RIDE", desc: "Mobility, delivery and logistics services.", type: "Transport", status: "Existing plan", icon: "➜" },
  { name: "MEA JOBS", desc: "Job discovery and recruitment.", type: "Careers", status: "Existing plan", icon: "▣" },
  { name: "MEA LEARN", desc: "Training, export education and skills.", type: "Education", status: "Existing plan", icon: "⌘" },
  { name: "MEAGRAM", desc: "Professional networking and community.", type: "Social", status: "Existing plan", icon: "◌" },
  { name: "MEAPAY", desc: "Payment service integrations.", type: "Finance", status: "Existing plan", icon: "₿" },
  { name: "MEA SELL & RENT", desc: "Property, vehicles and equipment listings.", type: "Marketplace", status: "Existing plan", icon: "⌂" },
  { name: "MEA MINING", desc: "Mining opportunities and industry directory.", type: "Industry", status: "Existing plan", icon: "◆" },
  { name: "MEA BOKO COFFEE / COFDEE", desc: "Independent coffee marketplace, with its own repository and database.", type: "Independent", status: "Separate system", icon: "☕" }
];

const filters = ["All", "Media", "Marketing", "Directory", "Creative", "Business"];

function App() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const visibleModules = useMemo(() => modules.filter((m) =>
    (filter === "All" || m.type === filter) &&
    (m.name + " " + m.desc).toLowerCase().includes(query.toLowerCase())
  ), [filter, query]);

  return <div className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">MB</span><span>MEA BOKO<small>SUPER APP</small></span></a>
      <span className="status"><i /> FOUNDATION IN DEVELOPMENT</span>
    </header>
    <main>
      <section className="hero">
        <p className="eyebrow">ONE PLATFORM · MANY SERVICES</p>
        <h1>Make your business<br/><em>discoverable.</em></h1>
        <p className="intro">MEA BOKO connects creators, advertisers, companies and customers through one promotional ecosystem — built in Ethiopia for international reach.</p>
        <div className="hero-actions"><a className="primary" href="#promotion">Explore promotion</a><a className="secondary" href="https://github.com/meaboko92/MEA-BOKO">GitHub repository ↗</a></div>
      </section>

      <section className="ai-panel">
        <div className="ai-icon">✦</div><div><p className="eyebrow">CENTRAL INTELLIGENCE</p><h2>MEA BOKO SUPER AI</h2><p>One planned central AI coordinating specialist agents for podcasting, advertising, directories and business services. AI execution is not yet connected in this foundation.</p></div>
        <span className="tag">PLANNED</span>
      </section>

      <section id="promotion" className="modules">
        <div className="section-heading"><div><p className="eyebrow">PROMOTION ECOSYSTEM</p><h2>Three core services</h2></div><span>First development priority</span></div>
        <div className="core-grid">
          <article className="core-card"><span className="core-icon">◉</span><p className="eyebrow">01 · MEDIA</p><h3>MEAPODCAST</h3><p>Publish audio and video shows, interview business owners, feature products and connect sponsors with creators.</p><a href="#all-modules">View department ↓</a></article>
          <article className="core-card"><span className="core-icon">✦</span><p className="eyebrow">02 · ADVERTISING</p><h3>MEA PRODUCT PROMOTION</h3><p>Give businesses tools to showcase products, publish campaigns and receive customer enquiries.</p><a href="#all-modules">View department ↓</a></article>
          <article className="core-card"><span className="core-icon">☎</span><p className="eyebrow">03 · DIRECTORY</p><h3>MEA TELEPHONE DATABASE</h3><p>Build searchable, verified business contact listings with consent and control over public visibility.</p><a href="#all-modules">View department ↓</a></article>
        </div>
      </section>

      <section id="all-modules" className="modules all-modules">
        <div className="section-heading"><div><p className="eyebrow">THE ECOSYSTEM</p><h2>All platform departments</h2></div><span>{visibleModules.length} shown</span></div>
        <div className="tools-row">
          <input aria-label="Search departments" placeholder="Search departments..." value={query} onChange={e => setQuery(e.target.value)} />
          <div className="filters" aria-label="Filter departments">{filters.map(f => <button key={f} className={filter === f ? "filter active" : "filter"} onClick={() => setFilter(f)}>{f}</button>)}</div>
        </div>
        <div className="module-grid">{visibleModules.map((m, i) => <article className="module" key={m.name}>
          <div className="module-top"><span className="module-num">{m.icon}</span><span className={m.status === "Core" ? "module-type core-status" : "module-type"}>{m.status}</span></div>
          <h3>{m.name}</h3><p>{m.desc}</p><span className="module-foot">{m.type.toUpperCase()} DEPARTMENT <b>↗</b></span>
        </article>)}</div>
        {visibleModules.length === 0 && <p className="empty">No departments match that search.</p>}
      </section>

      <section className="boundary"><strong>Independent coffee system — protected</strong><p>COFDEE / MEA BOKO Coffee Ethiopia remains a separate application, repository and database. This super app will not merge, overwrite or migrate its data. Any future connection must use an explicitly approved secure API.</p></section>
      <section className="boundary"><strong>Build status and next steps</strong><p>This repository currently contains a foundation scaffold. The promotion screens are an architecture and interface foundation; user accounts, database operations, media uploads, contact verification, payments, AI services and production broadcasting still require implementation and testing.</p></section>
    </main>
    <footer><span>© {new Date().getFullYear()} MEA BOKO</span><span>ETHIOPIA FIRST · BUILT FOR GLOBAL REACH</span></footer>
  </div>;
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
