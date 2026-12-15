import React, { useMemo, useState } from "react";
import "./mea-mining.css";
import MiningWorkspace from "./MiningWorkspace.jsx";


// Browser-side reader for user-supplied, non-executable instrument exports.
function parseDelimited(text, delimiter) {
  const rows=[]; let row=[], cell="", quoted=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(ch==='"' && quoted && text[i+1]==='"'){cell+='"';i++;}
    else if(ch==='"'){quoted=!quoted;}
    else if(ch===delimiter && !quoted){row.push(cell);cell="";}
    else if((ch==="\n"||ch==="\r")&&!quoted){
      if(ch==="\r"&&text[i+1]==="\n")i++;
      row.push(cell); if(row.some(v=>v.trim()!==""))rows.push(row);
      row=[];cell="";
    } else cell+=ch;
  }
  row.push(cell); if(row.some(v=>v.trim()!==""))rows.push(row);
  if(!rows.length)return [];
  const headers=rows[0].map((h,i)=>h.trim()||`Column ${i+1}`);
  return rows.slice(1).map((r,index)=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]??"").trim()])));
}
function summarizeImported(data) {
  const rows=Array.isArray(data)?data:(data?.features||data?.records||[]);
  if(!rows.length)return {rows:[],columns:[],summary:[]};
  const normalized=rows.map((r,i)=>r?.properties||r?.attributes||r);
  const columns=[...new Set(normalized.flatMap(r=>r&&typeof r==="object"?Object.keys(r):[]))];
  const summary=columns.map(name=>{
    const values=normalized.map(r=>Number(r?.[name])).filter(Number.isFinite);
    return values.length>=2?{name,count:values.length,min:Math.min(...values),max:Math.max(...values),mean:values.reduce((a,b)=>a+b,0)/values.length}:null;
  }).filter(Boolean);
  return {rows:normalized.slice(0,100),columns,summary,total:normalized.length};
}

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
  const [imported,setImported]=useState(null);
  const [importError,setImportError]=useState("");
  const [fileName,setFileName]=useState("");
  const [busy,setBusy]=useState(false);
  const [deviceModel,setDeviceModel]=useState("");
  const [projectName,setProjectName]=useState("");
  const [units,setUnits]=useState("");
  const [crs,setCrs]=useState("");
  const [calibration,setCalibration]=useState("");
  const [operator,setOperator]=useState("");
  const [notes,setNotes]=useState("");
  const readFile=async(file)=>{if(!file)return;setBusy(true);setImportError("");setImported(null);setFileName(file.name);try{if(file.size>15*1024*1024)throw new Error("File exceeds the 15 MB preview limit.");const ext=file.name.split(".").pop().toLowerCase();if(!["csv","tsv","txt","json","geojson"].includes(ext))throw new Error("This first reader supports CSV, TSV, TXT, JSON and GeoJSON exports. PDF, XLSX and proprietary files need dedicated parsers or vendor adapters.");const raw=await file.text();let parsed;if(ext==="json"||ext==="geojson")parsed=JSON.parse(raw);else parsed=parseDelimited(raw,ext==="tsv"?"\t":",");const result=summarizeImported(parsed);if(!result.total)throw new Error("No tabular records were found. Check that the export contains a header row and data.");setImported({...result,kind:ext});}catch(e){setImportError(e.message||"Could not read this file.");}finally{setBusy(false);}};
  const quality = imported ? {emptyRows:imported.rows.filter(r=>!r||Object.values(r).every(v=>v==="")).length,duplicateRows:imported.rows.length-new Set(imported.rows.map(r=>JSON.stringify(r))).size,missingCells:imported.rows.reduce((n,r)=>n+imported.columns.filter(c=>r?.[c]===undefined||r?.[c]===null||r?.[c]==="").length,0)} : null;
  const downloadSummary=()=>{if(!imported)return;const quote=v=>`"${String(v??"").replaceAll('"','""')}"`;const lines=[["Field","Count","Minimum","Maximum","Average"],...imported.summary.map(x=>[x.name,x.count,x.min,x.max,x.mean])].map(r=>r.map(quote).join(",")).join("\n");const blob=new Blob([lines],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="mea-mining-summary.csv";a.click();URL.revokeObjectURL(url);};
  const filtered = useMemo(() => integrations.filter(item =>
    (category === "All" || item.type === category) &&
    (item.name + " " + item.type + " " + item.purpose).toLowerCase().includes(query.toLowerCase())
  ), [category, query]);
  const requestConnection = (name) => setRequests(current => current.includes(name) ? current : [...current, name]);
  return <div className="mining-app">
    <header className="mining-header"><button className="mining-back" onClick={onBack}>← Back to MEA BOKO</button><div className="mining-brand"><span>MB</span><div>MEA MINING AI<small>MINERAL INDUSTRY PLATFORM</small></div></div><span className="mining-phase">DEVELOPMENT PREVIEW</span></header>
    <main className="mining-main">
      <section className="mining-hero"><p className="mining-kicker">MEA BOKO SUPER APP · INDUSTRY DIVISION</p><h1>Mining intelligence.<br/><em>Connected.</em></h1><p>One workspace for mineral-industry businesses, approved project records, mining software links, suppliers and compliance workflows.</p><div className="mining-actions"><button onClick={()=>setTab("reader")}>Open machine data reader</button><button className="outline" onClick={()=>setTab("integrations")}>Explore software integrations</button><button className="outline" onClick={()=>setTab("workspaces")}>View platform modules</button></div></section>
      <nav className="mining-tabs">{[["overview","Overview"],["reader","Machine data reader"],["projects","Projects & samples"],["integrations","Software integrations"],["workspaces","Platform modules"],["governance","Governance"]].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}</button>)}</nav>
      {tab==="projects"&&<MiningWorkspace/>}
      {tab==="reader"&&<section className="mining-section"><p className="mining-kicker">LOCAL FILE ANALYSIS · PREVIEW</p><h2>Import machine data</h2><p className="mining-reader-intro">Choose an exported instrument file. Processing happens in this browser preview; the file is not uploaded to a server.</p><label className="mining-upload"><span>{busy?"Reading file…":"Choose instrument export"}</span><small>CSV · TSV · TXT · JSON · GeoJSON · max 15 MB</small><input type="file" accept=".csv,.tsv,.txt,.json,.geojson,text/csv,application/json,text/plain" disabled={busy} onChange={e=>readFile(e.target.files?.[0])}/></label>{importError&&<p className="mining-reader-error" role="alert">{importError}</p>}{imported&&<><div className="mining-reader-result"><div><b>{fileName}</b><span>{imported.total} records · {imported.columns.length} fields · {imported.kind.toUpperCase()}</span></div><button onClick={()=>{setImported(null);setFileName("");}}>Clear</button></div><h3>Dataset details</h3><div className="mining-metadata-grid"><label>Project name<input value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Project / survey name"/></label><label>Device manufacturer & model<input value={deviceModel} onChange={e=>setDeviceModel(e.target.value)} placeholder="Manufacturer and model"/></label><label>Operator<input value={operator} onChange={e=>setOperator(e.target.value)} placeholder="Operator / team"/></label><label>Measurement units<input value={units} onChange={e=>setUnits(e.target.value)} placeholder="e.g. nT, mS/m, metres"/></label><label>Coordinate reference system<input value={crs} onChange={e=>setCrs(e.target.value)} placeholder="e.g. EPSG code, if known"/></label><label>Last calibration date<input type="date" value={calibration} onChange={e=>setCalibration(e.target.value)}/></label><label className="wide">Notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Survey conditions, export settings, known limitations"/></label></div><h3>Basic data-quality checks</h3><div className="mining-quality-grid"><article><b>{quality.missingCells}</b><span>Missing cells in preview</span></article><article><b>{quality.duplicateRows}</b><span>Duplicate rows in preview</span></article><article><b>{quality.emptyRows}</b><span>Empty rows in preview</span></article></div><p className="mining-disclaimer">Checks cover only the first 100 displayed records, not the entire source dataset.</p><div className="mining-reader-result"><b>Numeric field summary</b><button onClick={downloadSummary} disabled={!imported.summary.length}>Export summary CSV</button></div>{imported.summary.length?<div className="mining-table-wrap"><table className="mining-data-table"><thead><tr><th>Field</th><th>Values</th><th>Minimum</th><th>Maximum</th><th>Average</th></tr></thead><tbody>{imported.summary.map(x=><tr key={x.name}><td>{x.name}</td><td>{x.count}</td><td>{x.min.toLocaleString()}</td><td>{x.max.toLocaleString()}</td><td>{x.mean.toLocaleString(undefined,{maximumFractionDigits:3})}</td></tr>)}</tbody></table></div>:<p className="mining-disclaimer">No numeric columns found; showing the imported records below.</p>}<h3>Record preview (up to 100 rows)</h3><pre className="mining-json-preview">{JSON.stringify(imported.rows.slice(0,8),null,2)}</pre><p className="mining-reader-note">This reader checks file structure and calculates basic numeric summaries only. It does not identify minerals, calibrate instruments, validate coordinates, or replace a geologist or laboratory certificate. Confirm units, calibration, device model and data provenance before interpreting results.</p></>}</section>}
      {tab==="overview"&&<><section className="mining-stats"><article><b>{integrations.length}</b><span>Mining software catalogued</span></article><article><b>{equipmentFamilies.length}</b><span>Equipment families in scope</span></article><article><b>01</b><span>Central AI coordination layer</span></article></section><section className="mining-section"><h2>Platform capabilities</h2><div className="mining-grid">{workspaces.map(([title,desc])=><article className="mining-card" key={title}><span>✦</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section><section className="mining-section"><h2>Universal equipment compatibility</h2><p className="mining-disclaimer">Coverage includes the following mineral-industry equipment families. Actual reading depends on each manufacturer, model, export format, API, cable/interface and licensed SDK.</p><div className="mining-grid">{equipmentFamilies.map(([title,desc])=><article className="mining-card" key={title}><span>⌁</span><h3>{title}</h3><p>{desc}</p></article>)}</div><h3 className="mining-format-title">Planned file intake formats</h3><div className="mining-format-list">{supportedFormats.map(format=><span key={format}>{format}</span>)}</div></section><section className="mining-note"><b>Integration principle</b><p>MEA MINING AI will connect third-party systems only through their supported APIs, licensed connectors, or user-approved data imports. A listing in this directory does not mean a live connection has been established.</p></section></>}
      {tab==="integrations"&&<section className="mining-section"><div className="mining-section-head"><div><p className="mining-kicker">CONNECTOR DIRECTORY</p><h2>Mining software ecosystem</h2><p>Discover software and register connection requests.</p></div><span className="mining-count">{filtered.length} systems</span></div><div className="mining-filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search software or capability…"/><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{[...new Set(integrations.map(x=>x.type))].map(x=><option key={x}>{x}</option>)}</select></div><div className="mining-integrations">{filtered.map(item=><article className="mining-integration" key={item.name}><div><span className="mining-type">{item.type}</span><h3>{item.name}</h3><p>{item.purpose}</p><small>{item.access}</small></div><div className="mining-integration-actions"><a href={item.url} target="_blank" rel="noreferrer">Vendor website ↗</a><button onClick={()=>requestConnection(item.name)} disabled={requests.includes(item.name)}>{requests.includes(item.name)?"Request noted":"Request connection"}</button></div></article>)}</div><p className="mining-disclaimer">Connection requests are local to this preview and are not yet saved to a server or sent to vendors. Equipment coverage is a planned compatibility scope, not a claim that every machine is currently connected or readable.</p></section>}
      {tab==="workspaces"&&<section className="mining-section"><p className="mining-kicker">SPECIALIST WORKSPACES</p><h2>Mining business operations</h2><div className="mining-grid">{workspaces.map(([title,desc])=><article className="mining-card" key={title}><span>✦</span><h3>{title}</h3><p>{desc}</p><small>Planned workspace · requires backend setup</small></article>)}</div></section>}
      {tab==="governance"&&<section className="mining-section mining-governance"><p className="mining-kicker">TRUST · SAFETY · COMPLIANCE</p><h2>Responsible mining operations</h2><ul><li>Support only lawful, licensed mineral-sector activity and verified business profiles.</li><li>Keep permits, environmental records, safety training and audit trails organized.</li><li>Use role-based access and private storage for confidential project documents.</li><li>Do not treat AI summaries as geological certification, engineering advice or regulatory approval.</li><li>The platform is for mineral-industry exploration and analysis only; it does not provide explosive-ordnance or landmine detection, identification or handling guidance.</li><li>Require qualified professionals and relevant authorities for technical and compliance decisions.</li></ul><p>Before production launch, the platform needs authenticated access, database policies, document storage, audit logging and legal review for the applicable jurisdictions.</p></section>}
    </main><footer className="mining-footer"><span>MEA BOKO · MEA MINING AI</span><span>CONNECTED TO CENTRAL AI · SEPARATE COFFEE INFRASTRUCTURE PRESERVED</span></footer>
  </div>;
}
