import React, { useEffect, useMemo, useRef, useState } from "react";
import "./creative-studio.css";

const formats = [
  { name: "Instagram / Facebook post", width: 1080, height: 1080, label: "1:1" },
  { name: "Story / TikTok / Reels", width: 1080, height: 1920, label: "9:16" },
  { name: "YouTube thumbnail", width: 1280, height: 720, label: "16:9" },
  { name: "Facebook / LinkedIn banner", width: 1200, height: 628, label: "1.91:1" },
  { name: "Square carousel slide", width: 1080, height: 1080, label: "1:1" }
];
const filters = [
  { name: "Original", css: "none" },
  { name: "Warm Gold", css: "sepia(.22) saturate(1.18) contrast(1.04)" },
  { name: "Navy Cool", css: "saturate(.86) hue-rotate(8deg) contrast(1.08)" },
  { name: "Vivid", css: "saturate(1.42) contrast(1.08)" },
  { name: "Soft", css: "brightness(1.08) saturate(.82) contrast(.92)" },
  { name: "Monochrome", css: "grayscale(1) contrast(1.08)" }
];
const channels = ["Instagram", "Facebook", "TikTok", "YouTube", "LinkedIn", "Telegram", "WhatsApp", "X", "Website"];

export default function CreativeStudio({ onBack }) {
  const [title,setTitle]=useState("MEA BOKO brand campaign");
  const [format,setFormat]=useState(formats[0].name);
  const [channel,setChannel]=useState("Instagram");
  const [message,setMessage]=useState("");
  const [audience,setAudience]=useState("Ethiopian and international customers");
  const [copied,setCopied]=useState(false);
  const [image,setImage]=useState(null);
  const [filter,setFilter]=useState("Original");
  const [headline,setHeadline]=useState("YOUR BRAND. YOUR STORY.");
  const [subline,setSubline]=useState("MEA BOKO · BUSINESS CONNECTED");
  const [exporting,setExporting]=useState(false);
  const [notice,setNotice]=useState("Upload an image to start designing. Your media stays on this device.");
  const fileRef=useRef(null);
  const imageUrl=image?.url || "";
  useEffect(()=>()=>{if(imageUrl)URL.revokeObjectURL(imageUrl);},[imageUrl]);

  const selectedFormat=useMemo(()=>formats.find(item=>item.name===format)||formats[0],[format]);
  const selectedFilter=useMemo(()=>filters.find(item=>item.name===filter)||filters[0],[filter]);
  const brief=useMemo(()=>[
    "MEA BOKO CREATIVE BRIEF",
    "Campaign: "+title,
    "Asset format: "+format+" ("+selectedFormat.width+" × "+selectedFormat.height+")",
    "Channel: "+channel,
    "Audience: "+audience,
    "Core message: "+(message.trim()||"Add the campaign message and call to action."),
    "Brand system: deep navy blue, gold and white. Division colors are secondary accents.",
    "Deliverables: graphic, caption, headline, call to action and publishing checklist."
  ].join("\n"),[title,format,channel,audience,message,selectedFormat]);

  function addImage(event){
    const file=event.target.files?.[0];
    if(!file)return;
    if(!file.type.startsWith("image/")){setNotice("Please choose an image file.");return;}
    setImage({file,url:URL.createObjectURL(file)});
    setNotice("Image loaded locally. Choose a filter, add your text and export the graphic.");
    event.target.value="";
  }
  function drawCover(ctx,img,w,h){
    const scale=Math.max(w/img.width,h/img.height);
    const sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;
    ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h);
  }
  async function exportGraphic(){
    setExporting(true);
    try{
      const canvas=document.createElement("canvas");
      canvas.width=selectedFormat.width;canvas.height=selectedFormat.height;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#092d46";ctx.fillRect(0,0,canvas.width,canvas.height);
      if(imageUrl){
        const img=new Image();img.src=imageUrl;
        await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});
        ctx.filter=selectedFilter.css;drawCover(ctx,img,canvas.width,canvas.height);ctx.filter="none";
        const shade=ctx.createLinearGradient(0,canvas.height*.35,0,canvas.height);
        shade.addColorStop(0,"rgba(5,25,40,0.02)");shade.addColorStop(1,"rgba(5,25,40,0.82)");
        ctx.fillStyle=shade;ctx.fillRect(0,0,canvas.width,canvas.height);
      }
      const pad=canvas.width*.075;
      ctx.textAlign="left";ctx.fillStyle="#e5bd59";
      ctx.font="700 "+Math.round(canvas.width*.025)+"px Arial";
      ctx.fillText("MEA BOKO",pad,canvas.height*.12);
      ctx.fillStyle="#ffffff";ctx.textBaseline="alphabetic";
      const maxWidth=canvas.width-pad*2;
      const fontSize=Math.round(canvas.width*.065);
      ctx.font="800 "+fontSize+"px Arial";
      const words=headline.trim().split(/\s+/);let line="",lines=[];
      words.forEach(word=>{const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;});
      if(line)lines.push(line);
      const lineHeight=fontSize*1.12;
      let y=canvas.height*.76-(lines.length-1)*lineHeight;
      lines.forEach(text=>{ctx.fillText(text,pad,y);y+=lineHeight;});
      ctx.fillStyle="#e5bd59";ctx.font="600 "+Math.round(canvas.width*.022)+"px Arial";
      ctx.fillText(subline.slice(0,90),pad,Math.min(canvas.height*.91,y+fontSize*.35));
      ctx.fillStyle="#ffffff";ctx.globalAlpha=.8;ctx.font="500 "+Math.round(canvas.width*.017)+"px Arial";
      ctx.fillText("BUSINESS · COMMUNITY · OPPORTUNITY",pad,canvas.height*.96);ctx.globalAlpha=1;
      const link=document.createElement("a");link.download="mea-boko-creator-graphic.png";link.href=canvas.toDataURL("image/png");link.click();
      setNotice("Graphic exported as a PNG on your device. Review it before publishing.");
    }catch(error){setNotice("Export could not finish. Try another image or browser.");}
    finally{setExporting(false);}
  }
  async function copyBrief(){try{await navigator.clipboard.writeText(brief);setCopied(true);}catch{setCopied(false);}}
  const previewStyle={aspectRatio:selectedFormat.width+"/"+selectedFormat.height};
  return <main className="creative-studio">
    <header className="cs-topbar">
      <button type="button" className="cs-back" onClick={onBack}>← Super App</button>
      <div className="cs-brand"><span>MB</span><div>MEA BOKO<small>CREATOR STUDIO</small></div></div>
      <span className="cs-status">CREATIVE DEPARTMENT</span>
    </header>
    <section className="cs-hero">
      <p className="cs-kicker">DESIGN · FILTER · EDIT · CREATE</p>
      <h1>One studio.<br/><em>Every channel.</em></h1>
      <p>Create branded graphics and social campaign assets, prepare short-form video ideas and adapt content for every connected platform.</p>
      <div className="cs-actions">
        <a className="cs-primary" href="https://www.canva.com/" target="_blank" rel="noreferrer">Open Canva ↗</a>
        <a className="cs-secondary" href="https://www.capcut.com/" target="_blank" rel="noreferrer">Open CapCut ↗</a>
        <a className="cs-secondary" href="#graphic-editor">Open Graphic Editor ↓</a>
        <a className="cs-secondary" href="#creative-brief">Create a brief ↓</a>
      </div>
    </section>
    <section className="cs-showcase">
      <article className="cs-feature cs-feature-main"><span>01 / BRAND DESIGN</span><h2>One master identity.</h2><p>Deep navy blue, gold and white across the MEA BOKO ecosystem.</p><div className="cs-swatches"><i/><i/><i/></div></article>
      <article className="cs-feature cs-feature-video"><span>02 / VIDEO PRODUCTION</span><h2>Stories in motion.</h2><p>Prepare vertical video projects and continue editing in Video Studio.</p><a href="#video-studio">Open Video Studio →</a></article>
      <article className="cs-feature cs-feature-social"><span>03 / SOCIAL CONTENT</span><h2>Ready for every channel.</h2><p>Prepare posts, reels, thumbnails, captions and approval-ready campaign assets.</p><a href="#social-media">Open Social Media Department →</a></article>
    </section>
    <section className="cs-section" id="graphic-editor">
      <div className="cs-section-head"><div><p className="cs-kicker">LOCAL GRAPHIC WORKSPACE</p><h2>Graphic & photo editor</h2></div><span>PNG export</span></div>
      <div className="cs-editor-grid">
        <div className="cs-editor-controls">
          <label className="cs-upload"><input ref={fileRef} type="file" accept="image/*" onChange={addImage}/><strong>＋ Upload photo or product image</strong><small>Choose an image from your device. It is not uploaded to a server.</small></label>
          {image&&<button type="button" className="cs-secondary" onClick={()=>{setImage(null);setNotice("Image removed. You can create a branded text graphic.");}}>Remove image</button>}
          <label>Social format<select value={format} onChange={e=>setFormat(e.target.value)}>{formats.map(x=><option key={x.name} value={x.name}>{x.name} · {x.label}</option>)}</select></label>
          <div className="cs-filter-label">Photo filter</div>
          <div className="cs-filter-grid">{filters.map(item=><button type="button" key={item.name} className={filter===item.name?"cs-filter active":"cs-filter"} onClick={()=>setFilter(item.name)}>{item.name}</button>)}</div>
          <label>Headline<input value={headline} onChange={e=>setHeadline(e.target.value)} maxLength={90}/></label>
          <label>Supporting line<input value={subline} onChange={e=>setSubline(e.target.value)} maxLength={90}/></label>
          <button type="button" className="cs-primary" onClick={exportGraphic} disabled={exporting}>{exporting?"Preparing PNG…":"Export graphic PNG"}</button>
          <p className="cs-editor-note">Export creates a local PNG. Direct publishing, cloud media storage and advanced timeline editing are not enabled in this editor yet.</p>
        </div>
        <div className="cs-preview-wrap">
          <div className="cs-preview-meta"><strong>LIVE PREVIEW</strong><span>{selectedFormat.width} × {selectedFormat.height}</span></div>
          <div className="cs-canvas-preview" style={previewStyle}>
            {imageUrl&&<img src={imageUrl} alt="Your uploaded graphic preview" style={{filter:selectedFilter.css}}/>}
            <div className="cs-canvas-shade"/>
            <div className="cs-canvas-brand">MEA BOKO</div>
            <div className="cs-canvas-copy"><strong>{headline||"YOUR HEADLINE"}</strong><span>{subline||"Your supporting line"}</span></div>
            <div className="cs-canvas-footer">BUSINESS · COMMUNITY · OPPORTUNITY</div>
          </div>
          <p className="cs-editor-note" role="status">{notice}</p>
        </div>
      </div>
    </section>
    <section className="cs-section">
      <div className="cs-section-head"><div><p className="cs-kicker">CREATIVE TOOLKIT</p><h2>Production areas</h2></div></div>
      <div className="cs-tool-grid">
        {["Social graphics and flyers","Photo filters and backgrounds","TikTok / Reels / Shorts","Video editing briefs","YouTube thumbnails","Business promotions","Carousel and story layouts","Captions and hashtags","Multilingual campaigns","Content calendar","Brand templates","Platform resizing"].map((item,i)=><article className="cs-tool" key={item}><span>{String(i+1).padStart(2,"0")}</span><strong>{item}</strong><small>{i<2?"Available in local graphic editor":"Creator workflow blueprint"}</small></article>)}
      </div>
    </section>
    <section className="cs-section" id="creative-brief">
      <div className="cs-section-head"><div><p className="cs-kicker">CAMPAIGN WORKSPACE</p><h2>Build a creative brief</h2></div><span>Copy-ready</span></div>
      <div className="cs-form">
        <label>Campaign name<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Campaign name"/></label>
        <label>Publishing channel<select value={channel} onChange={e=>setChannel(e.target.value)}>{channels.map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Target audience<input value={audience} onChange={e=>setAudience(e.target.value)} placeholder="Who should this reach?"/></label>
        <label className="cs-wide">Main message and call to action<textarea rows="5" value={message} onChange={e=>setMessage(e.target.value)} placeholder="What should people know or do after seeing this content?"/></label>
        <div className="cs-brand-note"><strong>Brand direction</strong><p>Master brand: deep navy blue, gold and white. Use division-specific colors only as secondary accents. Keep logos and product claims accurate.</p></div>
        <button type="button" className="cs-primary" onClick={copyBrief}>{copied?"Creative brief copied ✓":"Copy creative brief"}</button>
      </div>
    </section>
    <footer className="cs-footer"><span>© {new Date().getFullYear()} MEA BOKO</span><span>CREATOR STUDIO · LOCAL EDITOR FOUNDATION</span></footer>
  </main>;
}
