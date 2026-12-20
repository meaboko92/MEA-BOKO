import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

const card={background:"#fff",border:"1px solid #e6e8ee",borderRadius:14,padding:18};
const label={fontSize:12,color:"#64748b",textTransform:"uppercase",letterSpacing:".08em"};
const button={border:0,borderRadius:9,padding:"9px 13px",fontWeight:700,cursor:"pointer"};
export default function GovernanceCenter({onBack}){
 const [session,setSession]=useState(null),[controls,setControls]=useState([]),[commissions,setCommissions]=useState([]),[compliance,setCompliance]=useState([]),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const admin=session?.user?.app_metadata?.role==="admin";
 const refresh=useCallback(async(user)=>{
  if(user?.app_metadata?.role!=="admin")return;
  setBusy(true);setNotice("");
  const [c,r,k]=await Promise.all([
   supabase.from("platform_control_settings").select("id,setting_key,setting_label,category,is_enabled,description,updated_at").order("category").order("setting_label"),
   supabase.from("commission_rules").select("id,rule_key,service_category,calculation_type,rate,fixed_amount,currency,applies_to,jurisdiction,is_enabled").order("service_category"),
   supabase.from("compliance_requirements").select("id,requirement_key,jurisdiction,domain,title,summary,source_name,source_url,status,verified_on,review_due").order("jurisdiction").order("domain")
  ]);
  if(c.error)setNotice("Control settings could not load: "+c.error.message);else setControls(c.data||[]);
  if(r.error)setNotice(v=>v||("Commission registry could not load: "+r.error.message));else setCommissions(r.data||[]);
  if(k.error)setNotice(v=>v||("Compliance registry could not load: "+k.error.message));else setCompliance(k.data||[]);
  setBusy(false);
 },[]);
 useEffect(()=>{
  let alive=true;
  supabase.auth.getSession().then(({data,error})=>{if(!alive)return;if(error)setNotice(error.message);setSession(data.session||null);if(data.session?.user?.app_metadata?.role==="admin")refresh(data.session.user);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s);if(s?.user?.app_metadata?.role==="admin")refresh(s.user);else{setControls([]);setCommissions([]);setCompliance([]);}});
  return()=>{alive=false;subscription.unsubscribe();};
 },[refresh]);
 async function signIn(e){e.preventDefault();setBusy(true);setNotice("");const {data,error}=await supabase.auth.signInWithPassword({email:e.currentTarget.email.value.trim(),password:e.currentTarget.password.value});setBusy(false);if(error)setNotice(error.message);else if(data.user?.app_metadata?.role!=="admin")setNotice("Signed in, but this account is not assigned the trusted administrator role.");else{setSession(data.session);await refresh(data.user);}}
 async function toggle(item){if(!admin||busy)return;setBusy(true);const {error}=await supabase.from("platform_control_settings").update({is_enabled:!item.is_enabled,updated_by:session.user.id,updated_at:new Date().toISOString()}).eq("id",item.id);if(error)setNotice("Could not save setting: "+error.message);else{setNotice("Configuration saved. This flag does not activate a live service until its runtime integration is implemented.");await refresh(session.user);}setBusy(false);}
 const groups=[...new Set(controls.map(x=>x.category))];
 return <div style={{minHeight:"100vh",background:"#f5f7fb",color:"#172033",fontFamily:"Inter,system-ui,sans-serif"}}>
  <header style={{background:"#101c36",color:"white",padding:"16px max(20px,calc((100% - 1120px)/2))",display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><div><b style={{color:"#e2bd69"}}>MEA BOKO</b><div style={{fontSize:11,letterSpacing:".12em",opacity:.8}}>GOVERNANCE & CONTROL CENTER</div></div><div style={{display:"flex",gap:8}}><button style={{...button,background:"transparent",color:"white",border:"1px solid #64748b"}} onClick={onBack}>← Back</button>{session&&<button style={{...button,background:"#e2bd69",color:"#101c36"}} onClick={()=>supabase.auth.signOut()}>Sign out</button>}</div></header>
  <main style={{maxWidth:1120,margin:"28px auto",padding:"0 18px 50px"}}>
   <p style={label}>CENTRAL AI · ADMINISTRATOR WORKSPACE</p><h1 style={{fontSize:32,margin:"6px 0 8px"}}>Governance & Control Center</h1><p style={{color:"#64748b",lineHeight:1.6}}>Review platform configuration, commission rules and compliance records. Sensitive changes remain administrator-only.</p>
   {!session?<section style={{...card,maxWidth:440,marginTop:22}}><h2>Administrator sign-in</h2><form onSubmit={signIn} style={{display:"grid",gap:12}}><label>Email<input name="email" type="email" required autoComplete="username" style={{display:"block",width:"100%",padding:11,marginTop:5,border:"1px solid #cbd5e1",borderRadius:8}}/></label><label>Password<input name="password" type="password" required autoComplete="current-password" style={{display:"block",width:"100%",padding:11,marginTop:5,border:"1px solid #cbd5e1",borderRadius:8}}/></label><button disabled={busy} style={{...button,background:"#142344",color:"white"}}>{busy?"Checking…":"Sign in securely"}</button></form></section>:!admin?<section style={{...card,marginTop:22}}><h2>Administrator role required</h2><p>This account does not have trusted <code>app_metadata.role = admin</code>. Ask the project owner to assign administrator access securely.</p></section>:<>
   <div style={{display:"flex",gap:10,flexWrap:"wrap",margin:"20px 0"}}>{[[controls.length,"Control flags"],[commissions.length,"Commission rules"],[compliance.length,"Compliance records"]].map(([n,t])=><div key={t} style={{...card,flex:"1 1 180px"}}><strong style={{fontSize:28}}>{n}</strong><div style={{color:"#64748b"}}>{t}</div></div>)}</div>
   <section style={{...card,marginBottom:18}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}><div><h2 style={{margin:"0 0 5px"}}>Platform configuration</h2><p style={{margin:0,color:"#64748b"}}>Stored flags only; no existing live module is switched off or activated by this screen.</p></div><button style={{...button,background:"#142344",color:"white"}} onClick={()=>refresh(session.user)} disabled={busy}>↻ Refresh</button></div>
    {groups.map(g=><div key={g} style={{marginTop:22}}><h3 style={{textTransform:"capitalize",color:"#8b6b2e"}}>{g}</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:10}}>{controls.filter(x=>x.category===g).map(item=><article key={item.id} style={{border:"1px solid #e6e8ee",borderRadius:11,padding:13,display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}><div><b>{item.setting_label}</b><p style={{fontSize:12,color:"#64748b",margin:"5px 0 0"}}>{item.description}</p><small style={{color:"#94a3b8"}}>{item.setting_key}</small></div><button disabled={busy} onClick={()=>toggle(item)} style={{...button,background:item.is_enabled?"#dff5e8":"#eef1f6",color:item.is_enabled?"#166534":"#475569",whiteSpace:"nowrap"}}>{item.is_enabled?"Configured ON":"Configured OFF"}</button></article>)}</div></div>)}
   </section>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))",gap:16}}>
    <section style={card}><h2>Commission rule registry</h2><p style={{color:"#64748b",fontSize:13}}>No rates are assumed or activated. Add only after owner approval and legal review.</p>{commissions.length?commissions.map(x=><div key={x.id} style={{borderTop:"1px solid #e6e8ee",padding:"12px 0"}}><b>{x.service_category}</b><div style={{fontSize:12,color:"#64748b"}}>{x.calculation_type} · {x.applies_to} · {x.jurisdiction} · {x.is_enabled?"Enabled":"Disabled"}</div></div>):<p style={{color:"#64748b"}}>No commission rates configured.</p>}</section>
    <section style={card}><h2>Compliance register</h2><p style={{color:"#64748b",fontSize:13}}>Unverified entries must not be treated as legal approval.</p>{compliance.length?compliance.map(x=><div key={x.id} style={{borderTop:"1px solid #e6e8ee",padding:"12px 0"}}><b>{x.title}</b><div style={{fontSize:12,color:"#64748b"}}>{x.jurisdiction} · {x.domain} · {x.status}</div>{x.source_url&&<a href={x.source_url} target="_blank" rel="noreferrer">Source ↗</a>}</div>):<p style={{color:"#64748b"}}>No compliance records entered yet.</p>}</section>
   </div></>}
   {notice&&<p role="status" style={{...card,marginTop:16,borderColor:"#d6b66c"}}>{notice}</p>}
   <p style={{fontSize:12,color:"#94a3b8",marginTop:22}}>MEA BOKO · Navy / gold / white · Coffee Ethiopia infrastructure remains separate.</p>
  </main>
 </div>;
}
