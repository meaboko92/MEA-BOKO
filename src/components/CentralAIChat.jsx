import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase.js";
import "./central-ai-chat.css";

const starter = [{ role: "assistant", content: "Welcome to MEA BOKO CENTRAL AI. I can help plan work across the Super App. In this first release I can advise and organize tasks, but I cannot yet operate external systems or make changes on your behalf." }];

export default function CentralAIChat({ onBack }) {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState(starter);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => { if (active) setSession(data.session || null); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) setMessages(starter);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true); setNotice("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setNotice(error.message);
    else { setSession(data.session); setPassword(""); setNotice("Signed in. Central AI is ready."); }
  }

  async function send(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy || !session) return;
    const next = [...messages, { role: "user", content }];
    const history = next.filter((message, index) => !(index === 0 && message.role === "assistant")).slice(-12);
    setMessages(next); setDraft(""); setBusy(true); setNotice("");
    const { data, error } = await supabase.functions.invoke("mea-boko-central-ai", {
      body: { messages: history },
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    setBusy(false);
    if (error || !data?.answer) {
      setNotice(data?.error || error?.message || "Central AI is not available yet. Check the Edge Function deployment and provider secret.");
      return;
    }
    setMessages(current => [...current, { role: "assistant", content: data.answer }]);
  }

  return <div className="cai-shell">
    <header className="cai-top"><button type="button" onClick={onBack}>← MEA BOKO</button><div className="cai-brand"><b>MB</b><span>MEA BOKO<small>CENTRAL AI</small></span></div><span className="cai-secure">AUTHENTICATED GATEWAY</span></header>
    <main className="cai-main">
      <section className="cai-heading"><p className="cai-kicker">ONE CENTRAL BRAIN · SPECIALIST DEPARTMENTS</p><h1>MEA BOKO <em>CENTRAL AI</em></h1><p>One coordinated assistant for the MEA BOKO Super App, with separate department permissions and data boundaries.</p></section>
      {!session ? <section className="cai-login">
        <h2>Sign in to start</h2><p>Use your existing MEA BOKO Supabase account. Your password is sent only to Supabase Auth.</p>
        <form onSubmit={signIn}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button></form>
        {notice&&<p className="cai-notice">{notice}</p>}
      </section> : <section className="cai-chat">
        <div className="cai-chat-head"><div><strong>Central AI conversation</strong><small>Signed in as {session.user.email}</small></div><button type="button" onClick={()=>supabase.auth.signOut()}>Sign out</button></div>
        <div className="cai-messages" ref={scrollRef}>{messages.map((message,index)=><article className={"cai-message "+message.role} key={index}><span>{message.role==="assistant"?"MEA BOKO AI":"YOU"}</span><p>{message.content}</p></article>)}{busy&&<article className="cai-message assistant"><span>MEA BOKO AI</span><p>Thinking…</p></article>}</div>
        {notice&&<p className="cai-notice">{notice}</p>}
        <form className="cai-composer" onSubmit={send}><textarea value={draft} onChange={e=>setDraft(e.target.value)} maxLength={6000} rows={2} placeholder="Ask Central AI about your business or Super App…" disabled={busy}/><button disabled={busy||!draft.trim()}>{busy?"Working…":"Send"}</button></form>
        <p className="cai-disclaimer">Initial release: advisory chat only. External actions, publishing, payments and production changes are not enabled.</p>
      </section>}
      <section className="cai-boundaries"><strong>Department boundaries</strong><p>General Super App departments are coordinated here. MEA BOKO Coffee Ethiopia / COFDEE keeps its own app, repository, database and credentials. Access to connected tools will be added only with scoped permissions and audit controls.</p></section>
    </main>
  </div>;
}
