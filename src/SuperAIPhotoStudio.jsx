import React, { useEffect, useMemo, useState } from "react";
import { hasSupabaseConfig, supabase } from "./lib/supabase";

const departments = [
  ["agriculture", "MEA GEBERE · Agriculture"],
  ["marketplace", "MEA BOKO MARKET · General marketplace"],
  ["ride", "MEA RIDE · Transport"],
  ["jobs", "MEA JOBS · Careers"],
  ["learn", "MEA LEARN · Training products"],
  ["meagram", "MEAGRAM · Community products"],
  ["sell_rent", "MEA SELL & RENT · Property, vehicles, equipment"],
  ["mining", "MEA MINING · Industry listings"],
  ["creator", "MEA CREATOR · Creative products"],
  ["shopping", "MEA SHOPPING · Retail products"],
  ["other", "Other MEA BOKO department"],
];

const styles = `
.photo-studio{max-width:980px;margin:0 auto;padding:34px 0 70px;color:#17394b}
.photo-back{border:0;background:transparent;color:#58717c;font-weight:700;cursor:pointer;padding:8px 0}
.photo-head{background:#092d46;color:#fff;border-radius:16px;padding:26px;margin:18px 0 22px}
.photo-head .eyebrow{color:#e5bd59}.photo-head h1{font:800 clamp(27px,5vw,42px)/1.1 Manrope,sans-serif;margin:0 0 10px}
.photo-head p{color:#c7d5db;line-height:1.65;font-size:13px;margin:0;max-width:700px}
.photo-card{background:#fff;border:1px solid #e0e9ec;border-radius:14px;padding:22px;margin:14px 0}
.photo-card h2{font:700 18px Manrope;margin:0 0 14px;color:#12364a}
.photo-label{display:block;font-size:12px;font-weight:700;color:#4b6571;margin:14px 0 7px}
.photo-input,.photo-select,.photo-textarea{width:100%;border:1px solid #cfdbdf;border-radius:9px;padding:12px;font:inherit;font-size:14px;background:#fff;color:#18384a}
.photo-textarea{min-height:88px;resize:vertical}
.photo-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.photo-files{border:1px dashed #aabdc5;border-radius:10px;padding:18px;background:#f7fafb}
.photo-help{font-size:11px;color:#748892;line-height:1.55;margin:8px 0 0}
.photo-previews{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.photo-preview{width:88px;height:88px;object-fit:cover;border-radius:9px;border:1px solid #dce5e8}
.photo-button{border:0;border-radius:9px;padding:13px 18px;background:#0b765f;color:white;font-weight:700;cursor:pointer;margin-top:16px}
.photo-button:disabled{opacity:.55;cursor:not-allowed}
.photo-secondary{background:#eef3f4;color:#244656;margin-left:8px}
.photo-notice{padding:12px 14px;background:#f0f5f5;border-left:3px solid #c39b42;border-radius:7px;color:#385764;font-size:13px;line-height:1.55;margin:14px 0}
.photo-result{background:#f6f9f8;border-radius:10px;padding:16px;margin-top:14px}
.photo-result h3{font:700 16px Manrope;margin:0 0 8px}
.photo-result p{font-size:13px;line-height:1.6;color:#536d78}
.photo-pill{display:inline-block;background:#e4f1ec;color:#176b56;border-radius:20px;padding:5px 9px;font-size:10px;font-weight:700;margin:4px 4px 4px 0}
@media(max-width:600px){.photo-studio{padding:24px 0 50px}.photo-row{grid-template-columns:1fr}.photo-card{padding:16px}.photo-secondary{margin-left:0;display:block}}
`;

export default function SuperAIPhotoStudio({ onBack }) {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("marketplace");
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);
  const previews = useMemo(() => files.map(file => ({ name: file.name, url: URL.createObjectURL(file) })), [files]);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) setSession(data.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    return () => { previews.forEach((preview) => URL.revokeObjectURL(preview.url)); };
  }, [previews]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true); setNotice("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setNotice(error.message);
    else { setSession(data.session); setPassword(""); setNotice("Signed in. You can now upload product photos."); }
  }

  function chooseFiles(event) {
    const chosen = Array.from(event.target.files || []).slice(0, 4);
    const invalid = chosen.find(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024);
    if (invalid) {
      setFiles([]);
      setNotice("Use JPG, PNG or WEBP photos. Each photo must be 10 MB or smaller.");
      return;
    }
    setFiles(chosen);
    setResult(null);
    setNotice(chosen.length ? `${chosen.length} photo(s) selected.` : "");
  }

  async function analyze(event) {
    event.preventDefault();
    if (!session?.user || files.length < 1) {
      setNotice("Sign in and choose at least one product photo first.");
      return;
    }
    setBusy(true); setNotice("Uploading securely and preparing your product draft…"); setResult(null);
    try {
      const paths = [];
      for (const file of files) {
        const cleanName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-").slice(-80);
        const path = `${session.user.id}/${crypto.randomUUID()}-${cleanName}`;
        const { error: uploadError } = await supabase.storage.from("super-ai-product-intake").upload(path, file, {
          cacheControl: "3600", upsert: false, contentType: file.type,
        });
        if (uploadError) throw uploadError;
        paths.push(path);
      }
      const { data: intake, error: insertError } = await supabase.from("super_ai_photo_intakes").insert({
        owner_id: session.user.id,
        department_key: department,
        source_image_paths: paths,
        customer_notes: notes.trim() || null,
        status: "draft",
      }).select("id").single();
      if (insertError) throw insertError;

      setNotice("Photos saved. MEA BOKO SUPER AI is analysing them…");
      const { data, error: invokeError } = await supabase.functions.invoke("mea-boko-photo-product", {
        body: { intake_id: intake.id },
      });
      if (invokeError) {
        const message = data?.error || invokeError.message || "AI analysis could not run.";
        throw new Error(message);
      }
      if (data?.error) throw new Error(data.error);
      setResult(data?.analysis || null);
      setNotice("Photo analysis saved as a draft. Review the details before submitting it.");
    } catch (error) {
      setNotice(error?.message || "The photo request could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
    setNotice("You are signed out.");
  }

  return <main className="shell photo-studio">
    <style>{styles}</style>
    <button className="photo-back" onClick={onBack}>← Back to MEA BOKO modules</button>
    <section className="photo-head">
      <p className="eyebrow">CENTRAL INTELLIGENCE · VISUAL PRODUCT INTAKE</p>
      <h1>MEA BOKO SUPER AI</h1>
      <p>Take or upload product photos. The AI prepares a product title, description, category and visible features for your selected department. You review the draft before anything is published.</p>
    </section>

    {!hasSupabaseConfig && <div className="photo-notice">The Super App database connection is not configured in this build.</div>}
    {!session ? <section className="photo-card">
      <h2>Sign in to continue</h2>
      <form onSubmit={signIn}>
        <label className="photo-label">Email address</label>
        <input className="photo-input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <label className="photo-label">Password</label>
        <input className="photo-input" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="photo-button" disabled={busy || !hasSupabaseConfig}>{busy ? "Please wait…" : "Sign in securely"}</button>
      </form>
    </section> : <>
      <section className="photo-card">
        <div className="photo-row">
          <div><h2>1. Choose a department</h2><label className="photo-label">MEA BOKO department</label>
            <select className="photo-select" value={department} onChange={e => setDepartment(e.target.value)}>
              {departments.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </div>
          <div><h2>Account</h2><p className="photo-help">{session.user.email}</p><button className="photo-button photo-secondary" type="button" onClick={signOut}>Sign out</button></div>
        </div>
      </section>
      <form className="photo-card" onSubmit={analyze}>
        <h2>2. Upload product photos</h2>
        <div className="photo-files">
          <label className="photo-label">Select 1–4 photos</label>
          <input className="photo-input" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" multiple onChange={chooseFiles} />
          <p className="photo-help">JPG, PNG or WEBP · up to 10 MB each · photos are private to your account.</p>
          <div className="photo-previews">{previews.map((p, i) => <img className="photo-preview" src={p.url} alt={p.name} key={i} />)}</div>
        </div>
        <label className="photo-label">Extra information (optional)</label>
        <textarea className="photo-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add details you already know, such as product size, condition, origin or model. The AI will not assume missing facts." />
        <button className="photo-button" disabled={busy || files.length < 1}>{busy ? "Working…" : "Analyse photos and create draft"}</button>
      </form>
    </>}

    {notice && <div className="photo-notice" role="status">{notice}</div>}
    {result && <section className="photo-card">
      <h2>3. AI product draft</h2>
      <div className="photo-result">
        <h3>{result.suggested_title || result.detected_product_name || "Product draft"}</h3>
        <p>{result.suggested_description || "No description was generated. Add details manually."}</p>
        <p><strong>Detected brand:</strong> {result.detected_brand || "Not confirmed"}</p>
        <p><strong>Detected model:</strong> {result.detected_model || "Not confirmed"}</p>
        <p><strong>Category:</strong> {result.detected_category || "Needs review"}</p>
        <p><strong>AI confidence:</strong> {result.ai_confidence == null ? "Not available" : `${Math.round(result.ai_confidence * 100)}%`}</p>
        {(result.suggested_tags || []).map(tag => <span className="photo-pill" key={tag}>{tag}</span>)}
        <p><strong>Price:</strong> Not set. Enter a supplier-confirmed price in the department listing form.</p>
        <p><strong>Stock:</strong> Not set. Confirm quantity before listing.</p>
      </div>
    </section>}
    <p className="photo-help">AI results can be incomplete or mistaken. Confirm product identity, condition, price, quantity and specifications yourself. This tool saves a draft only; it does not publish listings or process payments.</p>
  </main>;
}
