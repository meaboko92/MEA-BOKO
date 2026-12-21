import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./master-admin.css";

const DEPARTMENTS = [
 ["business","Business Administration","Company operations and reporting"],["agriculture","Agriculture","Farmers and agricultural products"],
 ["marketplace","Marketplace","General commerce and product discovery"],["ride","Ride & Logistics","Mobility and delivery"],
 ["jobs","Job Finder","Employment and recruitment"],["learn","Training & Education","Export and business training"],
 ["meagram","MEAGRAM","Professional networking"],["payments","MEAPAY","Payment status and reconciliation"],
 ["sell_rent","Sell & Rent","Property, vehicles and machinery"],["mining","Mining","Gemstones and mining directory"],
 ["creator","Creator & Media","Creative services"],["shopping","Shopping","Retail and local shops"],
 ["global_trade","Global Trade","Exporters, importers and trade intelligence"],["social_media","Social Media","Pages, channels and approval queue"],
 ["translator","Language Translator AI","Multilingual translation and language detection"],
 ["coffee","Coffee / COFDEE","Independent specialist coffee marketplace"],
 ["worship","MEA Worship","Faith and community resources"],["singerzone","SingerZone","Artist profiles and performance content"],
 ["sports","MEA Sports Club","Sports clubs, events and community updates"],["women","MEA Women","Women’s services, learning and community resources"],
 ["men","MEA Men","Men’s services, learning and community resources"],["shorts","MEA Shorts & Reels","Short-form video discovery and publishing"],
 ["awards","MEA Creative Awards","Creative award submissions and review"],["product_finder","Global Product Finder","Supplier and product discovery"],
 ["marketing_db","Marketing Database","Consent-based business and campaign records"],["leaders_db","Business Leaders Database","Public or consented professional profiles"],
 ["training_academy","Training Academy","Structured business and export training"],["logistics","MEA Logistics","Freight, delivery and trade logistics"],
 ["agreements","Business Agreements","Agreement drafts and approval workflow"],["product_builder","Product Builder AI","Product concepts and MVP planning"],
 ["payment_reminders","Payment Reminders","Human-approved payment reminders"],["video_studio","Video Studio","Video project and editing workflows"],
 ["developer_studio","Developer Studio","Software project and release management"],["creative_studio","Creative Studio","Brand and campaign production"],
 ["global_directory","Exporter & Importer Directory","Opt-in global trade profiles"],["ride","MEA Ride","Mobility and delivery discovery"]
];
const MODULES=[["Sell & Rent listings","sell_rent_listings"],["Social media posts","social_posts"],["Social accounts","social_accounts"],["Channel requests","social_channel_requests"],["Agreements","agreements"],["AI product intakes","super_ai_photo_intakes"]];
const NAV=[["overview","Overview"],["departments","Departments"],["module_registry","Module registry"],["tasks","Task management"],["approvals","Approval center"],["integrations","Integrations"],["activity","Activity log"]];
const pretty=s=>String(s||"").replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());
const when=s=>s?new Date(s).toLocaleString():"—";

export default function MasterAdmin({onBack}) {
 const [session,setSession]=useState(null),[auth,setAuth]=useState({email:"",password:""}),[section,setSection]=useState("overview");
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[counts,setCounts]=useState({}),[tasks,setTasks]=useState([]);
 const [approvals,setApprovals]=useState([]),[listingApprovals,setListingApprovals]=useState([]),[verificationApplications,setVerificationApplications]=useState([]),[verificationDocumentLinks,setVerificationDocumentLinks]=useState({}),[verificationHistory,setVerificationHistory]=useState([]),[verificationChecks,setVerificationChecks]=useState({}),[verificationNotes,setVerificationNotes]=useState({}),[activity,setActivity]=useState([]),[lastRefresh,setLastRefresh]=useState(null);
 const [showForm,setShowForm]=useState(false),[form,setForm]=useState({title:"",description:"",department_key:"business",priority:"normal",due_at:""});
 const isAdmin=session?.user?.app_metadata?.role==="admin";

 const refresh=useCallback(async user=>{
  if(!user||user.app_metadata?.role!=="admin"){setCounts({});setTasks([]);setApprovals([]);setListingApprovals([]);setVerificationApplications([]);setActivity([]);return;}
  setBusy(true);
  const countRows=await Promise.all(MODULES.map(async ([label,table])=>{
   const {count,error}=await supabase.from(table).select("id",{count:"exact",head:true});
   return [table,error?null:count];
  }));
  setCounts(Object.fromEntries(countRows));
  const [t,p,l,v,a,h]=await Promise.all([
   supabase.from("super_ai_tasks").select("*").order("created_at",{ascending:false}).limit(100),
   supabase.from("social_posts").select("id,title,body,platform_targets,status,created_at").eq("status","pending_approval").order("created_at").limit(50),
   supabase.from("sell_rent_listings").select("id,seller_id,title,category,offer_type,price_etb,price_period,city,region,description,contact_phone,created_at").eq("status","pending").order("created_at").limit(100),
   supabase.from("provider_verification_applications").select("*").eq("status","pending").order("created_at").limit(100),
   supabase.from("super_ai_admin_activity").select("*").order("created_at",{ascending:false}).limit(30),
   supabase.from("provider_verification_reviews").select("*").order("created_at",{ascending:false}).limit(50)
  ]);
  if(t.error)setNotice("Task register unavailable: "+t.error.message);else setTasks(t.data||[]);
  setApprovals(p.error?[]:(p.data||[]));setListingApprovals(l.error?[]:(l.data||[]));setVerificationApplications(v.error?[]:(v.data||[]));setVerificationHistory(h.error?[]:(h.data||[]));setActivity(a.error?[]:(a.data||[]));
  setLastRefresh(new Date());setBusy(false);
 },[]);

 useEffect(()=>{
  let active=true;
  supabase.auth.getSession().then(({data,error})=>{
   if(!active)return;if(error)setNotice(error.message);setSession(data.session||null);
   if(data.session?.user?.app_metadata?.role==="admin")refresh(data.session.user);
  });
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
   setSession(next);if(next?.user?.app_metadata?.role==="admin")refresh(next.user);
   else{setCounts({});setTasks([]);setApprovals([]);setListingApprovals([]);setActivity([]);}
  });
  return()=>{active=false;subscription.unsubscribe();};
 },[refresh]);

 const taskCounts=useMemo(()=>({open:tasks.filter(x=>x.status==="open").length,progress:tasks.filter(x=>x.status==="in_progress").length,blocked:tasks.filter(x=>x.status==="blocked").length,completed:tasks.filter(x=>x.status==="completed").length}),[tasks]);
 async function signIn(e){
  e.preventDefault();setBusy(true);setNotice("");
  const {data,error}=await supabase.auth.signInWithPassword({email:auth.email.trim(),password:auth.password});
  setBusy(false);if(error)setNotice(error.message);else{setSession(data.session);if(data.user?.app_metadata?.role!=="admin")setNotice("Signed in, but this account has no trusted administrator role.");else{setNotice("Administrator access verified.");await refresh(data.user);}}
 }
 async function audit(action,type,id,details={}){
  const {error}=await supabase.from("super_ai_admin_activity").insert({actor_id:session.user.id,action,entity_type:type,entity_id:id||null,details});
  if(error)setNotice("Action saved, but audit logging failed: "+error.message);
 }
 async function createTask(e){
  e.preventDefault();if(!isAdmin)return;if(form.title.trim().length<3)return setNotice("Enter a task title of at least 3 characters.");
  setBusy(true);const payload={title:form.title.trim(),description:form.description.trim(),department_key:form.department_key,priority:form.priority,created_by:session.user.id,due_at:form.due_at?new Date(form.due_at).toISOString():null};
  const {data,error}=await supabase.from("super_ai_tasks").insert(payload).select("*").single();
  if(error)setNotice("Could not create task: "+error.message);else{await audit("TASK_CREATED","task",data.id,{title:data.title,department:data.department_key});setForm({title:"",description:"",department_key:"business",priority:"normal",due_at:""});setShowForm(false);setNotice("Task added to the central task register.");await refresh(session.user);}
  setBusy(false);
 }
 async function updateTask(task,status){
  if(!isAdmin)return;setBusy(true);const {error}=await supabase.from("super_ai_tasks").update({status,updated_at:new Date().toISOString()}).eq("id",task.id);
  if(error)setNotice("Task update failed: "+error.message);else{await audit("TASK_STATUS_CHANGED","task",task.id,{from:task.status,to:status,title:task.title});setNotice("Task status updated.");await refresh(session.user);}setBusy(false);
 }
 async function reviewListing(item,approve){
  if(!isAdmin)return;setBusy(true);
  const reviewedAt=new Date().toISOString();const reviewNote=approve?"Approved by MEA BOKO administrator. Your listing is now published.":"Not approved. Please review your listing details and submit an updated version for another review.";const {error}=await supabase.from("sell_rent_listings").update({status:approve?"published":"rejected",reviewed_at:reviewedAt,review_note:reviewNote,updated_at:reviewedAt}).eq("id",item.id).eq("status","pending");
  if(error)setNotice("Provider listing review failed: "+error.message);else{await audit(approve?"PROVIDER_LISTING_APPROVED":"PROVIDER_LISTING_REJECTED","sell_rent_listing",item.id,{title:item.title||"Untitled"});setNotice(approve?"Provider listing approved and published.":"Provider listing rejected.");await refresh(session.user);}setBusy(false);
 }
 async function openVerificationDocument(path){
  if(!isAdmin||!path)return;
  const {data,error}=await supabase.storage.from("provider-verification-documents").createSignedUrl(path,300);
  if(error){setNotice("Could not open private verification document: "+error.message);return;}
  setVerificationDocumentLinks(prev=>({...prev,[path]:data.signedUrl}));
 }
 async function reviewProviderApplication(item,approve){
  if(!isAdmin)return;
  const checks=verificationChecks[item.id]||{};
  const required=["business_details","documents","contact"];
  if(approve&&!required.every(key=>checks[key])){setNotice("Complete all three verification checks before approving this provider.");return;}
  setBusy(true);
  const reviewedAt=new Date().toISOString();
  const reviewNote=(verificationNotes[item.id]||"").trim()||(approve?"Provider application approved by MEA BOKO administrator.":"Application not approved. Please review the submitted details and contact MEA BOKO.");
  const decision=approve?"approved":"rejected";
  const {error}=await supabase.from("provider_verification_applications").update({status:decision,reviewed_at:reviewedAt,review_note:reviewNote,updated_at:reviewedAt}).eq("id",item.id).eq("status","pending");
  if(error){setNotice("Provider verification review failed: "+error.message);setBusy(false);return;}
  let badgeError=null;
  if(approve){const badge=await supabase.from("provider_verified_accounts").upsert({user_id:item.user_id,verified_at:reviewedAt},{onConflict:"user_id"});badgeError=badge.error;}
  else{const badge=await supabase.from("provider_verified_accounts").delete().eq("user_id",item.user_id);badgeError=badge.error;}
  const history=await supabase.from("provider_verification_reviews").insert({application_id:item.id,reviewer_id:session.user.id,decision,review_note:reviewNote,checklist:checks});
  await audit(approve?"PROVIDER_VERIFICATION_APPROVED":"PROVIDER_VERIFICATION_REJECTED","provider_verification_application",item.id,{business_name:item.business_name||"Provider",checklist:checks});
  if(badgeError)setNotice("Decision saved, but provider badge update failed: "+badgeError.message);
  else if(history.error)setNotice("Decision saved, but review history could not be recorded: "+history.error.message);
  else setNotice(approve?"Provider approved, badge activated and decision recorded.":"Provider rejected and decision recorded.");
  await refresh(session.user);setBusy(false);
 }
 async function reviewPost(post,approve){
  if(!isAdmin)return;setBusy(true);
  const update=approve?{status:"approved",approved_by:session.user.id,approved_at:new Date().toISOString()}:{status:"rejected",rejection_note:"Returned by administrator for revision."};
  const {error}=await supabase.from("social_posts").update(update).eq("id",post.id).eq("status","pending_approval");
  if(error)setNotice("Approval action failed: "+error.message);else{await audit(approve?"SOCIAL_POST_APPROVED":"SOCIAL_POST_REJECTED","social_post",post.id,{title:post.title||"Untitled"});setNotice(approve?"Post approved. Publication remains a separate authorized workflow.":"Post returned for revision.");await refresh(session.user);}setBusy(false);
 }

 if(!session)return <div className="ma-shell"><header className="ma-top"><button onClick={onBack}>← MEA BOKO</button><div className="ma-brand"><b>MB</b><span>MEA BOKO<small>SUPER AI · MASTER ADMIN</small></span></div><span className="ma-secure">SECURE ADMIN ACCESS</span></header><main className="ma-login-wrap"><section className="ma-login-card"><div className="ma-symbol">✦</div><p className="ma-kicker">CENTRAL CONTROL PLANE</p><h1>Master Admin</h1><p className="ma-muted">Sign in with an existing MEA BOKO account assigned the administrator role.</p><form className="ma-form" onSubmit={signIn}><label>Email<input type="email" required autoComplete="username" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/></label><label>Password<input type="password" required autoComplete="current-password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/></label><button className="ma-primary" disabled={busy}>{busy?"Checking access…":"Sign in securely"}</button></form>{notice&&<p className="ma-notice">{notice}</p>}<p className="ma-footnote">Authorization uses trusted Supabase app metadata. Users cannot grant themselves administrator access.</p></section></main></div>;

 if(!isAdmin)return <div className="ma-shell"><header className="ma-top"><button onClick={onBack}>← MEA BOKO</button><div className="ma-brand"><b>MB</b><span>MEA BOKO<small>SUPER AI · MASTER ADMIN</small></span></div><button onClick={()=>supabase.auth.signOut()}>Sign out</button></header><main className="ma-denied"><div className="ma-symbol">!</div><h1>Administrator access required</h1><p>Your account is signed in, but trusted <code>app_metadata.role</code> is not <code>admin</code>. The project owner must assign this role through a secure administrator process. Do not change user metadata from the browser.</p>{notice&&<p className="ma-notice">{notice}</p>}</main></div>;

 return <div className="ma-shell">
  <header className="ma-top"><button onClick={onBack}>← MEA BOKO</button><div className="ma-brand"><b>MB</b><span>MEA BOKO<small>SUPER AI · MASTER ADMIN</small></span></div><div className="ma-account"><span>{session.user.email}</span><button onClick={()=>supabase.auth.signOut()}>Sign out</button></div></header>
  <div className="ma-layout"><aside className="ma-sidebar"><div className="ma-sidebar-title">CONTROL CENTER</div>{NAV.map(([id,label])=><button key={id} className={section===id?"active":""} onClick={()=>setSection(id)}>{label}</button>)}<div className="ma-sidebar-foot"><i/> Supabase session verified<br/><small>ROLE: ADMIN</small></div></aside>
   <main className="ma-main"><div className="ma-page-head"><div><p className="ma-kicker">CENTRAL INTELLIGENCE · COMMAND CENTER</p><h1>{NAV.find(x=>x[0]===section)?.[1]}</h1><p className="ma-muted">One central brain coordinating MEA BOKO specialist departments.</p></div><button className="ma-outline" disabled={busy} onClick={()=>refresh(session.user)}>{busy?"Refreshing…":"↻ Refresh data"}</button></div>
    {notice&&<div className="ma-notice ma-banner">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
    {section==="overview"&&<><div className="ma-welcome"><div><i/> CENTRAL AI CONTROL PLANE</div><h2>One clear view of your operations.</h2><p>Coordinate departments, monitor work and keep sensitive actions under human approval.</p></div><div className="ma-stat-grid">{MODULES.map(([label,table])=><article className="ma-stat" key={table}><small>{label}</small><strong>{counts[table]===undefined?"—":counts[table]===null?"N/A":counts[table]}</strong><span>Live database count</span></article>)}</div><div className="ma-two-col"><section className="ma-panel"><div className="ma-panel-head"><h2>Task overview</h2><button onClick={()=>{setSection("tasks");setShowForm(true);}}>＋ New task</button></div><div className="ma-task-stats">{[["Open",taskCounts.open],["In progress",taskCounts.progress],["Blocked",taskCounts.blocked],["Completed",taskCounts.completed]].map(([l,n])=><div key={l}><b>{n}</b><small>{l}</small></div>)}</div><p className="ma-muted">Last refreshed: {when(lastRefresh)}</p></section><section className="ma-panel"><div className="ma-panel-head"><h2>Approval center</h2><button onClick={()=>setSection("approvals")}>View queue →</button></div><div className="ma-approval-number">{approvals.length}</div><p className="ma-muted">Posts awaiting administrator review. Approval is not proof of publication.</p></section></div><section className="ma-panel"><div className="ma-panel-head"><h2>Department directory</h2><button onClick={()=>setSection("departments")}>All departments →</button></div><div className="ma-dept-grid">{DEPARTMENTS.slice(0,8).map(([key,name,desc])=><div className="ma-dept" key={key}><b>✦</b><span><strong>{name}</strong><small>{desc}</small></span></div>)}</div></section></>}
    {section==="departments"&&<section className="ma-panel"><div className="ma-panel-head"><h2>Specialist department registry</h2><span className="ma-chip">One central AI</span></div><p className="ma-muted">These are logical departments coordinated by MEA BOKO SUPER AI. Registry entries do not imply that separate agent runtimes have been deployed.</p><div className="ma-dept-list">{DEPARTMENTS.map(([key,name,desc])=><article key={key}><b>✦</b><span><strong>{name}</strong><small>{desc}</small><code>{key}</code></span><em>Registered module</em></article>)}</div></section>}
    {section==="module_registry"&&<section className="ma-panel"><div className="ma-panel-head"><div><h2>Central module registry</h2><p className="ma-muted">Read-only inventory of the departments listed in this app. Listing a department does not prove that its backend, Central AI connection or external integrations are live.</p></div><span className="ma-chip">{DEPARTMENTS.length} catalogue entries</span></div><div className="ma-welcome"><div><i/> VERIFICATION STANDARD</div><h2>Catalogue status is not production status.</h2><p>All entries below are registered in the department catalogue. Runtime, backend and integration health remain unverified until supported by a current test or health-check record.</p></div><div className="ma-stat-grid"><article className="ma-stat"><small>Catalogue entries</small><strong>{DEPARTMENTS.length}</strong><span>Names found in Master Admin</span></article><article className="ma-stat"><small>Backend verified</small><strong>0</strong><span>No live evidence stored in this view</span></article><article className="ma-stat"><small>Central AI verified</small><strong>0</strong><span>Requires scoped connection test</span></article><article className="ma-stat"><small>Production ready</small><strong>0</strong><span>Requires full acceptance checks</span></article></div><div className="ma-dept-list">{DEPARTMENTS.map(([key,name,desc],index)=><article key={key+"-"+index}><b>✦</b><span><strong>{name}</strong><small>{desc}</small><code>{key}</code></span><em>Catalogue entry · not verified</em></article>)}</div><p className="ma-muted">This view is intentionally read-only. It does not probe or change Supabase, Cloudflare, Make, Telegram, Coffee services or other production systems.</p></section>}
    {section==="tasks"&&<section className="ma-panel"><div className="ma-panel-head"><div><h2>Central task register</h2><p className="ma-muted">Assign work to a department and track progress.</p></div><button className="ma-primary" onClick={()=>setShowForm(!showForm)}>＋ Create task</button></div>{showForm&&<form className="ma-task-form" onSubmit={createTask}><label>Task title<input required minLength="3" maxLength="180" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Department<select value={form.department_key} onChange={e=>setForm({...form,department_key:e.target.value})}>{DEPARTMENTS.map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label><label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select></label><label>Due date<input type="date" value={form.due_at} onChange={e=>setForm({...form,due_at:e.target.value})}/></label><label className="ma-wide">Description<textarea rows="3" maxLength="4000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><div className="ma-wide ma-form-actions"><button type="button" className="ma-outline" onClick={()=>setShowForm(false)}>Cancel</button><button className="ma-primary" disabled={busy}>Save task</button></div></form>}<div className="ma-table-wrap"><table className="ma-table"><thead><tr><th>Task</th><th>Department</th><th>Priority</th><th>Status</th><th>Created</th><th>Update</th></tr></thead><tbody>{tasks.map(task=><tr key={task.id}><td><b>{task.title}</b><small>{task.description||"No description"}</small></td><td>{pretty(task.department_key)}</td><td><span className={"ma-pill "+task.priority}>{task.priority}</span></td><td>{pretty(task.status)}</td><td>{when(task.created_at)}</td><td><select value={task.status} disabled={busy} onChange={e=>updateTask(task,e.target.value)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table>{!tasks.length&&<div className="ma-empty">No tasks have been created yet.</div>}</div></section>}
    {section==="approvals"&&<section className="ma-panel"><div className="ma-panel-head"><div><h2>Provider listing approvals</h2><p className="ma-muted">Review workshops, equipment and service listings before public publication.</p></div><span className="ma-chip">{listingApprovals.length} pending</span></div><div className="ma-approval-list">{listingApprovals.map(item=><article key={item.id}><div className="ma-panel-head"><b>{item.title}</b><span className="ma-chip">Provider review</span></div><p>{[item.category,item.offer_type,item.city,item.region].filter(Boolean).join(" · ")}</p><p>{item.description}</p><strong>ETB {Number(item.price_etb||0).toLocaleString("en-ET")}</strong><small>Submitted {when(item.created_at)}</small><div className="ma-form-actions"><button className="ma-outline" disabled={busy} onClick={()=>reviewListing(item,false)}>Reject listing</button><button className="ma-primary" disabled={busy} onClick={()=>reviewListing(item,true)}>Approve & publish</button></div></article>)}</div>{!listingApprovals.length&&<div className="ma-empty">No provider listings are waiting for approval.</div>}<div className="ma-divider"></div><div className="ma-panel-head"><div><h2>Provider verification applications</h2><p className="ma-muted">Review submitted business details. Approval is a marketplace decision, not a government licence or identity guarantee.</p></div><span className="ma-chip">{verificationApplications.length} pending</span></div><div className="ma-approval-list">{verificationApplications.map(item=><article key={item.id}><div className="ma-panel-head"><b>{item.business_name}</b><span className="ma-chip">{item.registration_type}</span></div><p>{[item.city,item.contact_phone].filter(Boolean).join(" · ")}</p>{item.registration_reference&&<p>Registration reference: {item.registration_reference}</p>}{item.website&&<p>Website: {item.website}</p>}<div className="ma-review-checks"><label><input type="checkbox" checked={!!verificationChecks[item.id]?.business_details} onChange={e=>setVerificationChecks(prev=>({...prev,[item.id]:{...prev[item.id],business_details:e.target.checked}}))}/> Business details reviewed</label><label><input type="checkbox" checked={!!verificationChecks[item.id]?.documents} onChange={e=>setVerificationChecks(prev=>({...prev,[item.id]:{...prev[item.id],documents:e.target.checked}}))}/> Supporting documents reviewed</label><label><input type="checkbox" checked={!!verificationChecks[item.id]?.contact} onChange={e=>setVerificationChecks(prev=>({...prev,[item.id]:{...prev[item.id],contact:e.target.checked}}))}/> Contact details checked</label></div><label className="ma-review-note">Administrator review note<textarea rows="2" maxLength="1500" value={verificationNotes[item.id]||""} onChange={e=>setVerificationNotes(prev=>({...prev,[item.id]:e.target.value}))}/></label><div className="ma-platforms">{(item.document_paths||[]).map((path,index)=><span key={path}>{verificationDocumentLinks[path]?<a href={verificationDocumentLinks[path]} target="_blank" rel="noopener noreferrer">Open document {index+1} (5-minute link)</a>:<button type="button" className="ma-outline" onClick={()=>openVerificationDocument(path)}>Review document {index+1}</button>}</span>)}</div><small>Submitted {when(item.created_at)}</small><div className="ma-form-actions"><button className="ma-outline" disabled={busy} onClick={()=>reviewProviderApplication(item,false)}>Reject application</button><button className="ma-primary" disabled={busy} onClick={()=>reviewProviderApplication(item,true)}>Approve provider</button></div></article>)}</div>{!verificationApplications.length&&<div className="ma-empty">No provider verification applications are waiting for review.</div>}<div className="ma-divider"></div><div className="ma-panel-head"><div><h2>Provider verification decision history</h2><p className="ma-muted">Recent administrator decisions and review notes.</p></div><span className="ma-chip">{verificationHistory.length} records</span></div><div className="ma-approval-list">{verificationHistory.map(entry=><article key={entry.id}><div className="ma-panel-head"><b>{pretty(entry.decision)}</b><small>{when(entry.created_at)}</small></div><p>{entry.review_note||"No review note"}</p><small>Checklist: {Object.entries(entry.checklist||{}).filter(([,v])=>v).map(([k])=>pretty(k)).join(", ")||"No checks recorded"}</small></article>)}</div>{!verificationHistory.length&&<div className="ma-empty">No verification decisions recorded yet.</div>}<div className="ma-divider"></div><div className="ma-panel-head"><div><h2>Social publishing approvals</h2><p className="ma-muted">Human review queue. Publishing is a separate authorized workflow.</p></div><span className="ma-chip">{approvals.length} pending</span></div><div className="ma-approval-list">{approvals.map(post=><article key={post.id}><div className="ma-panel-head"><b>{post.title||"Untitled social post"}</b><span className="ma-chip">Awaiting review</span></div><p>{post.body}</p><div className="ma-platforms">{(post.platform_targets||[]).map(x=><span key={x}>{pretty(x)}</span>)}</div><small>Submitted {when(post.created_at)}</small><div className="ma-form-actions"><button className="ma-outline" disabled={busy} onClick={()=>reviewPost(post,false)}>Return for revision</button><button className="ma-primary" disabled={busy} onClick={()=>reviewPost(post,true)}>Approve post</button></div></article>)}</div>{!approvals.length&&<div className="ma-empty">No social posts are waiting for approval.</div>}</section>}
    {section==="integrations"&&<section className="ma-panel"><div className="ma-panel-head"><h2>Integration registry</h2><span className="ma-chip">No credentials displayed</span></div><p className="ma-muted">Known architecture and verification limits. Saved configuration is not treated as proof of live provider health.</p><div className="ma-integration-grid">{[["DB","Supabase","Authentication, database and Edge Functions","Connected session"],["GH","GitHub","Source repository and version control","External health not checked"],["MK","Make","Workflow automation and webhooks","External health not checked"],["TG","Telegram Gateway","Bot and channel communications","External health not checked"],["AI","MEA BOKO SUPER AI","Central AI Edge Function","Deployed · request health not checked"],["SOC","Social platforms","Facebook, Instagram, TikTok, YouTube, Telegram, LinkedIn and X","Approval-first workflow"]].map(([icon,name,desc,status])=><article key={name}><b>{icon}</b><span><strong>{name}</strong><small>{desc}</small></span><em>{status}</em></article>)}</div></section>}
    {section==="activity"&&<section className="ma-panel"><div className="ma-panel-head"><h2>Administrator activity log</h2><span className="ma-chip">Latest 30 events</span></div><div className="ma-activity-list">{activity.map(item=><article key={item.id}><i/><span><strong>{pretty(item.action)}</strong><small>{item.entity_type}{item.details?.title?" · "+item.details.title:""}</small></span><time>{when(item.created_at)}</time></article>)}</div>{!activity.length&&<div className="ma-empty">No administrator activity has been recorded yet.</div>}</section>}
    <footer className="ma-footer"><span>MEA BOKO SUPER AI · MASTER ADMIN</span><span>Owner-controlled · approval-first · audit-aware</span></footer>
   </main>
  </div>
 </div>;
}
