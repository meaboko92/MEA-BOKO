import React, { useMemo, useState } from "react";
import MEAGRAMMediaLibrary from "./MEAGRAMMediaLibrary.jsx";
import "./meagram.css";
import "./meagram-media-library.css";

const networks = [
  ["instagram","Instagram","Photos, reels and stories","https://www.instagram.com/"],
  ["facebook","Facebook","Pages, groups and community","https://www.facebook.com/"],
  ["tiktok","TikTok","Short video and creator tools","https://www.tiktok.com/"],
  ["youtube","YouTube","Channels, Shorts and Studio","https://studio.youtube.com/"],
  ["x","X","Posts and conversations","https://x.com/"],
  ["whatsapp","WhatsApp Business","Customer messaging","https://business.whatsapp.com/"],
  ["telegram","Telegram","Channels, groups and bots","https://web.telegram.org/"],
  ["linkedin","LinkedIn","Professional pages and posts","https://www.linkedin.com/"],
  ["wechat","WeChat","Official accounts and communities","https://www.wechat.com/"],
  ["pinterest","Pinterest","Visual discovery and boards","https://www.pinterest.com/"],
  ["threads","Threads","Text and community conversations","https://www.threads.net/"]
];
const editors = [
  ["Canva","Brand graphics, posts, stories, presentations and templates","https://www.canva.com/","Design"],
  ["CapCut","Video editing, captions, effects and short-form exports","https://www.capcut.com/","Video"],
  ["Adobe Express","Quick branded graphics, flyers and social videos","https://www.adobe.com/express/","Design"],
  ["YouTube Studio","Upload, manage and review YouTube channel content","https://studio.youtube.com/","Publishing"],
  ["Meta Business Suite","Manage eligible Facebook and Instagram business assets","https://business.facebook.com/","Publishing"]
];

export default function MEAGRAM({ onBack }) {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("All");
  const [selected,setSelected] = useState("instagram");
  const [caption,setCaption] = useState("");
  const [mediaName,setMediaName] = useState("");
  const filtered = useMemo(()=>networks.filter(n=>(category==="All"||category===n[1])&&(n[1]+" "+n[2]).toLowerCase().includes(query.toLowerCase())),[query,category]);
  const chosen = networks.find(n=>n[0]===selected) || networks[0];
  return <main className="mg-shell">
    <header className="mg-top"><button onClick={onBack}>← MEA BOKO</button><div className="mg-brand"><b>MG</b><span>MEA GRAM<small>SOCIAL NETWORK & CREATOR HUB</small></span></div><span className="mg-status">STAGE 2 PREVIEW</span></header>
    <section className="mg-hero"><p className="mg-kicker">ONE CREATOR WORKSPACE · MANY SOCIAL NETWORKS</p><h1>Your social world.<br/><em>One workspace.</em></h1><p>Discover connected networks, open your preferred editors, manage private media and route posts through MEA BOKO's approval-controlled Social Media Department.</p><div className="mg-actions"><a href="#mg-library" className="mg-primary">Open media library ↓</a><a href="#mg-editors" className="mg-secondary">Explore editors ↓</a><a href="#mg-networks" className="mg-secondary">Social networks ↓</a><a href="#social-media" className="mg-secondary">Publishing manager ↗</a></div></section>
    <section className="mg-callout"><strong>MEA BOKO brand standard</strong><p>Premium corporate design using deep navy blue, gold and white. Division-specific colors are secondary accents only.</p></section>
    <MEAGRAMMediaLibrary/>
    <section className="mg-section" id="mg-networks"><div className="mg-heading"><div><p className="mg-kicker">NETWORK DIRECTORY</p><h2>Social platforms</h2></div><span>{networks.length} platforms</span></div><div className="mg-filter"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search social platforms…"/><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{networks.map(n=><option key={n[0]}>{n[1]}</option>)}</select></div><div className="mg-network-grid">{filtered.map(n=><article key={n[0]} className={selected===n[0]?"selected":""}><div className="mg-network-mark">{n[1].slice(0,2).toUpperCase()}</div><div><h3>{n[1]}</h3><p>{n[2]}</p></div><button onClick={()=>setSelected(n[0])}>Select</button></article>)}</div><div className="mg-selected"><div><small>SELECTED PLATFORM</small><strong>{chosen[1]}</strong><p>Open the official service to sign in and manage your own account.</p></div><a href={chosen[3]} target="_blank" rel="noreferrer">Open official platform ↗</a></div></section>
    <section className="mg-section" id="mg-editors"><div className="mg-heading"><div><p className="mg-kicker">CREATOR TOOL INTEGRATIONS</p><h2>Import your editing workflow</h2></div><span>External editor launchers</span></div><p className="mg-intro">Open trusted editing tools from MEA GRAM. Direct project transfer and in-app editing require each provider's supported API, OAuth approval and any required plan.</p><div className="mg-editor-grid">{editors.map(e=><article key={e[0]}><span>{e[3]}</span><h3>{e[0]}</h3><p>{e[1]}</p><a href={e[2]} target="_blank" rel="noreferrer">Open editor ↗</a></article>)}</div></section>
    <section className="mg-section mg-compose"><div className="mg-heading"><div><p className="mg-kicker">CONTENT PREPARATION</p><h2>Prepare a social post</h2></div><span>Local draft preview</span></div><label>Target platform<select value={selected} onChange={e=>setSelected(e.target.value)}>{networks.map(n=><option value={n[0]} key={n[0]}>{n[1]}</option>)}</select></label><label>Caption / post text<textarea rows="5" value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Write your post caption here…"/></label><label>Media file name<input value={mediaName} onChange={e=>setMediaName(e.target.value)} placeholder="Optional reference to your image or video"/></label><div className="mg-preview"><small>DRAFT PREVIEW · {chosen[1].toUpperCase()}</small><p>{caption.trim()||"Your caption preview will appear here."}</p>{mediaName&&<span>Media reference: {mediaName}</span>}</div><a className="mg-primary" href="#social-media">Continue in approval-controlled Social Media Manager →</a><p className="mg-footnote">This preview does not publish. Submit content in the Social Media Department after signing in; administrator approval is required.</p></section>
    <footer className="mg-footer">MEA GRAM · A DEPARTMENT OF MEA BOKO SUPER APP · PROVIDER CONNECTIONS REQUIRE AUTHORIZATION</footer>
  </main>;
}
