import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./central-ai-chat.css";

const welcome = {
  role: "assistant",
  content: "Welcome to MEA BOKO Central AI. I can help coordinate your platform departments. Sign in with your existing MEA BOKO account to start a secure session."
};

export default function CentralAIChat() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [messages, setMessages] = useState([welcome]);
  const [draft, setDraft] = useState("");
  const [auth, setAuth] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setSession(data?.session || null);
      if (error) setNotice("Could not read the current sign-in session: " + error.message);
      setAuthReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setMessages([welcome]);
        setNotice("You are signed out. Sign in to continue.");
      } else {
        setNotice("");
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: auth.email.trim(), password: auth.password });
    setBusy(false);
    if (error) {
      setNotice("Sign-in failed: " + error.message);
      return;
    }
    setSession(data.session || null);
    setAuth({ email: "", password: "" });
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    if (!session?.access_token) {
      setNotice("Sign in with your MEA BOKO account before sending a message.");
      return;
    }
    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setDraft("");
    setBusy(true);
    setNotice("");
    try {
      const { data, error } = await supabase.functions.invoke("mea-boko-super-ai", {
        body: { messages: nextMessages.filter(item => item.role === "user" || item.role === "assistant").slice(-12) }
      });
      if (error) throw error;
      if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("The Central AI service returned no reply. Please try again later.");
      }
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setNotice(error?.message || "Central AI could not be reached. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="central-ai-chat" aria-label="MEA BOKO Central AI chat">
    <div className="central-ai-chat-head">
      <div><p className="central-eyebrow">SECURE CENTRAL AI ACCESS</p><h2>Chat with MEA BOKO SUPER AI</h2><p>Uses the existing Supabase sign-in session and the deployed Central AI Edge Function.</p></div>
      <span className={session ? "central-ai-auth-ok" : "central-ai-auth-needed"}>{session ? "SIGNED IN" : "SIGN-IN REQUIRED"}</span>
    </div>
    {!authReady ? <p className="central-ai-chat-state">Checking your MEA BOKO sign-in session…</p> : !session ? <form className="central-ai-chat-gate" onSubmit={signIn}><p>Sign in with your existing MEA BOKO account. Your password is sent directly to Supabase Auth and is not saved by this chat panel.</p><label>Email<input type="email" autoComplete="username" required value={auth.email} onChange={event => setAuth(current => ({ ...current, email: event.target.value }))}/></label><label>Password<input type="password" autoComplete="current-password" required value={auth.password} onChange={event => setAuth(current => ({ ...current, password: event.target.value }))}/></label><button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button></form> : <>
      <div className="central-ai-chat-messages" aria-live="polite">
        {messages.map((message, index) => <article className={"central-ai-message " + message.role} key={index}><span>{message.role === "user" ? "YOU" : "MEA BOKO AI"}</span><p>{message.content}</p></article>)}
        {busy && <article className="central-ai-message assistant"><span>MEA BOKO AI</span><p>Preparing a response…</p></article>}
        <div ref={endRef}/>
      </div>
      <form className="central-ai-chat-form" onSubmit={sendMessage}>
        <label className="central-ai-sr-only" htmlFor="central-ai-message">Message Central AI</label>
        <textarea id="central-ai-message" rows="2" maxLength={4000} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ask Central AI about MEA BOKO…" disabled={busy}/>
        <button type="submit" disabled={busy || !draft.trim()}>{busy ? "Sending…" : "Send message"}</button>
      </form>
    </>}
    {notice && <p className="central-ai-chat-notice" role="status">{notice}</p>}
    <p className="central-ai-chat-foot">Responses depend on the existing Edge Function, account permissions and available API quota. Coffee Ethiopia remains on its separate specialist backend.</p>
  </section>;
}
