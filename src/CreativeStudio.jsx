import React, { useMemo, useState } from "react";
import "./creative-studio.css";

const formats = ["Instagram post", "Instagram story", "Carousel", "YouTube thumbnail", "Promotional video", "Reels / Shorts", "Company brochure"];
const channels = ["Instagram", "Facebook", "TikTok", "YouTube", "LinkedIn", "Telegram", "Website"];

export default function CreativeStudio({ onBack }) {
  const [title,setTitle]=useState("MEA BOKO brand campaign");
  const [format,setFormat]=useState("Promotional video");
  const [channel,setChannel]=useState("Instagram");
  const [message,setMessage]=useState("");
  const [audience,setAudience]=useState("Ethiopian and international customers");
  const [copied,setCopied]=useState(false);
  const brief=useMemo(()=>[
    "MEA BOKO CREATIVE BRIEF",
    "Campaign: "+title,
    "Asset format: "+format,
    "Channel: "+channel,
    "Audience: "+audience,
    "Core message: "+(message.trim()||"Add the campaign message and call to action."),
    "Brand system: deep navy blue, gold and white. Keep division colors as secondary accents.",
    "Deliverables: concept, headline, visual direction, caption, call to action and production checklist."
  ].join("\n"),[title,format,channel,message,audience]);
  async function copyBrief(){try{await navigator.clipboard.writeText(brief);setCopied(true);}catch{setCopied(false);}}
  return <main className="creative-studio">
    <header className="cs-topbar">
      <button type="button" className="cs-back" onClick={onBack}>← Super App</button>
      <div className="cs-brand"><span>MB</span><div>MEA BOKO<small>CREATIVE STUDIO</small></div></div>
      <span className="cs-status">CREATIVE DEPARTMENT</span>
    </header>
    <section className="cs-hero">
      <p className="cs-kicker">IDEAS · DESIGN · CONTENT · CAMPAIGNS</p>
      <h1>Make ideas<br/><em>visible.</em></h1>
      <p>A branded creative workspace for MEA BOKO campaigns, visual concepts, video projects and social content.</p>
      <div className="cs-actions">
        <a className="cs-primary" href="https://www.canva.com/" target="_blank" rel="noreferrer">Open Canva ↗</a>
        <a className="cs-secondary" href="https://www.capcut.com/" target="_blank" rel="noreferrer">Open CapCut ↗</a>
        <a className="cs-secondary" href="#creative-brief">Create a brief ↓</a>
      </div>
    </section>
    <section className="cs-showcase">
      <article className="cs-feature cs-feature-main"><span>01 / BRAND DESIGN</span><h2>One master identity.</h2><p>Deep navy blue, gold and white across the MEA BOKO ecosystem.</p><div className="cs-swatches"><i/><i/><i/></div></article>
      <article className="cs-feature cs-feature-video"><span>02 / VIDEO PRODUCTION</span><h2>Stories in motion.</h2><p>Plan campaigns, prepare media and continue editing in the Video Studio.</p><a href="#video-studio">Open Video Studio →</a></article>
      <article className="cs-feature cs-feature-social"><span>03 / SOCIAL CONTENT</span><h2>Ready for every channel.</h2><p>Prepare posts, reels, thumbnails, captions and campaign assets.</p><a href="#social-media">Open Social Media Department →</a></article>
    </section>
    <section className="cs-section">
      <div className="cs-section-head"><div><p className="cs-kicker">CREATIVE TOOLKIT</p><h2>Production areas</h2></div></div>
      <div className="cs-tool-grid">
        {formats.map((item,i)=><article className="cs-tool" key={item}><span>{String(i+1).padStart(2,"0")}</span><strong>{item}</strong><small>Prepare concept and production brief</small></article>)}
      </div>
    </section>
    <section className="cs-section" id="creative-brief">
      <div className="cs-section-head"><div><p className="cs-kicker">CAMPAIGN WORKSPACE</p><h2>Build a creative brief</h2></div><span>Copy-ready</span></div>
      <div className="cs-form">
        <label>Campaign name<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Campaign name"/></label>
        <label>Asset format<select value={format} onChange={e=>setFormat(e.target.value)}>{formats.map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Publishing channel<select value={channel} onChange={e=>setChannel(e.target.value)}>{channels.map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Target audience<input value={audience} onChange={e=>setAudience(e.target.value)} placeholder="Who should this reach?"/></label>
        <label className="cs-wide">Main message and call to action<textarea rows="5" value={message} onChange={e=>setMessage(e.target.value)} placeholder="What should people know, feel or do after seeing this content?"/></label>
        <div className="cs-brand-note"><strong>Brand direction</strong><p>Master brand: deep navy blue, gold and white. Use division-specific colors only as secondary accents. Keep logos and product claims accurate.</p></div>
        <button type="button" className="cs-primary" onClick={copyBrief}>{copied ? "Creative brief copied ✓" : "Copy creative brief"}</button>
      </div>
    </section>
    <footer className="cs-footer"><span>© {new Date().getFullYear()} MEA BOKO</span><span>CREATIVE STUDIO · FOUNDATION RELEASE</span></footer>
  </main>;
}
