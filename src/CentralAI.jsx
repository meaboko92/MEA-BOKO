import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";

const PUBLIC_SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_kL4J-kBskVdMuyCxFf5Sog_2xfT-u9d";

const departments = [
  ["business", "General business assistant"],
  ["marketplace", "Sell • Buy • Rent"],
  ["trade", "Global trade and business"],
  ["agriculture", "MEA GEBERE"],
  ["mobility", "MEA RIDE"],
  ["creative_studio", "Creative and media"]
];

export default function CentralAI({ onBack }) {
  const [department, setDepartment] = useState("general");
  const [language, setLanguage] = useState("English");
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || busy) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const session = sessionData?.session;
      if (!session?.access_token) {
        setError("Please sign in to MEA BOKO first. Central AI requires an authenticated account.");
        return;
      }
      const url = import.meta.env.VITE_SUPABASE_URL || "https://kejsnncohfmkhdzjtrco.supabase.co";
      const key = PUBLIC_SUPABASE_KEY;
      if (!key) throw new Error("Supabase public key is not configured in this website build.");
      const response = await fetch(url + "/functions/v1/mea-boko-central-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + session.access_token,
          "apikey": key
        },
        body: JSON.stringify({ department_id: department, language, message: text })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || (response.status === 404 ? "Central AI backend is not deployed to Supabase yet." : "Central AI request failed (" + response.status + ")."));
      setAnswer(payload.answer || "The AI returned an empty response.");
      setMessage("");
    } catch (err) {
      setError(err?.message || "Unable to reach Central AI. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main style={{maxWidth:900,margin:"0 auto",padding:"28px 20px 60px",color:"#12364a"}}>
    <button onClick={onBack} style={{border:0,background:"none",color:"#476675",padding:"8px 0",cursor:"pointer"}}>← Back to modules</button>
    <section style={{marginTop:22,padding:28,borderRadius:16,background:"#092d46",color:"#fff"}}>
      <p style={{fontSize:10,letterSpacing:".19em",fontWeight:700,color:"#e5bd59"}}>ONE CENTRAL BRAIN · DEPARTMENT ROUTING</p>
      <h1 style={{fontFamily:"Manrope,sans-serif",fontSize:"clamp(30px,6vw,48px)",margin:"8px 0"}}>MEA BOKO CENTRAL AI</h1>
      <p style={{color:"#c5d4da",lineHeight:1.7,margin:0}}>Ask the central assistant for help across MEA BOKO departments. Requests are sent through the authenticated Supabase service.</p>
    </section>
    <section style={{marginTop:20,padding:22,background:"#fff",border:"1px solid #e1e9ec",borderRadius:14}}>
      <form onSubmit={sendMessage} style={{display:"grid",gap:12}}>
        <label style={{fontSize:12,fontWeight:700}}>Department
          <select value={department} onChange={e=>setDepartment(e.target.value)} style={fieldStyle}>
            {departments.map(([value,label])=><option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        <label style={{fontSize:12,fontWeight:700}}>Response language
          <select value={language} onChange={e=>setLanguage(e.target.value)} style={fieldStyle}>
            {["English","Afaan Oromo","Amharic"].map(x=><option key={x}>{x}</option>)}
          </select>
        </label>
        <label style={{fontSize:12,fontWeight:700}}>Your message
          <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={5} maxLength={4000} placeholder="How can MEA BOKO help your business?" style={{...fieldStyle,resize:"vertical"}}/>
        </label>
        <button disabled={busy || !message.trim()} type="submit" style={{border:0,borderRadius:8,padding:14,background:busy?"#82939a":"#092d46",color:"#fff",fontWeight:700,cursor:busy?"wait":"pointer"}}>{busy?"Connecting…":"Send to Central AI"}</button>
      </form>
      {error && <p role="alert" style={{marginTop:16,padding:13,borderRadius:8,background:"#fff1ef",color:"#9a3026",fontSize:13,lineHeight:1.6}}>{error}</p>}
      {answer && <div style={{marginTop:18,padding:18,borderRadius:10,background:"#f1f6f4",whiteSpace:"pre-wrap",lineHeight:1.7,fontSize:14}}><strong style={{display:"block",marginBottom:8,color:"#14765f"}}>MEA BOKO CENTRAL AI</strong>{answer}</div>}
      <p style={{fontSize:10,color:"#71838c",lineHeight:1.6,margin:"14px 0 0"}}>The assistant cannot publish content, send messages, make payments, sign agreements, or change production systems. Those actions require separate authorized workflows and human approval.</p>
    </section>
  </main>;
}

const fieldStyle = {display:"block",width:"100%",marginTop:7,padding:12,border:"1px solid #d9e3e7",borderRadius:8,font:"13px 'DM Sans',sans-serif",color:"#183849",background:"#fbfcfc"};
