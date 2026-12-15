import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./social-media.css";

const PLATFORMS = [
  ["facebook","Facebook","Page / Group"],["instagram","Instagram","Professional account"],
  ["tiktok","TikTok","Business account"],["youtube","YouTube","Channel"],
  ["telegram","Telegram","Channel / Bot"],["linkedin","LinkedIn","Company page"],
  ["x","X","Profile"],["whatsapp_business","WhatsApp Business","Business messaging"],
  ["wechat","WeChat","Official account"],["linktree","Linktree","Link-in-bio page"]
];
const EMPTY = { title:"", body:"", platform_targets:["facebook"], media_url:"" };
const label = key => PLATFORMS.find(p=>p[0]===key)?.[1] || key;

export default function SocialMedia({ onBack }) {
  const [session,setSession] = useState(null);
  const [posts,setPosts] = useState([]);
  const [accounts,setAccounts] = useState([]);
  const [requests,setRequests] = useState([]);
  const [form,setForm] = useState(EMPTY);
  const [request,setRequest] = useState({platform:"facebook",channel_type:"page_or_channel",requested_name:"",purpose:""});
  const [tab,setTab] = useState("overview");
  const [queueFilter,setQueueFilter] = useState("all");
  const [outbox,setOutbox] = useState(null);
  const [outboxNotice,setOutboxNotice] = useState("");
  const [notice,setNotice] = useState("Sign in to manage your social workspace.");
  const [busy,setBusy] = useState(false);
  const [isAdmin,setIsAdmin] = useState(false);
  const [auth,setAuth] = useState({email:"",password:""});
  const [authMode,setAuthMode] = useState("signin");

  async function refresh(user) {
    if (!user) { setPosts([]); setAccounts([]); setRequests([]); return; }
    const [p,a,r] = await Promise.all([
      supabase.from("social_posts").select("*").order("created_at",{ascending:false}).limit(100),
      supabase.from("social_accounts").select("*").order("created_at",{ascending:false}).limit(100),
      supabase.from("social_channel_requests").select("*").order("created_at",{ascending:false}).limit(100)
    ]);
    if (p.error || a.error || r.error) setNotice("Social workspace database needs attention: " + (p.error?.message || a.error?.message || r.error?.message));
    setPosts(p.data || []); setAccounts(a.data || []); setRequests(r.data || []);
  }

  useEffect(()=>{
    let live=true;
    supabase.auth.getSession().then(({data})=>{
      if (!live) return;
      const user=data.session?.user || null;
      setSession(data.session || null);
      setIsAdmin(user?.app_metadata?.role === "admin");
      refresh(user);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
      setSession(next);
      setIsAdmin(next?.user?.app_metadata?.role === "admin");
      refresh(next?.user || null);
    });
    return ()=>{live=false;subscription.unsubscribe();};
  },[]);

  const counts=useMemo(()=>({
    drafts:posts.filter(p=>p.status==="draft").length,
    review:posts.filter(p=>p.status==="pending_approval").length,
    approved:posts.filter(p=>["approved","scheduled"].includes(p.status)).length,
    published:posts.filter(p=>p.status==="published").length
  }),[posts]);


  async function refreshOutbox() {
    if (!session?.user || !isAdmin) return;
    setOutboxNotice("Checking private approval outbox…");
    const {data,error}=await supabase.functions.invoke("social-approval-status");
    if (error) {
      setOutboxNotice("Outbox status unavailable. Confirm administrator access and try again.");
      return;
    }
    setOutbox(data || null);
    setOutboxNotice("");
  }

  useEffect(()=>{
    if (tab==="queue" && isAdmin && session?.user) refreshOutbox();
  },[tab,isAdmin,session?.user?.id]);

  async function authenticate(e) {
    e.preventDefault(); setBusy(true);
    const result=authMode==="signup"
      ? await supabase.auth.signUp({email:auth.email.trim(),password:auth.password})
      : await supabase.auth.signInWithPassword({email:auth.email.trim(),password:auth.password});
    setBusy(false);
    setNotice(result.error ? result.error.message : (authMode==="signup" ? "Account created. Check your email if confirmation is enabled." : "Signed in."));
  }

  async function savePost(e) {
    e.preventDefault();
    if (!session) return setNotice("Sign in before saving a post.");
    if (!form.body.trim() || !form.platform_targets.length) return setNotice("Add post content and select at least one platform.");
    setBusy(true);
    const {error}=await supabase.from("social_posts").insert({
      owner_id:session.user.id,title:form.title.trim() || null,body:form.body.trim(),
      platform_targets:form.platform_targets,media_url:form.media_url.trim() || null,status:"pending_approval"
    });
    setBusy(false);
    if (error) setNotice("Could not submit draft: "+error.message);
    else { setForm(EMPTY); setNotice("Submitted to the administrator approval queue. Nothing has been published."); await refresh(session.user); setTab("queue"); }
  }

  async function saveChannelRequest(e) {
    e.preventDefault();
    if (!session) return setNotice("Sign in before requesting a page or channel.");
    setBusy(true);
    const {error}=await supabase.from("social_channel_requests").insert({...request,owner_id:session.user.id,status:"pending_review"});
    setBusy(false);
    if (error) setNotice("Request not saved: "+error.message);
    else { setRequest({platform:"facebook",channel_type:"page_or_channel",requested_name:"",purpose:""}); setNotice("Page/channel creation request submitted for review."); await refresh(session.user); setTab("channels"); }
  }

  async function approvePost(post) {
    setBusy(true);
    const {error}=await supabase.from("social_posts").update({status:"approved",approved_by:session.user.id,approved_at:new Date().toISOString()}).eq("id",post.id).eq("status","pending_approval");
    setBusy(false);
    setNotice(error ? "Approval failed: "+error.message : "Approved. Publishing remains a separate authorized step.");
    await refresh(session.user);
  }

  async function rejectPost(post) {
    const note=window.prompt("Reason for returning this post to its owner?") || "Please revise and resubmit.";
    setBusy(true);
    const {error}=await supabase.from("social_posts").update({status:"rejected",rejection_note:note}).eq("id",post.id).eq("status","pending_approval");
    setBusy(false);
    setNotice(error ? "Could not return post: "+error.message : "Post returned for revision.");
    await refresh(session.user);
  }

  function togglePlatform(key) {
    setForm(current=>({...current,platform_targets:current.platform_targets.includes(key)?current.platform_targets.filter(x=>x!==key):[...current.platform_targets,key]}));
  }

  return <div className="sm-shell">
    <header className="sm-header">
      <button className="sm-back" onClick={onBack}>← MEA BOKO</button>
      <div className="sm-brand"><span>MB</span><div>MEA BOKO<small>SOCIAL MEDIA SUPER APP</small></div></div>
      <div className="sm-user">{session ? <><span>{session.user.email}</span><button onClick={()=>supabase.auth.signOut()}>Sign out</button></> : <span>ADMIN APPROVAL MODE</span>}</div>
    </header>
    <section className="sm-hero">
      <p className="sm-kicker">ONE SOCIAL CONTROL CENTER · TEN PLATFORMS</p>
      <h1>Publish with purpose.<br/><em>Manage from one place.</em></h1>
      <p>Plan content, request new pages and channels, and manage approvals across your social platforms.</p>
      <div className="sm-platform-row">{PLATFORMS.map(([key,name])=><span key={key}>{name}</span>)}</div>
    </section>
    {!session ? <section className="sm-auth">
      <div><h2>Sign in to your social workspace</h2><p>Use your MEA BOKO Super App account. Platform passwords and tokens must never be entered here.</p></div>
      <form onSubmit={authenticate}><input type="email" required placeholder="Email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/><input type="password" required minLength="8" placeholder="Password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/><button disabled={busy}>{authMode==="signup"?"Create account":"Sign in"}</button><button type="button" className="sm-link" onClick={()=>setAuthMode(authMode==="signup"?"signin":"signup")}>{authMode==="signup"?"Already registered? Sign in":"Create an account"}</button></form>
    </section> : <>
      <nav className="sm-tabs">{[["overview","Overview"],["compose","Create post"],["queue","Approval queue"],["channels","Pages & channels"],["accounts","Connections"]].map(([id,name])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{name}</button>)}</nav>
      {tab==="overview" && <section className="sm-content">
        <div className="sm-heading"><div><p className="sm-kicker">WORKSPACE OVERVIEW</p><h2>Your social operations</h2></div><button onClick={()=>setTab("compose")}>＋ Create post</button></div>
        <div className="sm-stats">{[["Drafts",counts.drafts],["Awaiting approval",counts.review],["Approved",counts.approved],["Published",counts.published]].map(([name,value])=><article key={name}><small>{name}</small><strong>{value}</strong></article>)}</div>
        <div className="sm-columns"><article className="sm-panel"><h3>Connected platforms</h3><p>Platform authorization is managed through approved provider connections. No social credentials are stored in this app.</p><div className="sm-platform-list">{PLATFORMS.map(([key,name])=><div key={key}><span>{name}</span><small>{accounts.some(a=>a.platform===key && a.connection_status==="connected")?"Connected":"Not verified"}</small></div>)}</div><button className="sm-outline" onClick={()=>setTab("accounts")}>Manage connections</button></article><article className="sm-panel"><h3>Approval-first publishing</h3><ol><li>Create content and choose target platforms.</li><li>Submit it to the approval queue.</li><li>An authorized administrator reviews and approves.</li><li>Publishing is enabled only after provider authorization is configured.</li></ol><span className="sm-note">Automatic publishing is disabled by design.</span></article></div>
      </section>}
      {tab==="compose" && <section className="sm-content"><div className="sm-heading"><div><p className="sm-kicker">CONTENT STUDIO</p><h2>Create a social post</h2></div></div><form className="sm-form" onSubmit={savePost}><label>Post title (optional)<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Campaign or post title"/></label><label>Post content<textarea required rows="6" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="Write your post. AI-assisted copy can be added in the next integration stage."/></label><label>Media URL (optional)<input type="url" value={form.media_url} onChange={e=>setForm({...form,media_url:e.target.value})} placeholder="https://..."/></label><fieldset><legend>Choose platforms</legend><div className="sm-checks">{PLATFORMS.map(([key,name])=><label key={key}><input type="checkbox" checked={form.platform_targets.includes(key)} onChange={()=>togglePlatform(key)}/>{name}</label>)}</div></fieldset><button disabled={busy}>{busy?"Submitting…":"Submit for administrator approval"}</button><p className="sm-note">Submitting creates a pending draft only. It does not publish or schedule anything.</p></form></section>}
      {tab==="queue" && <section className="sm-content"><div className="sm-heading"><div><p className="sm-kicker">REVIEW WORKFLOW</p><h2>{isAdmin?"Administrator approval queue":"Your submitted content"}</h2></div><button className="sm-outline" onClick={()=>{refresh(session.user);refreshOutbox();}}>↻ Refresh queue</button></div>
        {isAdmin && <div className="sm-dispatch-hold"><div><strong>Approval dispatch: PAUSED</strong><p>Supabase records approved Facebook events in a private outbox. The Make intake scenario is inactive because the Free plan is already using both scenario slots. No event is being sent and no post is being published.</p></div><span className="sm-state pending_review">Dispatch disabled</span></div>}
        <div className="sm-queue-summary">{[["Pending review",posts.filter(p=>p.status==="pending_approval").length],["Approved · not published",posts.filter(p=>p.status==="approved").length],["Published",counts.published],["Returned",posts.filter(p=>p.status==="rejected").length]].map(([name,value])=><article key={name}><small>{name}</small><strong>{value}</strong></article>)}</div>
        <div className="sm-queue-filters">{[["all","All"],["pending_approval","Pending"],["approved","Approved"],["rejected","Returned"],["published","Published"]].map(([key,name])=><button key={key} className={queueFilter===key?"active":""} onClick={()=>setQueueFilter(key)}>{name}</button>)}</div>
        <div className="sm-list">{posts.filter(p=>(isAdmin || p.owner_id===session.user.id) && (queueFilter==="all" || p.status===queueFilter)).map(post=><article key={post.id} className="sm-post"><div className="sm-post-top"><strong>{post.title || "Untitled post"}</strong><span className={"sm-state "+post.status}>{post.status.replaceAll("_"," ")}</span></div><p>{post.body}</p><small>Targets: {post.platform_targets.map(label).join(", ")}</small>{post.rejection_note&&<p className="sm-note">Review note: {post.rejection_note}</p>}{isAdmin&&post.status==="pending_approval"&&<div className="sm-actions"><button onClick={()=>approvePost(post)} disabled={busy}>Approve</button><button className="sm-outline" onClick={()=>rejectPost(post)} disabled={busy}>Return for revision</button></div>}</article>)}{!posts.filter(p=>(isAdmin || p.owner_id===session.user.id) && (queueFilter==="all" || p.status===queueFilter)).length&&<p className="sm-empty">No posts match this queue filter.</p>}</div></section>}
      {tab==="channels" && <section className="sm-content"><div className="sm-heading"><div><p className="sm-kicker">PAGE & CHANNEL CREATOR</p><h2>Request a new page or channel</h2></div></div><form className="sm-form" onSubmit={saveChannelRequest}><label>Platform<select value={request.platform} onChange={e=>setRequest({...request,platform:e.target.value})}>{PLATFORMS.map(([key,name])=><option value={key} key={key}>{name}</option>)}</select></label><label>Page / channel type<input value={request.channel_type} onChange={e=>setRequest({...request,channel_type:e.target.value})}/></label><label>Requested name<input required value={request.requested_name} onChange={e=>setRequest({...request,requested_name:e.target.value})} placeholder="MEA BOKO Official"/></label><label>Purpose and audience<textarea rows="3" value={request.purpose} onChange={e=>setRequest({...request,purpose:e.target.value})} placeholder="Describe what this page or channel will be used for."/></label><button disabled={busy}>Submit creation request for review</button></form><div className="sm-list">{requests.map(r=><article className="sm-post" key={r.id}><div className="sm-post-top"><strong>{r.requested_name} · {label(r.platform)}</strong><span className={"sm-state "+r.status}>{r.status.replaceAll("_"," ")}</span></div><p>{r.purpose}</p></article>)}</div><p className="sm-note">The app records creation requests. Actual page/channel creation requires the platform owner's authorization and will be connected in a later integration stage.</p></section>}
      {tab==="accounts" && <section className="sm-content"><div className="sm-heading"><div><p className="sm-kicker">ACCOUNT CONNECTIONS</p><h2>Social platform connections</h2></div></div><div className="sm-account-grid">{PLATFORMS.map(([key,name,kind])=><article key={key}><h3>{name}</h3><p>{kind}</p><span className="sm-state">{accounts.find(a=>a.platform===key)?.connection_status || "not connected"}</span></article>)}</div><div className="sm-provider"><strong>Existing provider integration found: Zernio / Make</strong><p>The saved Make scenario for listing connected accounts is currently inactive. It has not yet verified live accounts in this session. It must be activated and tested before reporting connection status or enabling publishing.</p></div></section>}
    </>}
    {notice && <div className="sm-notice" role="status">{notice}</div>}
    <footer className="sm-footer">MEA BOKO SUPER AI · SOCIAL MEDIA DEPARTMENT · ADMIN APPROVAL REQUIRED</footer>
  </div>;
}
