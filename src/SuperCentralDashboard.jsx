import React, { useMemo, useState } from "react";
import CentralAIWorkspace from "./CentralAIWorkspace.jsx";

const services = [
  { icon: "🌍", name: "Global Trade", detail: "Importer, exporter and broker discovery", group: "Trade", href: "#modules", state: "Directory" },
  { icon: "🛍️", name: "Marketplace", detail: "Buy, sell, rent and discover products", group: "Commerce", href: "#modules", state: "Modules" },
  { icon: "☕", name: "Coffee Ethiopia", detail: "Independent coffee marketplace department", group: "Trade", href: "#coffee", state: "Connected department" },
  { icon: "🚘", name: "MEA RIDE", detail: "Mobility, delivery and logistics", group: "Mobility", href: "#modules", state: "Planned" },
  { icon: "💳", name: "MEA PAY", detail: "Payment service integrations", group: "Finance", href: "#modules", state: "Planned" },
  { icon: "🌱", name: "MEA GEBERE", detail: "Farmers, suppliers and agriculture", group: "Agriculture", href: "#modules", state: "Planned" },
  { icon: "📣", name: "MEA GRAM", detail: "Social media and community tools", group: "Media", href: "#social-media", state: "Department" },
  { icon: "🎬", name: "Video Studio", detail: "Video creation and editing workflows", group: "Media", href: "#video-studio", state: "Department" },
  { icon: "🎨", name: "Creative Studio", detail: "Brand graphics and campaign tools", group: "Media", href: "#creative-studio", state: "Department" },
  { icon: "🌐", name: "Website Builder", detail: "Create and manage business websites", group: "Technology", href: "#modules", state: "Planned" },
  { icon: "⛏️", name: "MEA Mining", detail: "Mining industry information and directory", group: "Industry", href: "#modules", state: "Planned" },
  { icon: "📊", name: "Intelligence", detail: "Business insights, reports and analytics", group: "Technology", href: "#admin", state: "Admin tools" }
];

const quickLinks = [
  ["Open Master Admin", "#admin"],
  ["Open Coffee Department", "#coffee"],
  ["Open Social Media", "#social-media"],
  ["Open Video Studio", "#video-studio"],
  ["Open Creative Studio", "#creative-studio"],
  ["Browse all modules", "#modules"]
];

export default function SuperCentralDashboard({ onBack }) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState("All");
  const groups = ["All", ...new Set(services.map((item) => item.group))];
  const visible = useMemo(() => services.filter((item) => {
    const matchesGroup = activeGroup === "All" || item.group === activeGroup;
    const text = (item.name + " " + item.detail + " " + item.group).toLowerCase();
    return matchesGroup && text.includes(query.toLowerCase());
  }), [query, activeGroup]);

  return <div className="central-page">
    <header className="central-topbar">
      <a className="central-brand" href="#"><span className="central-mark">MB</span><span>MEA BOKO<small>SUPER CENTRAL AI</small></span></a>
      <div className="central-top-actions"><span className="central-live"><i/> PLATFORM OVERVIEW</span><a href="#modules">All modules ↗</a></div>
    </header>
    <main className="central-main">
      <section className="central-hero">
        <div className="central-hero-copy">
          <p className="central-eyebrow">ONE INTELLIGENT PLATFORM · MANY SERVICES</p>
          <h1>MEA BOKO<br/><em>SUPER CENTRAL AI</em></h1>
          <p className="central-lead">One coordinated digital platform for business, trade, services and communities — built in Ethiopia for global reach.</p>
          <div className="central-actions"><a className="central-primary" href="#modules">Explore platform modules <span>→</span></a><a className="central-secondary" href="https://github.com/meaboko92/MEA-BOKO" target="_blank" rel="noreferrer">View project on GitHub ↗</a></div>
        </div>
        <div className="central-orbit" aria-hidden="true"><div className="central-orbit-ring"/><div className="central-brain">✦</div><span className="orbit-label orbit-one">TRADE</span><span className="orbit-label orbit-two">COMMUNITY</span><span className="orbit-label orbit-three">SERVICES</span></div>
      </section>
      <section className="central-command">
        <div className="central-command-icon">✦</div>
        <div className="central-command-copy"><p className="central-eyebrow">CENTRAL INTELLIGENCE LAYER</p><h2>One central brain. Specialist departments.</h2><p>This dashboard is the platform's navigation and coordination hub. AI execution, live integrations and permissions are shown only when actually connected.</p></div>
        <span className="central-command-tag">COMMAND HUB</span>
      </section>
      <CentralAIWorkspace />
      <section className="central-stats" aria-label="Platform overview">
        <div><strong>12</strong><span>Service areas shown</span></div><div><strong>1</strong><span>Central platform</span></div><div><strong>∞</strong><span>Room to expand</span></div><div><strong>ET</strong><span>Ethiopia first</span></div>
      </section>
      <section className="central-services" id="central-services">
        <div className="central-section-head"><div><p className="central-eyebrow">CONNECTED ECOSYSTEM</p><h2>Explore departments</h2><p>Find a service or open an existing department.</p></div><label className="central-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search departments..." aria-label="Search departments"/></label></div>
        <div className="central-filters">{groups.map((group) => <button key={group} className={activeGroup === group ? "active" : ""} onClick={() => setActiveGroup(group)}>{group}</button>)}</div>
        <div className="central-grid">{visible.map((item) => <a className="central-card" href={item.href} key={item.name}><div className="central-card-top"><span className="central-service-icon">{item.icon}</span><span className="central-card-arrow">↗</span></div><span className="central-card-group">{item.group}</span><h3>{item.name}</h3><p>{item.detail}</p><span className="central-card-state">{item.state}</span></a>)}</div>
        {visible.length === 0 && <p className="central-empty">No departments match that search.</p>}
      </section>
      <section className="central-quick">
        <div><p className="central-eyebrow">QUICK ACCESS</p><h2>Go to a workspace</h2></div>
        <div className="central-quick-links">{quickLinks.map(([label, href]) => <a href={href} key={label}>{label}<span>→</span></a>)}</div>
      </section>
      <section className="central-boundary"><strong>Platform integrity</strong><p>MEA BOKO Coffee Ethiopia remains a separate specialist app with its own repository and database. This central dashboard links to its department without merging its infrastructure. Existing production services and integrations are preserved.</p></section>
    </main>
    <footer className="central-footer"><span>© {new Date().getFullYear()} MEA BOKO</span><span>TRADE GLOBALLY · GROW TOGETHER · BUILD A DIGITAL ETHIOPIA</span></footer>
  </div>;
}
