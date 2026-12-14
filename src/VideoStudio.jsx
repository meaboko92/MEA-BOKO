import React, { useEffect, useMemo, useRef, useState } from "react";
import "./video-studio.css";

const templates = [
  { id: "coffee", name: "Coffee showcase", detail: "Product story · origin · quality" },
  { id: "business", name: "Business promotion", detail: "Company profile · service offer" },
  { id: "short", name: "Short-form social", detail: "Vertical 9:16 · quick announcement" },
];

export default function VideoStudio({ onBack }) {
  const [title, setTitle] = useState("My MEA BOKO video");
  const [caption, setCaption] = useState("");
  const [template, setTemplate] = useState("coffee");
  const [media, setMedia] = useState([]);
  const mediaRef = useRef([]);
  const [notice, setNotice] = useState("Add media to begin. Files are previewed locally in this browser.");
  const [copied, setCopied] = useState(false);

  const totalSize = useMemo(() => media.reduce((sum, file) => sum + file.size, 0), [media]);

  useEffect(() => { mediaRef.current = media; }, [media]);
  useEffect(() => () => mediaRef.current.forEach(file => URL.revokeObjectURL(file.preview)), []);

  function addMedia(event) {
    const selected = Array.from(event.target.files || []);
    const accepted = selected.filter(file => file.type.startsWith("image/") || file.type.startsWith("video/") || file.type.startsWith("audio/"));
    const prepared = accepted.map(file => ({ file, name: file.name, type: file.type, size: file.size, preview: URL.createObjectURL(file) }));
    setMedia(current => [...current, ...prepared]);
    setNotice(accepted.length ? accepted.length + " file(s) added for local preview. They have not been uploaded to a server." : "Choose image, video or audio files.");
    event.target.value = "";
  }

  function removeMedia(index) {
    setMedia(current => {
      const item = current[index];
      if (item) URL.revokeObjectURL(item.preview);
      return current.filter((_, i) => i !== index);
    });
  }

  async function copyBrief() {
    const brief = "MEA BOKO VIDEO BRIEF\nProject: " + title + "\nTemplate: " + (templates.find(item => item.id === template)?.name || template) + "\nCaption/script:\n" + caption + "\nMedia files: " + media.map(item => item.name).join(", ");
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setNotice("Project brief copied. You can paste it into your editing workflow.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice("Clipboard access is unavailable. Select and copy your project details manually.");
    }
  }

  return <main className="video-studio">
    <header className="vs-topbar">
      <button className="vs-back" type="button" onClick={onBack}>← Back to Super App</button>
      <div className="vs-brand"><span>MB</span><div>MEA BOKO<small>VIDEO STUDIO</small></div></div>
      <span className="vs-phase">CREATOR DEPARTMENT</span>
    </header>

    <section className="vs-hero">
      <p className="vs-eyebrow">CREATE · PREPARE · EDIT · SHARE</p>
      <h1>Your story.<br/><em>MEA BOKO style.</em></h1>
      <p>Prepare branded video projects for MEA BOKO channels. Add media, organize a creative brief, then continue editing in CapCut.</p>
    </section>

    <section className="vs-grid">
      <div className="vs-panel vs-project">
        <div className="vs-panel-heading"><div><span className="vs-eyebrow">01 / PROJECT</span><h2>Project setup</h2></div><span className="vs-number">01</span></div>
        <label className="vs-label">Project name<input value={title} onChange={event => setTitle(event.target.value)} placeholder="Name your video"/></label>
        <div className="vs-label">Choose a starting template</div>
        <div className="vs-templates">{templates.map(item => <button type="button" key={item.id} className={template === item.id ? "vs-template active" : "vs-template"} onClick={() => setTemplate(item.id)}><strong>{item.name}</strong><small>{item.detail}</small></button>)}</div>
        <label className="vs-label">Video script or caption<textarea value={caption} onChange={event => setCaption(event.target.value)} rows="6" placeholder="Write your video message, product details, call to action or subtitles here."/></label>
        <button className="vs-secondary" type="button" onClick={copyBrief}>{copied ? "Brief copied ✓" : "Copy project brief"}</button>
      </div>

      <div className="vs-panel">
        <div className="vs-panel-heading"><div><span className="vs-eyebrow">02 / MEDIA LIBRARY</span><h2>Your media</h2></div><span className="vs-number">02</span></div>
        <label className="vs-upload"><input type="file" accept="image/*,video/*,audio/*" multiple onChange={addMedia}/><span className="vs-upload-icon">＋</span><strong>Add photos, videos or audio</strong><small>Files stay in this browser preview; server upload is not enabled yet.</small></label>
        {media.length > 0 && <div className="vs-media-list">{media.map((item,index)=><article className="vs-media-item" key={item.preview}>
          {item.type.startsWith("image/") ? <img src={item.preview} alt={item.name}/> : item.type.startsWith("video/") ? <video src={item.preview} controls/> : <span className="vs-audio">♫</span>}
          <div><strong>{item.name}</strong><small>{(item.size / 1024 / 1024).toFixed(1)} MB</small></div>
          <button type="button" onClick={() => removeMedia(index)} aria-label={"Remove " + item.name}>×</button>
        </article>)}</div>}
        <div className="vs-storage"><span>{media.length} media item(s)</span><span>{(totalSize / 1024 / 1024).toFixed(1)} MB selected</span></div>
        <div className="vs-preview"><span className="vs-eyebrow">PROJECT PREVIEW</span><h3>{title || "Untitled project"}</h3><p>{caption || "Your script or caption will appear here."}</p><span className="vs-preview-tag">{templates.find(item => item.id === template)?.name}</span></div>
      </div>
    </section>

    <section className="vs-panel vs-workflow">
      <div className="vs-panel-heading"><div><span className="vs-eyebrow">03 / EDITING WORKFLOW</span><h2>Continue in CapCut</h2></div><span className="vs-number">03</span></div>
      <p>CapCut editing is an external workflow. Open CapCut, import the media files you selected above from your device, and use the copied brief as your editing guide. This starter does not claim an official CapCut API connection or automatic file transfer.</p>
      <div className="vs-actions"><a className="vs-primary" href="https://www.capcut.com/" target="_blank" rel="noreferrer">Open CapCut ↗</a><button className="vs-secondary" type="button" onClick={copyBrief}>Copy editing brief</button></div>
      <div className="vs-publishing"><strong>Publishing checklist</strong><span>✓ Confirm brand colors: navy, gold and white</span><span>✓ Review subtitles and spelling</span><span>✓ Check music and media usage rights</span><span>○ Export and upload manually to your approved social channels</span></div>
    </section>

    <p className="vs-notice" role="status">{notice}</p>
    <footer className="vs-footer"><span>© {new Date().getFullYear()} MEA BOKO</span><span>VIDEO STUDIO · FOUNDATION RELEASE</span></footer>
  </main>;
}
