import React, { useEffect, useMemo, useState } from "react";
import "./global-information.css";

const topics = [
  { id:"all", label:"All topics", icon:"◎" },
  { id:"world", label:"World affairs", icon:"🌐" },
  { id:"trade", label:"International trade", icon:"⇄" },
  { id:"politics", label:"Politics & diplomacy", icon:"⚖" },
  { id:"religion", label:"Religion & society", icon:"✧" },
  { id:"economy", label:"Economics & finance", icon:"↗" },
  { id:"science", label:"Science & technology", icon:"⌘" },
  { id:"resources", label:"Agriculture & mining", icon:"◇" },
  { id:"law", label:"Law & agreements", icon:"§" },
  { id:"education", label:"Education & culture", icon:"▤" }
];
const sources = [
  { name:"United Nations News", topic:"world", description:"International developments, humanitarian affairs, peace and security.", url:"https://news.un.org/", type:"Global institution"},
  { name:"UN Trade and Development (UNCTAD)", topic:"trade", description:"Trade, investment, development and global economic analysis.", url:"https://unctad.org/", type:"Trade institution"},
  { name:"World Trade Organization", topic:"trade", description:"Trade rules, agreements, negotiations and trade statistics.", url:"https://www.wto.org/", type:"Trade institution"},
  { name:"International Trade Centre", topic:"trade", description:"Export market intelligence, product opportunities and trade tools.", url:"https://www.intracen.org/", type:"Trade support"},
  { name:"World Bank Data", topic:"economy", description:"Country indicators, development data and economic research.", url:"https://data.worldbank.org/", type:"Public data"},
  { name:"International Monetary Fund", topic:"economy", description:"Macroeconomic analysis, country reports and financial stability.", url:"https://www.imf.org/", type:"Financial institution"},
  { name:"African Union", topic:"politics", description:"African continental policy, institutions, peace and diplomacy.", url:"https://au.int/", type:"Regional institution"},
  { name:"UN Security Council", topic:"politics", description:"Official resolutions, meetings and international peace and security records.", url:"https://www.un.org/securitycouncil/", type:"Official record"},
  { name:"Pew Research Center — Religion", topic:"religion", description:"Survey-based research on religion, beliefs and social change.", url:"https://www.pewresearch.org/religion/", type:"Research"},
  { name:"Encyclopaedia Britannica — Religion", topic:"religion", description:"Reference articles on religious traditions, history and concepts.", url:"https://www.britannica.com/topic/religion", type:"Reference"},
  { name:"World Health Organization", topic:"science", description:"Public health evidence, alerts and technical guidance.", url:"https://www.who.int/", type:"UN agency"},
  { name:"UNESCO", topic:"education", description:"Education, science, culture and heritage information.", url:"https://www.unesco.org/", type:"UN agency"},
  { name:"FAO", topic:"resources", description:"Agriculture, food security, fisheries and natural resource data.", url:"https://www.fao.org/", type:"UN agency"},
  { name:"Extractive Industries Transparency Initiative", topic:"resources", description:"Transparency standards and public reporting for oil, gas and mining.", url:"https://eiti.org/", type:"Transparency standard"},
  { name:"International Labour Organization", topic:"law", description:"International labour standards, conventions and employment research.", url:"https://www.ilo.org/", type:"UN agency"}
];
const categoryNames = Object.fromEntries(topics.map(t => [t.id,t.label]));
const apiUrl = (import.meta.env.VITE_GLOBAL_INFORMATION_API_URL || "").replace(/\/+$/, "");

function displayDate(value) {
  if (!value) return "Publisher did not provide a date";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Publisher date unavailable" : date.toLocaleString();
}

export default function GlobalInformationHub({ onBack }) {
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [liveItems, setLiveItems] = useState([]);
  const [feedStatus, setFeedStatus] = useState(apiUrl ? "loading" : "not-configured");
  const [feedError, setFeedError] = useState("");
  const [fetchedAt, setFetchedAt] = useState("");

  async function refreshFeeds() {
    if (!apiUrl) return;
    setFeedStatus("loading");
    setFeedError("");
    try {
      const response = await fetch(apiUrl + "/feeds?topic=all", { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Information service returned HTTP " + response.status);
      const data = await response.json();
      if (!Array.isArray(data.items)) throw new Error("Information service response was not valid");
      setLiveItems(data.items);
      setFetchedAt(data.fetchedAt || "");
      setFeedStatus(data.successfulFeeds > 0 ? "connected" : "partial");
      if (data.failedFeeds?.length) setFeedError("Some publishers did not respond: " + data.failedFeeds.join(", "));
    } catch (error) {
      setFeedStatus("error");
      setFeedError(error.message || "Could not load the live information feeds.");
    }
  }

  useEffect(() => { if (apiUrl) refreshFeeds(); }, []);

  const visibleLiveItems = useMemo(() => liveItems.filter(item => {
    const categoryMatch = active === "all" || item.topic === active;
    const searchText = (item.title + " " + item.excerpt + " " + item.source).toLowerCase();
    return categoryMatch && searchText.includes(query.trim().toLowerCase());
  }), [liveItems, active, query]);

  const filtered = useMemo(() => sources.filter(item => {
    const categoryMatch = active === "all" || item.topic === active;
    const text = (item.name + " " + item.description + " " + item.type).toLowerCase();
    return categoryMatch && text.includes(query.trim().toLowerCase());
  }), [active, query]);

  return <div className="global-hub">
    <button className="gih-back" onClick={onBack}>← Back to MEA BOKO Super App</button>
    <header className="gih-hero">
      <p className="gih-eyebrow">MEA BOKO CENTRAL AI · SHARED KNOWLEDGE SERVICE</p>
      <h1>Global Information <em>Hub</em></h1>
      <p>Explore international affairs, trade, politics, religion, economics, science and more through a structured directory of credible public information sources.</p>
      <div className="gih-pills"><span>Source-first research</span><span>Multilingual-ready</span><span>For authorized mini-apps</span></div>
    </header>

    <section className="gih-notice" aria-label="Information quality notice">
      <strong>Information integrity</strong>
      <p>Live feed headlines are publisher-provided, not independently fact-checked by MEA BOKO. Open the original source before relying on important claims. Dates are shown when supplied by the publisher.</p>
    </section>

    <section className="gih-section gih-live">
      <div className="gih-section-title">
        <div><p className="gih-eyebrow">LIVE PUBLISHER FEEDS</p><h2>Latest information</h2></div>
        <button className="gih-refresh" onClick={refreshFeeds} disabled={!apiUrl || feedStatus==="loading"}>{feedStatus==="loading"?"Loading…":"↻ Refresh feeds"}</button>
      </div>
      <div className={"gih-feed-status " + feedStatus}>
        <strong>{feedStatus==="connected"?"Information service connected":feedStatus==="partial"?"Partially connected":feedStatus==="loading"?"Connecting to information service…":feedStatus==="error"?"Information service unavailable":"Live feeds need API deployment"}</strong>
        <span>{feedStatus==="not-configured"?"The read-only feed service has been added to the repository. It must be deployed separately and its URL configured before live headlines appear.":fetchedAt?"Last retrieved: "+displayDate(fetchedAt):" "}</span>
        {feedError && <span>{feedError}</span>}
      </div>
      {visibleLiveItems.length>0 ? <div className="gih-results">
        {visibleLiveItems.map(item=><article className="gih-source gih-live-source" key={item.id}>
          <div className="gih-source-meta"><span>{categoryNames[item.topic] || item.topic}</span><span>{item.source}</span></div>
          <h3>{item.title}</h3>
          {item.excerpt && <p>{item.excerpt}</p>}
          <div className="gih-date">{displayDate(item.publishedAt)}</div>
          <div className="gih-verification">Publisher feed · not independently fact-checked</div>
          <a href={item.url} target="_blank" rel="noopener noreferrer">Read original publisher ↗</a>
        </article>)}
      </div> : <p className="gih-empty">{feedStatus==="not-configured"?"Live headlines will appear here after the separate Cloudflare feed service is deployed and configured.":feedStatus==="loading"?"Fetching publisher feeds…":feedStatus==="error"?"The live feed service could not be reached. The source directory below remains available.":"No live items for this filter yet. Try another topic or refresh."}</p>}
    </section>

    <section className="gih-section">
      <div className="gih-section-title"><div><p className="gih-eyebrow">DISCOVER KNOWLEDGE</p><h2>Information departments</h2></div><span>{sources.length} curated sources</span></div>
      <div className="gih-topics">{topics.map(topic => <button key={topic.id} className={active===topic.id?"selected":""} onClick={()=>setActive(topic.id)}>{topic.icon} {topic.label}</button>)}</div>
      <label className="gih-search">Search live items and sources<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try trade rules, Africa, religion, agriculture…" /></label>
      <div className="gih-results" aria-live="polite">
        {filtered.map(item => <article className="gih-source" key={item.name}>
          <div className="gih-source-meta"><span>{categoryNames[item.topic]}</span><span>{item.type}</span></div>
          <h3>{item.name}</h3><p>{item.description}</p>
          <a href={item.url} target="_blank" rel="noopener noreferrer">Visit original source ↗</a>
        </article>)}
        {filtered.length===0 && <p className="gih-empty">No sources match that search. Try another keyword or select All topics.</p>}
      </div>
    </section>

    <section className="gih-section gih-roadmap">
      <p className="gih-eyebrow">CENTRAL AI INTEGRATION ROADMAP</p><h2>One information service. Many departments.</h2>
      <div className="gih-roadmap-grid">
        <div><b>01 · Collect</b><p>Approved public feeds, official publications and user-submitted research links.</p></div>
        <div><b>02 · Verify</b><p>Record publisher, original URL, publication date, retrieval date and corroborating sources.</p></div>
        <div><b>03 · Analyze</b><p>Summaries, translation and topic analysis with clear separation of fact and opinion.</p></div>
        <div><b>04 · Distribute</b><p>Share relevant, permission-controlled information with MEA Trade, Mining, Ride, Gebere and other mini-apps.</p></div>
      </div>
      <p className="gih-footnote">Political and religious coverage must remain pluralistic and non-discriminatory. No political persuasion, religious ranking or unsupported claims. Publication and alerting require an authorized review workflow.</p>
    </section>
    <footer className="gih-footer">MEA BOKO · GLOBAL INFORMATION HUB · LIVE FEED CONNECTOR RELEASE</footer>
  </div>;
}
