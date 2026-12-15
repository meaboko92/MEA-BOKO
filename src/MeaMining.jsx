import React, { useMemo, useState } from "react";
import "./mea-mining.css";

const integrations = [
  { name: "QGIS", type: "GIS & mapping", purpose: "Manage permitted project maps and spatial records.", access: "Open-source desktop software", url: "https://qgis.org/" },
  { name: "Leapfrog Geo", type: "3D geological modelling", purpose: "Professional geological modelling workflow.", access: "Commercial software; vendor licensing required", url: "https://www.seequent.com/products-solutions/leapfrog-geo/" },
  { name: "Micromine", type: "Mining software suite", purpose: "Geology, planning and production data workflows.", access: "Commercial software; vendor licensing required", url: "https://www.micromine.com/" },
  { name: "Datamine", type: "Mining software suite", purpose: "Geology, resource modelling and mine planning.", access: "Commercial software; vendor licensing required", url: "https://www.dataminesoftware.com/" },
  { name: "Deswik", type: "Mine planning", purpose: "Planning, scheduling and operational workflows.", access: "Commercial software; vendor licensing required", url: "https://www.deswik.com/" },
  { name: "Seequent Central", type: "Data collaboration", purpose: "Manage and collaborate on approved geoscience project data.", access: "Commercial software; vendor licensing required", url: "https://www.seequent.com/" }
];

const equipmentFamilies = [
  ["Mineral prospecting detectors", "Manufacturer-supported exports and reports from mineral prospecting instruments; model-specific compatibility review required."],
  ["Ground-penetrating radar (GPR)", "Import approved survey outputs and vendor reports for geological and subsurface studies."],
  ["Geophysical survey instruments", "Organize magnetometer, resistivity, conductivity and other geophysical survey datasets."],
  ["Geological logging & core scanners", "Manage drill logs, core imagery, sample identifiers and related project records."],
  ["Portable and laboratory analyzers", "Store instrument outputs and laboratory certificates, including supported elemental-analysis reports."],
  ["Survey, GPS & mapping equipment", "Import approved coordinate files, survey exports and GIS layers."],
  ["Mine monitoring & environmental sensors", "Collect supported monitoring reports for water, dust, vibration and site conditions."]
];

const supportedFormats = ["CSV / TSV", "XLSX", "PDF reports", "JPG / PNG images", "GeoTIFF", "LAS well-log files", "Shapefile ZIP", "GeoJSON", "DXF"];
const workspaces = [
  ["Mineral project registry", "Register licensed projects, operators, locations at approved administrative level, and project status."],
  ["Geology & reports library", "Organize geological reports, survey documents, lab certificates and approved map files."],
  ["Permits & compliance", "Track licence documents, renewal dates, inspections and regulatory obligations."],
  ["Equipment & suppliers", "Manage equipment catalogues, maintenance records, service providers and procurement requests."],
  ["Environmental & safety", "Record environmental monitoring, rehabilitation actions, training and incident reports."],
  ["Trade & marketplace", "Connect verified mineral businesses, buyers, sellers, processors and logistics providers."]
];

export default function MeaMining({ onBack }) {
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [requests, setRequests] = useState([]);
  const filtered = useMemo(() => integrations.filter(item =>
    (category === "All" || item.type === category) &&
    (item.name + " " + item.type + " " + item.purpose).toLowerCase().includes(query.toLowerCase())
  ), [category, query]);
  const requestConnection = (name) => setRequests(current => current.includes(name) ? current : [...current, name]);
  return <div className="mining-app">
    <header className="mining-header"><button className="mining-back" onClick={onBack}>← Back to MEA BOKO</button><div className="mining-brand"><span>MB</span><div>MEA MINING AI<small>MINERAL INDUSTRY PLATFORM</small></div></div><span className="mining-phase">DEVELOPMENT PREVIEW</span></header>
    <main className="mining-main">
      <section className="mining-hero"><p className="mining-kicker">MEA BOKO SUPER APP · INDUSTRY DIVISION</p><h1>Mining intelligence.<br/><em>Connected.</em></h1><p>One workspace for mineral-industry businesses, approved project records, mining software links, suppliers and compliance workflows.</p><div className="mining-actions"><button onClick={()=>setTab("integrations")}>Explore software integrations</button><button className="outline" onClick={()=>setTab("workspaces")}>View platform modules</button></div></section>
      <nav className="mining-tabs">{[["overview","Overview"],["integrations","Software integrations"],["workspaces","Platform modules"],["governance","Governance"]].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}</button>)}</nav>
      {tab==="overview"&&<><section className="mining-stats"><article><b>{integrations.length}</b><span>Mining software catalogued</span></article><article><b>{equipmentFamilies.length}</b><span>Equipment families in scope</span></article><article><b>01</b><span>Central AI coordination layer</span></article></section><section className="mining-section"><h2>Platform capabilities</h2><div className="mining-grid">{workspaces.map(([title,desc])=><article className="mining-card" key={title}><span>✦</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section><section className="mining-section"><h2>Universal equipment compatibility</h2><p className="mining-disclaimer">Coverage includes the following mineral-industry equipment families. Actual reading depends on each manufacturer, model, export format, API, cable/interface and licensed SDK.</p><div className="mining-grid">{equipmentFamilies.map(([title,desc])=><article className="mining-card" key={title}><span>⌁</span><h3>{title}</h3><p>{desc}</p></article>)}</div><h3 className="mining-format-title">Planned file intake formats</h3><div className="mining-format-list">{supportedFormats.map(format=><span key={format}>{format}</span>)}</div></section><section className="mining-note"><b>Integration principle</b><p>MEA MINING AI will connect third-party systems only through their supported APIs, licensed connectors, or user-approved data imports. A listing in this directory does not mean a live connection has been established.</p></section></>}
      {tab==="integrations"&&<section className="mining-section"><div className="mining-section-head"><div><p className="mining-kicker">CONNECTOR DIRECTORY</p><h2>Mining software ecosystem</h2><p>Discover software and register connection requests.</p></div><span className="mining-count">{filtered.length} systems</span></div><div className="mining-filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search software or capability…"/><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{[...new Set(integrations.map(x=>x.type))].map(x=><option key={x}>{x}</option>)}</select></div><div className="mining-integrations">{filtered.map(item=><article className="mining-integration" key={item.name}><div><span className="mining-type">{item.type}</span><h3>{item.name}</h3><p>{item.purpose}</p><small>{item.access}</small></div><div className="mining-integration-actions"><a href={item.url} target="_blank" rel="noreferrer">Vendor website ↗</a><button onClick={()=>requestConnection(item.name)} disabled={requests.includes(item.name)}>{requests.includes(item.name)?"Request noted":"Request connection"}</button></div></article>)}</div><p className="mining-disclaimer">Connection requests are local to this preview and are not yet saved to a server or sent to vendors. Equipment coverage is a planned compatibility scope, not a claim that every machine is currently connected or readable.</p></section>}
      {tab==="workspaces"&&<section className="mining-section"><p className="mining-kicker">SPECIALIST WORKSPACES</p><h2>Mining business operations</h2><div className="mining-grid">{workspaces.map(([title,desc])=><article className="mining-card" key={title}><span>✦</span><h3>{title}</h3><p>{desc}</p><small>Planned workspace · requires backend setup</small></article>)}</div></section>}
      {tab==="governance"&&<section className="mining-section mining-governance"><p className="mining-kicker">TRUST · SAFETY · COMPLIANCE</p><h2>Responsible mining operations</h2><ul><li>Support only lawful, licensed mineral-sector activity and verified business profiles.</li><li>Keep permits, environmental records, safety training and audit trails organized.</li><li>Use role-based access and private storage for confidential project documents.</li><li>Do not treat AI summaries as geological certification, engineering advice or regulatory approval.</li><li>The platform is for mineral-industry exploration and analysis only; it does not provide explosive-ordnance or landmine detection, identification or handling guidance.</li><li>Require qualified professionals and relevant authorities for technical and compliance decisions.</li></ul><p>Before production launch, the platform needs authenticated access, database policies, document storage, audit logging and legal review for the applicable jurisdictions.</p></section>}
    </main><footer className="mining-footer"><span>MEA BOKO · MEA MINING AI</span><span>CONNECTED TO CENTRAL AI · SEPARATE COFFEE INFRASTRUCTURE PRESERVED</span></footer>
  </div>;
}
