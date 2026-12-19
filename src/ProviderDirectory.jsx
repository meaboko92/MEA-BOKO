import React, { useMemo, useState } from "react";

function readField(description = "", label) {
  const line = String(description).split("\n").find(value => value.toLowerCase().startsWith(label.toLowerCase() + ":"));
  return line ? line.slice(label.length + 1).trim() : "";
}

function providerKind(item) {
  const type = readField(item.description, "Service / part type").toLowerCase();
  const title = String(item.title || "").toLowerCase();
  const text = type + " " + title;
  if (/part|filter|bucket|pump|attachment|component/.test(text)) return "Spare parts";
  if (item.category === "Services" || /workshop|repair|maintenance|inspection|hydraulic/.test(text)) return "Workshop & maintenance";
  return "Equipment";
}

export default function ProviderDirectory({ listings = [], verifiedProviderIds = [], onContact, onBrowse, onRegister }) {
  const [filter, setFilter] = useState("All providers");
  const [search, setSearch] = useState("");
  const [selectedProvider, setSelectedProvider] = useState(null);
  const providers = useMemo(() => listings
    .filter(item => ["Services", "Heavy machinery"].includes(item.category) && !String(item.id).startsWith("demo-"))
    .map(item => ({
      ...item,
      provider: readField(item.description, "Provider / business") || "Independent provider",
      service: readField(item.description, "Service / part type") || item.category,
      brand: readField(item.description, "Brand / model"),
      partNumber: readField(item.description, "Part number"),
      condition: readField(item.description, "Condition"),
      workingHours: readField(item.description, "Working hours"),
      serviceArea: readField(item.description, "Service area"),
      kind: providerKind(item),
      isVerified: verifiedProviderIds.includes(item.seller_id)
    })), [listings, verifiedProviderIds]);
  const filtered = filter === "All providers"
    ? providers
    : filter === "Verified providers"
      ? providers.filter(item => item.isVerified)
      : providers.filter(item => item.kind === filter);
  const term = search.trim().toLowerCase();
  const visible = term ? filtered.filter(item =>
    [item.provider, item.service, item.title, item.city, item.region, item.brand, item.kind]
      .some(value => String(value || "").toLowerCase().includes(term))
  ) : filtered;
  return <section className="mb-provider-directory" aria-label="Workshop and spare parts provider directory">
    <style>{`
      .mb-provider-directory{max-width:1180px;margin:26px auto 12px;padding:26px 22px;background:#071d36;color:#fff;border-radius:16px}
      .mb-provider-head{display:flex;justify-content:space-between;align-items:end;gap:12px}.mb-provider-kicker{font-size:9px;letter-spacing:.2em;color:#e5bd59;font-weight:800}.mb-provider-head h2{font:800 clamp(22px,3vw,30px) Manrope,Arial;margin:8px 0}.mb-provider-head p{font-size:11px;line-height:1.6;color:#c4d0dc;margin:0;max-width:580px}
  .mb-provider-search{width:100%;max-width:480px;padding:11px 13px;border:1px solid #38536b;border-radius:7px;background:#102d49;color:#fff;font-size:12px;outline:none}.mb-provider-search::placeholder{color:#9eb0c0}
      .mb-provider-filters{display:flex;gap:7px;overflow:auto;padding:18px 0 12px}.mb-provider-filters button{white-space:nowrap;border:1px solid #38536b;border-radius:30px;padding:8px 12px;background:transparent;color:#d9e2ec;font-size:10px;font-weight:700}.mb-provider-filters button.active{background:#e5bd59;color:#071d36;border-color:#e5bd59}
      .mb-provider-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.mb-provider-card{background:#102d49;border:1px solid #294763;border-radius:10px;padding:15px;min-width:0}.mb-provider-photo{width:100%;height:132px;object-fit:cover;border-radius:7px;margin-bottom:11px;background:#193a56}.mb-provider-status{display:inline-block;margin-top:8px;padding:4px 7px;border-radius:4px;background:#25435d;color:#d8e4ee;font-size:9px;font-weight:700}.mb-provider-approved{display:inline-flex;align-items:center;gap:5px;margin-top:8px;padding:5px 8px;border:1px solid #d8b45a;border-radius:4px;color:#f2d47f;font-size:9px;font-weight:800;letter-spacing:.04em}.mb-provider-card small{color:#e5bd59;font-size:9px;letter-spacing:.08em;text-transform:uppercase}.mb-provider-card h3{font-size:14px;margin:8px 0 5px}.mb-provider-card p{font-size:10px;line-height:1.6;color:#c0ccd7;margin:5px 0}.mb-provider-meta{color:#9eb0c0!important}.mb-provider-card button,.mb-provider-empty button{margin-top:10px;border:0;border-radius:6px;padding:9px 12px;background:#e5bd59;color:#071d36;font-size:10px;font-weight:800;cursor:pointer}.mb-provider-empty{padding:22px;border:1px dashed #52677a;border-radius:10px;color:#d0dbe5;font-size:12px;line-height:1.6}.mb-provider-count{font-size:10px;color:#9eb0c0}.mb-provider-profile{position:fixed;inset:0;z-index:1000;background:rgba(1,10,20,.78);display:grid;place-items:center;padding:18px}.mb-provider-profile-panel{width:min(620px,100%);max-height:88vh;overflow:auto;background:#0b2742;border:1px solid #38536b;border-radius:14px;padding:20px;color:#fff}.mb-provider-profile-panel h3{font-size:22px;margin:8px 0}.mb-provider-profile-panel p{font-size:12px;line-height:1.7;color:#c4d0dc}.mb-provider-profile-panel img{width:100%;max-height:280px;object-fit:cover;border-radius:9px}.mb-provider-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}.mb-provider-gallery img{width:100%;height:104px;object-fit:cover;border-radius:7px}.mb-provider-gallery img:first-child{grid-column:span 2;grid-row:span 2;height:216px}@media(max-width:440px){.mb-provider-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.mb-provider-gallery img:first-child{height:160px}}.mb-provider-profile-actions{display:flex;gap:9px;flex-wrap:wrap}.mb-provider-profile-actions button{border:0;border-radius:6px;padding:10px 14px;background:#e5bd59;color:#071d36;font-weight:800;cursor:pointer}.mb-provider-register{margin-top:14px;border:0;border-radius:7px;padding:10px 14px;background:#e5bd59;color:#071d36;font-size:10px;font-weight:800;cursor:pointer}
      @media(max-width:700px){.mb-provider-grid{grid-template-columns:1fr 1fr}.mb-provider-directory{margin:20px 14px;padding:20px 15px}}
      @media(max-width:440px){.mb-provider-grid{grid-template-columns:1fr}.mb-provider-head{align-items:flex-start;flex-direction:column}}
    `}</style>
    <div className="mb-provider-head"><div><div className="mb-provider-kicker">MEA BOKO SERVICE NETWORK</div><h2>Workshop & spare-parts directory</h2><p>Find providers from published marketplace listings. Provider details appear here when a workshop or equipment advertiser submits their business information.</p></div><div><span className="mb-provider-count">{visible.length} matching provider listing(s)</span><br/><button type="button" className="mb-provider-register" onClick={onRegister}>＋ Register your workshop / business</button></div></div>
    <input className="mb-provider-search" type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search provider, city, service or equipment…" aria-label="Search providers by name, city, service or equipment"/>
    <div className="mb-provider-filters">{["All providers","Verified providers","Workshop & maintenance","Spare parts","Equipment"].map(value=><button type="button" key={value} className={filter===value?"active":""} onClick={()=>setFilter(value)}>{value}</button>)}</div>
    {visible.length ? <div className="mb-provider-grid">{visible.map(item=><article className="mb-provider-card" key={item.id}>{item.imageUrl && <img className="mb-provider-photo" src={item.imageUrl} alt={item.title || item.provider} loading="lazy" />}<small>{item.kind}</small><h3>{item.provider}</h3><p>{item.service}</p>{item.title && <p><b>Listing:</b> {item.title}</p>}<p className="mb-provider-meta">⌖ {[item.city,item.region].filter(Boolean).join(", ") || "Location not provided"}</p>{item.brand && <p><b>Brand / model:</b> {item.brand}</p>}{item.partNumber && <p><b>Part no.:</b> {item.partNumber}</p>}{item.condition && <p><b>Condition:</b> {item.condition}</p>}{item.workingHours && <p><b>Working hours:</b> {item.workingHours}</p>}{item.serviceArea && <p><b>Service area:</b> {item.serviceArea}</p>}{item.isVerified && <span className="mb-provider-approved">✓ MEA BOKO VERIFIED PROVIDER</span>}{item.status === "published" && <span className="mb-provider-status">Approved listing</span>}{item.status === "pending" && <span className="mb-provider-status">Awaiting approval — visible to you only</span>}<div className="mb-provider-profile-actions"><button type="button" onClick={()=>setSelectedProvider(item)}>View profile</button><button type="button" onClick={()=>onContact?.(item)}>Contact / inquire ↗</button></div></article>)}</div> : <div className="mb-provider-empty">No provider listings match this category yet. Use <b>Post listing</b> and choose Services or Heavy machinery to add a workshop, spare-parts or equipment provider. Provider cards will appear here after the listing is published and approved.<br/><button type="button" onClick={onRegister}>Register as a provider</button></div>}
    {selectedProvider && <div className="mb-provider-profile" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setSelectedProvider(null);}}><section className="mb-provider-profile-panel" role="dialog" aria-modal="true" aria-label="Provider profile"><div className="mb-provider-head"><small>MEA BOKO PROVIDER PROFILE</small><button type="button" aria-label="Close profile" onClick={()=>setSelectedProvider(null)}>×</button></div>{(selectedProvider.imageUrls?.length ? selectedProvider.imageUrls : selectedProvider.imageUrl ? [selectedProvider.imageUrl] : []).length > 0 && <div className="mb-provider-gallery">{(selectedProvider.imageUrls?.length ? selectedProvider.imageUrls : [selectedProvider.imageUrl]).map((url,index)=><img key={url} src={url} alt={`${selectedProvider.provider} photo ${index+1}`} loading="lazy"/>)}</div>}<h3>{selectedProvider.provider}</h3><p><b>Provider category:</b> {selectedProvider.kind}</p><p><b>Services / products:</b> {selectedProvider.service}</p><p><b>Listing:</b> {selectedProvider.title || "Not specified"}</p><p><b>Location:</b> {[selectedProvider.city,selectedProvider.region].filter(Boolean).join(", ") || "Not provided"}</p>{selectedProvider.brand && <p><b>Brand / model:</b> {selectedProvider.brand}</p>}{selectedProvider.partNumber && <p><b>Part number:</b> {selectedProvider.partNumber}</p>}{selectedProvider.condition && <p><b>Condition:</b> {selectedProvider.condition}</p>}{selectedProvider.workingHours && <p><b>Working hours:</b> {selectedProvider.workingHours}</p>}{selectedProvider.serviceArea && <p><b>Service area:</b> {selectedProvider.serviceArea}</p>}{selectedProvider.isVerified && <p className="mb-provider-approved">✓ MEA BOKO VERIFIED PROVIDER</p>}{selectedProvider.status === "published" && <p className="mb-provider-status">Approved listing</p>}<p>{selectedProvider.description}</p><div className="mb-provider-profile-actions"><button type="button" onClick={()=>onContact?.(selectedProvider)}>Contact / inquire ↗</button><button type="button" onClick={()=>setSelectedProvider(null)}>Close</button></div></section></div>}
  </section>;
}
