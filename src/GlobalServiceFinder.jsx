import React, { useMemo, useState } from "react";

const categories = [
  ["customs", "Customs clearance", "Import and export processing"],
  ["freight", "Freight forwarding", "International and domestic cargo"],
  ["shipping", "Shipping & ports", "Shipping lines and container services"],
  ["dryport", "Dry ports & terminals", "Inland depots and terminals"],
  ["warehouse", "Warehousing", "Storage and cold-chain facilities"],
  ["cargo", "Cargo transportation", "Trucks and heavy haulage"],
  ["trailers", "Trailers & trucks", "Trailer, tractor-head and truck services"],
  ["machinery", "Heavy equipment", "Excavators, graders, cranes and loaders"],
  ["vehicles", "Vehicle dealers", "New and used commercial vehicles"],
  ["inspection", "Inspection & certification", "Testing and certification services"],
  ["trade", "Import & export agents", "Trade facilitation and documents"],
  ["agriculture", "Agriculture services", "Farm machinery and services"],
  ["mining", "Mining services", "Mining equipment and industrial services"],
  ["coffee", "Coffee services", "Coffee storage, processing and trade"]
];

export default function GlobalServiceFinder() {
  const [term, setTerm] = useState("");
  const [place, setPlace] = useState("");
  const [selected, setSelected] = useState("all");
  const [showRequest, setShowRequest] = useState(false);
  const filtered = useMemo(() => categories.filter(([id, name, desc]) =>
    (selected === "all" || selected === id) &&
    (name + " " + desc).toLowerCase().includes(term.toLowerCase())
  ), [term, selected]);

  return <section className="service-finder" id="service-finder">
    <div className="finder-heading">
      <div><p className="eyebrow">SHARED ACROSS MEA BOKO</p><h2>Global Service Finder</h2>
      <p>Find the right service for your shipment, vehicle, machinery or business — Ethiopia first, worldwide next.</p></div>
      <span className="finder-badge">14 SERVICE CATEGORIES</span>
    </div>
    <div className="finder-search">
      <label>What service do you need?<input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Try customs, trailer, excavator..." /></label>
      <label>City or country<input value={place} onChange={e=>setPlace(e.target.value)} placeholder="e.g. Addis Ababa, Ethiopia" /></label>
      <button type="button" onClick={()=>setShowRequest(true)}>Request a service</button>
    </div>
    <div className="finder-filters">
      <button className={selected==="all"?"active":""} onClick={()=>setSelected("all")}>All services</button>
      {categories.slice(0,7).map(([id,name])=><button key={id} className={selected===id?"active":""} onClick={()=>setSelected(id)}>{name}</button>)}
    </div>
    <div className="finder-grid">
      {filtered.map(([id,name,desc])=><article className="finder-category" key={id}>
        <span className="finder-symbol">{({customs:"⇄",freight:"↗",shipping:"▤",dryport:"▦",warehouse:"⌂",cargo:"➜",trailers:"▰",machinery:"⚙",vehicles:"▣",inspection:"✓",trade:"◎",agriculture:"♧",mining:"◆",coffee:"◉"})[id]}</span>
        <h3>{name}</h3><p>{desc}</p><button className="text-action" onClick={()=>{setSelected(id);setShowRequest(true)}}>Request this service ↗</button>
      </article>)}
      {!filtered.length&&<p className="finder-empty">No category matches that search. Try another term.</p>}
    </div>
    <div className="finder-foot"><div><strong>Need a local provider?</strong><p>Provider directory, map locations and verified business profiles will appear after the dedicated MEA BOKO backend is connected.</p></div><span className="finder-status">DIRECTORY SETUP IN PROGRESS</span></div>
    {showRequest&&<div className="finder-modal" role="dialog" aria-modal="true" aria-label="Service request"><div className="finder-modal-card">
      <button className="modal-close" onClick={()=>setShowRequest(false)} aria-label="Close">×</button>
      <p className="eyebrow">SERVICE REQUEST</p><h3>Tell us what you need</h3>
      <p>Your request form is prepared in this interface. Secure submission and provider quotation matching will be enabled when the dedicated MEA BOKO database is connected.</p>
      <div className="request-summary"><strong>Selected service</strong><span>{categories.find(c=>c[0]===selected)?.[1] || "Any service"}</span><strong>Preferred location</strong><span>{place || "Not specified"}</span></div>
      <button onClick={()=>setShowRequest(false)}>Close preview</button>
    </div></div>}
  </section>;
}
