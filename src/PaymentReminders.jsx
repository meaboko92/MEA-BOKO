import React,{useEffect,useMemo,useState} from "react";
import {supabase} from "./lib/supabase.js";
import "./payment-reminders.css";

const dayISO=d=>{const x=new Date(d);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");};
const stageFor=days=>days<=0?"due_today":days<=7?"overdue_1_7":days<=30?"overdue_8_30":"overdue_31_plus";
const stageLabel=s=>({due_today:"Due today",overdue_1_7:"1–7 days overdue",overdue_8_30:"8–30 days overdue",overdue_31_plus:"Over 30 days overdue"}[s]||s);
const money=(n,c)=>Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})+" "+(c||"ETB");

export default function PaymentReminders({onBack}){
 const [session,setSession]=useState(null),[docs,setDocs]=useState([]),[reminders,setReminders]=useState([]);
 const [notice,setNotice]=useState("Sign in to prepare payment reminders."),[busy,setBusy]=useState(false);
 const [auth,setAuth]=useState({email:"",password:""}),[authMode,setAuthMode]=useState("signin");
 const [filter,setFilter]=useState("pending_approval");

 async function refresh(user){
  if(!user){setDocs([]);setReminders([]);return;}
  const [d,r]=await Promise.all([
   supabase.from("product_inventory_documents").select("*,product_business_parties(display_name,contact_name,email,phone),product_inventory_payments(amount)").eq("status","confirmed").order("created_at",{ascending:false}).limit(500),
   supabase.from("product_payment_reminders").select("*").order("created_at",{ascending:false}).limit(300)
  ]);
  if(d.error||r.error){setNotice("Reminder workspace could not load: "+(d.error?.message||r.error?.message));return;}
  setDocs(d.data||[]);setReminders(r.data||[]);
 }
 useEffect(()=>{let live=true;supabase.auth.getSession().then(({data})=>{if(!live)return;setSession(data.session||null);refresh(data.session?.user||null);});const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s);refresh(s?.user||null);});return()=>{live=false;subscription.unsubscribe();};},[]);
 async function authenticate(e){e.preventDefault();setBusy(true);const res=authMode==="signup"?await supabase.auth.signUp({email:auth.email.trim(),password:auth.password}):await supabase.auth.signInWithPassword({email:auth.email.trim(),password:auth.password});setBusy(false);setNotice(res.error?res.error.message:(authMode==="signup"?"Account created. Check email confirmation if enabled.":"Signed in."));}
 const candidates=useMemo(()=>{
  const today=dayISO(new Date());
  return docs.map(d=>{
   const paid=(d.product_inventory_payments||[]).reduce((n,p)=>n+Number(p.amount||0),0);
   const outstanding=Math.max(0,Number(d.total||0)-paid);
   const due=d.due_date||String(d.created_at||"").slice(0,10);
   const overdue=Math.floor((new Date(today+"T00:00:00")-new Date(due+"T00:00:00"))/86400000);
   const stage=stageFor(overdue);
   const party=d.product_business_parties||{};
   const isSale=d.document_type==="sale";
   const name=party.display_name||d.counterparty_name||"Account";
   const subject=isSale?"Payment reminder":"Supplier payment follow-up";
   const greeting=party.contact_name?("Dear "+party.contact_name+","):"Hello "+name+",";
   const body=isSale
    ? greeting+"\n\nThis is a courteous reminder that invoice "+(d.reference||d.id.slice(0,8))+" has an outstanding balance of "+money(outstanding,d.currency)+". The recorded due date is "+due+". Please let us know when payment is expected, or contact us if you believe our records need correction.\n\nThank you,\nMEA BOKO"
    : "INTERNAL FINANCE FOLLOW-UP\n\nSupplier "+name+" has an outstanding payable of "+money(outstanding,d.currency)+" for reference "+(d.reference||d.id.slice(0,8))+". Recorded due date: "+due+". Please review the payable and coordinate settlement with the supplier.\n\nMEA BOKO Finance";
   return {doc:d,outstanding,due,overdue,stage,name,subject,body,party,isSale};
  }).filter(x=>x.outstanding>0&&x.overdue>=0);
 },[docs]);
 const existing=new Set(reminders.map(r=>r.document_id+"|"+r.reminder_stage));
 const pendingCount=reminders.filter(r=>r.status==="pending_approval").length;
 async function prepare(){
  if(!session?.user)return;
  const rows=candidates.filter(x=>!existing.has(x.doc.id+"|"+x.stage)).map(x=>({owner_id:session.user.id,document_id:x.doc.id,party_id:x.doc.party_id||null,reminder_stage:x.stage,recipient_name:x.isSale?x.name:"Internal finance team",recipient_email:x.isSale?(x.party.email||null):null,recipient_phone:x.isSale?(x.party.phone||null):null,channel:"manual",subject:x.subject,message_body:x.body,due_date:x.due,outstanding_amount:x.outstanding,currency:x.doc.currency||"ETB",status:"pending_approval"}));
  if(!rows.length){setNotice("No new due reminders to prepare. Existing reminder stages are already in the queue.");return;}
  setBusy(true);const {error}=await supabase.from("product_payment_reminders").upsert(rows,{onConflict:"owner_id,document_id,reminder_stage",ignoreDuplicates:true});setBusy(false);
  if(error){setNotice("Could not prepare reminders: "+error.message);return;}
  setNotice(rows.length+" reminder draft(s) added to the approval queue. Nothing was sent.");await refresh(session.user);
 }
 async function setStatus(item,status){
  if(!session?.user)return;
  setBusy(true);const patch={status,updated_at:new Date().toISOString(),...(status==="approved"?{approved_by:session.user.id,approved_at:new Date().toISOString()}:{})};
  const {error}=await supabase.from("product_payment_reminders").update(patch).eq("id",item.id).eq("status","pending_approval");
  setBusy(false);setNotice(error?"Could not update reminder: "+error.message:(status==="approved"?"Reminder approved. Sending is still a separate step.":"Reminder dismissed."));await refresh(session.user);
 }
 async function copyMessage(item){try{await navigator.clipboard.writeText(item.message_body);setNotice("Reminder text copied. It has not been sent.");}catch{setNotice("Copy was unavailable in this browser. Open the reminder and copy its text manually.");}}
 const visible=reminders.filter(r=>filter==="all"||r.status===filter);
 return <div className="pr-shell">
  <header className="pr-header"><button onClick={onBack}>← MEA BOKO</button><div><b>MEA BOKO</b><small>PAYMENT REMINDER DEPARTMENT</small></div><span>APPROVAL FIRST</span></header>
  <section className="pr-hero"><p>FINANCE OPERATIONS · CENTRAL AI DEPARTMENT</p><h1>Payment reminders.<br/><em>Prepared, reviewed, controlled.</em></h1><div>Identify unpaid invoices and supplier payables, prepare follow-up drafts, and review each reminder before any external communication.</div></section>
  {!session?<section className="pr-auth"><h2>Sign in to your finance workspace</h2><p>Use your MEA BOKO account. Never enter email-provider passwords, bot tokens or platform secrets here.</p><form onSubmit={authenticate}><input type="email" required placeholder="Email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/><input type="password" required minLength="8" placeholder="Password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/><button disabled={busy}>{authMode==="signup"?"Create account":"Sign in"}</button><button type="button" className="pr-link" onClick={()=>setAuthMode(authMode==="signup"?"signin":"signup")}>{authMode==="signup"?"Already registered? Sign in":"Create an account"}</button></form></section>:<>
   <section className="pr-stats"><article><small>Due / overdue accounts</small><b>{candidates.length}</b></article><article><small>Awaiting approval</small><b>{pendingCount}</b></article><article><small>Prepared drafts</small><b>{reminders.length}</b></article></section>
   <section className="pr-panel"><div className="pr-panel-head"><div><p>REMINDER GENERATION</p><h2>Prepare reminder drafts</h2></div><button disabled={busy} onClick={prepare}>{busy?"Working…":"Prepare new reminders"}</button></div><p>Uses confirmed documents with unpaid balances. Existing reminder stages are not duplicated. Customer messages are drafts; supplier items are internal finance follow-ups. Older documents without a due date use their document date.</p>{candidates.length===0?<p className="pr-empty">No due or overdue balances found in the loaded confirmed documents.</p>:<div className="pr-candidate-list">{candidates.slice(0,30).map(x=><article key={x.doc.id}><div><b>{x.isSale?"Customer receivable":"Supplier payable"} · {x.name}</b><small>{x.doc.reference||"No reference"} · Due {x.due} · {stageLabel(x.stage)}</small></div><strong>{money(x.outstanding,x.doc.currency)}</strong><small>{existing.has(x.doc.id+"|"+x.stage)?"Draft stage already prepared":"New reminder available"}</small></article>)}</div>}</section>
   <section className="pr-panel"><div className="pr-panel-head"><div><p>CONTROLLED OUTBOX</p><h2>Reminder approval queue</h2></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="pending_approval">Awaiting approval</option><option value="approved">Approved</option><option value="dismissed">Dismissed</option><option value="all">All reminders</option></select></div>
   {visible.length===0?<p className="pr-empty">No reminders in this view.</p>:visible.map(r=><article className="pr-reminder" key={r.id}><div className="pr-reminder-top"><div><b>{r.recipient_name}</b><small>{stageLabel(r.reminder_stage)} · Due {r.due_date} · {r.currency}</small></div><span className={"pr-status "+r.status}>{r.status.replace("_"," ")}</span></div><h3>{r.subject}</h3><pre>{r.message_body}</pre><div className="pr-reminder-actions"><button onClick={()=>copyMessage(r)}>Copy text</button>{r.status==="pending_approval"&&<><button disabled={busy} onClick={()=>setStatus(r,"approved")}>Approve draft</button><button className="pr-dismiss" disabled={busy} onClick={()=>setStatus(r,"dismissed")}>Dismiss</button></>}</div><small>Contact on file: {r.recipient_email||r.recipient_phone||"No customer contact saved"} · Channel: manual copy</small></article>)}
   </section>
  </>}
  <p className="pr-notice">{notice}</p><footer>MEA BOKO SUPER AI · No reminder is sent by this department yet. Approval records authorization only; delivery integration is a separate stage.</footer>
 </div>;
}
