import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./telegram-booster.css";

const emptyAsset = { asset_type: "channel", name: "", username: "", public_url: "", description: "" };
const emptyContact = { display_name: "", username: "", telegram_user_id: "", consent_status: "pending", tags: "", notes: "" };
const emptyCampaign = { title: "", message: "", asset_id: "" };
const emptyRule = { rule_type: "welcome", name: "", asset_id: "", instruction: "" };

export default function TelegramBooster({ onBack }) {
  const [session, setSession] = useState(null);
  const [tab, setTab] = useState("overview");
  const [assets, setAssets] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [rules, setRules] = useState([]);
  const [auth, setAuth] = useState({ email: "", password: "" });
  const [authMode, setAuthMode] = useState("signin");
  const [asset, setAsset] = useState(emptyAsset);
  const [contact, setContact] = useState(emptyContact);
  const [campaign, setCampaign] = useState(emptyCampaign);
  const [rule, setRule] = useState(emptyRule);
  const [notice, setNotice] = useState("Sign in to manage Telegram assets and opt-in audiences.");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  async function refresh(user) {
    if (!user) { setAssets([]); setContacts([]); setCampaigns([]); setRules([]); return; }
    const [a,c,p,r] = await Promise.all([
      supabase.from("telegram_assets").select("*").order("created_at", { ascending: false }),
      supabase.from("telegram_contacts").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("telegram_campaigns").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("telegram_automation_rules").select("*").order("created_at", { ascending: false })
    ]);
    const error = a.error || c.error || p.error || r.error;
    if (error) setNotice("Telegram workspace needs attention: " + error.message);
    setAssets(a.data || []); setContacts(c.data || []); setCampaigns(p.data || []); setRules(r.data || []);
  }

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session || null);
      refresh(data.session?.user || null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      refresh(next?.user || null);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const counts = useMemo(() => ({
    assets: assets.length,
    bots: assets.filter(x => x.asset_type === "bot").length,
    groups: assets.filter(x => x.asset_type === "group").length,
    channels: assets.filter(x => x.asset_type === "channel").length,
    optedIn: contacts.filter(x => x.consent_status === "opted_in").length,
    pending: campaigns.filter(x => x.status === "pending_approval").length,
    activeRules: rules.filter(x => x.enabled).length
  }), [assets, contacts, campaigns, rules]);

  async function authenticate(e) {
    e.preventDefault(); setBusy(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: auth.email.trim(), password: auth.password })
      : await supabase.auth.signInWithPassword({ email: auth.email.trim(), password: auth.password });
    setBusy(false);
    setNotice(result.error ? result.error.message : (authMode === "signup" ? "Account created. Check your email if confirmation is enabled." : "Signed in."));
  }

  async function saveAsset(e) {
    e.preventDefault(); if (!session) return;
    setBusy(true);
    const { error } = await supabase.from("telegram_assets").insert({
      owner_id: session.user.id, ...asset,
      username: asset.username.trim().replace(/^@/, "") || null,
      public_url: asset.public_url.trim() || null,
      description: asset.description.trim() || null,
      status: "setup_required"
    });
    setBusy(false);
    if (error) setNotice("Could not save Telegram asset: " + error.message);
    else { setAsset(emptyAsset); setNotice("Telegram asset saved. Complete owner-authorized bot or channel setup before activation."); await refresh(session.user); }
  }

  async function saveContact(e) {
    e.preventDefault(); if (!session) return;
    if (contact.consent_status === "opted_in" && !contact.telegram_user_id.trim() && !contact.username.trim()) {
      setNotice("Add a Telegram username or user ID for an opted-in contact."); return;
    }
    setBusy(true);
    const { error } = await supabase.from("telegram_contacts").insert({
      owner_id: session.user.id, display_name: contact.display_name.trim(),
      username: contact.username.trim().replace(/^@/, "") || null,
      telegram_user_id: contact.telegram_user_id.trim() || null,
      consent_status: contact.consent_status, source: "manual",
      tags: contact.tags.split(",").map(x => x.trim()).filter(Boolean),
      notes: contact.notes.trim() || null
    });
    setBusy(false);
    if (error) setNotice("Could not save contact: " + error.message);
    else { setContact(emptyContact); setNotice("Contact saved. Only opted-in contacts are eligible for campaign audiences."); await refresh(session.user); }
  }

  async function saveCampaign(e) {
    e.preventDefault(); if (!session) return;
    if (!campaign.message.trim()) return setNotice("Write a campaign message first.");
    setBusy(true);
    const { error } = await supabase.from("telegram_campaigns").insert({
      owner_id: session.user.id, asset_id: campaign.asset_id || null,
      title: campaign.title.trim(), message: campaign.message.trim(),
      audience_filter: { consent_status: "opted_in" }, status: "pending_approval"
    });
    setBusy(false);
    if (error) setNotice("Could not submit campaign: " + error.message);
    else { setCampaign(emptyCampaign); setNotice("Campaign submitted for review. No messages have been sent."); await refresh(session.user); }
  }

  async function saveRule(e) {
    e.preventDefault(); if (!session) return;
    setBusy(true);
    const { error } = await supabase.from("telegram_automation_rules").insert({
      owner_id: session.user.id, asset_id: rule.asset_id || null,
      rule_type: rule.rule_type, name: rule.name.trim(),
      config: { instruction: rule.instruction.trim(), requires_review: true }, enabled: false
    });
    setBusy(false);
    if (error) setNotice("Could not save automation rule: " + error.message);
    else { setRule(emptyRule); setNotice("Automation rule saved disabled. Connect and test a Telegram bot before enabling it."); await refresh(session.user); }
  }

  async function setConsent(item, consent_status) {
    const { error } = await supabase.from("telegram_contacts").update({ consent_status }).eq("id", item.id);
    setNotice(error ? "Consent update failed: " + error.message : "Contact consent status updated.");
    await refresh(session.user);
  }

  async function toggleRule(item) {
    const { error } = await supabase.from("telegram_automation_rules").update({ enabled: !item.enabled }).eq("id", item.id);
    setNotice(error ? "Rule update failed: " + error.message : "Rule status updated. Live bot execution still requires a configured webhook.");
    await refresh(session.user);
  }

  const filteredContacts = contacts.filter(c => (c.display_name + " " + (c.username || "") + " " + (c.tags || []).join(" ")).toLowerCase().includes(search.toLowerCase()));

  if (!session) return <div className="tb-shell"><header className="tb-header"><button onClick={onBack}>← MEA BOKO</button><b>MEA BOKO <span>TELEGRAM BOOSTER AI</span></b></header><section className="tb-auth"><p className="tb-kicker">CENTRAL AI · TELEGRAM OPERATIONS</p><h1>One control center<br/><em>for Telegram.</em></h1><p>Sign in with your MEA BOKO Super App account. Never enter a Telegram bot token in this page.</p><form onSubmit={authenticate}><input type="email" required placeholder="Email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/><input type="password" minLength="8" required placeholder="Password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/><button disabled={busy}>{authMode === "signup" ? "Create account" : "Sign in"}</button><button type="button" className="tb-text-btn" onClick={()=>setAuthMode(authMode === "signup" ? "signin" : "signup")}>{authMode === "signup" ? "Already registered? Sign in" : "Create an account"}</button></form><p className="tb-notice">{notice}</p></section></div>;

  return <div className="tb-shell">
    <header className="tb-header"><button onClick={onBack}>← MEA BOKO</button><b>MEA BOKO <span>TELEGRAM BOOSTER AI</span></b><button onClick={()=>supabase.auth.signOut()}>Sign out</button></header>
    <section className="tb-hero"><p className="tb-kicker">ORGANIC GROWTH · APPROVAL-FIRST AUTOMATION</p><h1>Grow genuine communities.<br/><em>Operate responsibly.</em></h1><p>Manage bots, groups, channels, customer contacts, campaigns and automation from the MEA BOKO SUPER APP.</p><div className="tb-chips"><span>BOT CONTROL</span><span>GROUPS</span><span>CHANNELS</span><span>OPT-IN CONTACTS</span><span>AI WORKFLOWS</span></div></section>
    <nav className="tb-tabs">{[["overview","Overview"],["assets","Bots & channels"],["contacts","Contacts"],["campaigns","Campaigns"],["automation","AI automation"]].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}</button>)}</nav>
    {tab==="overview" && <section className="tb-content"><div className="tb-title"><div><p className="tb-kicker">WORKSPACE OVERVIEW</p><h2>Telegram operations</h2></div><button onClick={()=>refresh(session.user)}>↻ Refresh</button></div><div className="tb-stats">{[["Assets",counts.assets],["Bots",counts.bots],["Groups",counts.groups],["Channels",counts.channels],["Opted-in contacts",counts.optedIn],["Pending campaigns",counts.pending],["Saved AI rules",rules.length]].map(([n,v])=><article key={n}><small>{n}</small><strong>{v}</strong></article>)}</div><div className="tb-panels"><article><h3>Organic growth workflow</h3><ol><li>Register the official bot, group or channel.</li><li>Invite people through transparent links and voluntary subscriptions.</li><li>Record customer consent and honor opt-outs.</li><li>Prepare useful posts and submit campaigns for approval.</li><li>Review engagement and improve content quality.</li></ol></article><article><h3>Connection status</h3><p>Workspace records are connected to the MEA BOKO SUPER APP database. Telegram API delivery is not yet activated; bot tokens must be stored as server-side secrets and webhooks must be verified.</p><span className="tb-state">API SETUP REQUIRED</span></article></div></section>}
    {tab==="assets" && <section className="tb-content"><div className="tb-title"><div><p className="tb-kicker">BOT · GROUP · CHANNEL DIRECTORY</p><h2>Manage Telegram assets</h2></div></div><form className="tb-form" onSubmit={saveAsset}><label>Asset type<select value={asset.asset_type} onChange={e=>setAsset({...asset,asset_type:e.target.value})}><option value="bot">Bot</option><option value="group">Group</option><option value="channel">Channel</option></select></label><label>Name<input required value={asset.name} onChange={e=>setAsset({...asset,name:e.target.value})} placeholder="MEA BOKO Official"/></label><label>Username<input value={asset.username} onChange={e=>setAsset({...asset,username:e.target.value})} placeholder="@your_channel"/></label><label>Public link<input type="url" value={asset.public_url} onChange={e=>setAsset({...asset,public_url:e.target.value})} placeholder="https://t.me/..."/></label><label>Description<textarea rows="2" value={asset.description} onChange={e=>setAsset({...asset,description:e.target.value})}/></label><button disabled={busy}>Save Telegram asset</button></form><div className="tb-list">{assets.map(x=><article key={x.id}><div><b>{x.name}</b><small>{x.asset_type.toUpperCase()} · {x.username ? "@"+x.username : "No username"} · {x.status.replaceAll("_"," ")}</small></div>{x.public_url && <a href={x.public_url} target="_blank" rel="noreferrer">Open ↗</a>}</article>)}{!assets.length&&<p className="tb-empty">No Telegram assets registered yet.</p>}</div></section>}
    {tab==="contacts" && <section className="tb-content"><div className="tb-title"><div><p className="tb-kicker">CUSTOMER RELATIONSHIP MANAGEMENT</p><h2>Consent-based contacts</h2></div></div><form className="tb-form" onSubmit={saveContact}><label>Display name<input required value={contact.display_name} onChange={e=>setContact({...contact,display_name:e.target.value})}/></label><label>Telegram username<input value={contact.username} onChange={e=>setContact({...contact,username:e.target.value})} placeholder="@username"/></label><label>Telegram user ID (optional)<input value={contact.telegram_user_id} onChange={e=>setContact({...contact,telegram_user_id:e.target.value})}/></label><label>Consent status<select value={contact.consent_status} onChange={e=>setContact({...contact,consent_status:e.target.value})}><option value="pending">Pending confirmation</option><option value="opted_in">Explicitly opted in</option><option value="opted_out">Opted out</option></select></label><label>Tags (comma separated)<input value={contact.tags} onChange={e=>setContact({...contact,tags:e.target.value})}/></label><label>Notes<textarea rows="2" value={contact.notes} onChange={e=>setContact({...contact,notes:e.target.value})}/></label><button disabled={busy}>Save contact</button></form><input className="tb-search" placeholder="Search contacts…" value={search} onChange={e=>setSearch(e.target.value)}/><div className="tb-list">{filteredContacts.map(x=><article key={x.id}><div><b>{x.display_name}</b><small>{x.username?"@"+x.username:"No username"} · {(x.tags||[]).join(", ")||"No tags"} · {x.consent_status.replaceAll("_"," ")}</small></div><select aria-label={"Consent for "+x.display_name} value={x.consent_status} onChange={e=>setConsent(x,e.target.value)}><option value="pending">Pending</option><option value="opted_in">Opted in</option><option value="opted_out">Opted out</option></select></article>)}{!filteredContacts.length&&<p className="tb-empty">No contacts found.</p>}</div></section>}
    {tab==="campaigns" && <section className="tb-content"><div className="tb-title"><div><p className="tb-kicker">CONTENT & ANNOUNCEMENTS</p><h2>Prepare a campaign</h2></div></div><form className="tb-form" onSubmit={saveCampaign}><label>Campaign title<input required value={campaign.title} onChange={e=>setCampaign({...campaign,title:e.target.value})}/></label><label>Target channel or group<select value={campaign.asset_id} onChange={e=>setCampaign({...campaign,asset_id:e.target.value})}><option value="">Choose later</option>{assets.filter(x=>x.asset_type!=="bot").map(x=><option value={x.id} key={x.id}>{x.name} ({x.asset_type})</option>)}</select></label><label>Message<textarea required rows="5" maxLength="4000" value={campaign.message} onChange={e=>setCampaign({...campaign,message:e.target.value})}/></label><p className="tb-hint">Audience is restricted to explicitly opted-in contacts. Campaigns require approval and are not sent by this form.</p><button disabled={busy}>Submit campaign for approval</button></form><div className="tb-list">{campaigns.map(x=><article key={x.id}><div><b>{x.title}</b><small>{x.status.replaceAll("_"," ")} · {x.sent_count} delivered</small><p>{x.message}</p></div></article>)}{!campaigns.length&&<p className="tb-empty">No campaigns created yet.</p>}</div></section>}
    {tab==="automation" && <section className="tb-content"><div className="tb-title"><div><p className="tb-kicker">CENTRAL AI WORKFLOWS</p><h2>Telegram AI automation</h2></div></div><form className="tb-form" onSubmit={saveRule}><label>Automation type<select value={rule.rule_type} onChange={e=>setRule({...rule,rule_type:e.target.value})}><option value="welcome">Welcome message</option><option value="keyword_reply">Keyword reply</option><option value="faq">FAQ assistant</option><option value="moderation">Spam moderation</option><option value="digest">Engagement digest</option></select></label><label>Rule name<input required value={rule.name} onChange={e=>setRule({...rule,name:e.target.value})}/></label><label>Bot (optional)<select value={rule.asset_id} onChange={e=>setRule({...rule,asset_id:e.target.value})}><option value="">Select later</option>{assets.filter(x=>x.asset_type==="bot").map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>AI instructions<textarea rows="3" value={rule.instruction} onChange={e=>setRule({...rule,instruction:e.target.value})} placeholder="Describe the response style, approved topics and escalation rules."/></label><p className="tb-hint">New rules are saved disabled. Connect a bot securely and test its webhook before enabling live execution.</p><button disabled={busy}>Save automation rule</button></form><div className="tb-list">{rules.map(x=><article key={x.id}><div><b>{x.name}</b><small>{x.rule_type.replaceAll("_"," ")} · {x.enabled?"Enabled":"Disabled"}</small></div><button className="tb-outline" onClick={()=>toggleRule(x)}>{x.enabled?"Disable":"Enable"}</button></article>)}{!rules.length&&<p className="tb-empty">No automation rules created yet.</p>}</div></section>}
    {notice && <p className="tb-notice" role="status">{notice}</p>}
    <footer className="tb-footer">MEA BOKO SUPER AI · TELEGRAM BOOSTER · ORGANIC GROWTH ONLY</footer>
  </div>;
}
