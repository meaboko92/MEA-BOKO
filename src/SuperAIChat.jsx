import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./super-ai.css";

export default function SuperAIChat() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Welcome to MEA BOKO SUPER AI. I can help route questions across the MEA BOKO departments. Sign in to begin." }
  ]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function authenticate(event) {
    event.preventDefault();
    if (!supabase) {
      setNotice("Supabase is not configured for this app.");
      return;
    }
    setBusy(true);
    setNotice("");
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else if (mode === "signup" && !result.data.session) setNotice("Account created. Check your email for confirmation, then sign in.");
    else setNotice("You are signed in.");
  }

  async function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    if (!session) {
      setNotice("Sign in before sending a message.");
      return;
    }
    const next = [...messages.filter((m) => m.role !== "assistant" || messages.indexOf(m) !== 0), { role: "user", content: text }].slice(-12);
    setMessages(next);
    setDraft("");
    setBusy(true);
    setNotice("");
    const { data, error } = await supabase.functions.invoke("mea-boko-super-ai", {
      body: { messages: next.map(({ role, content }) => ({ role, content })) },
    });
    setBusy(false);
    if (error || !data?.reply) {
      setNotice(data?.error || error?.message || "The AI service did not return a response.");
      return;
    }
    setMessages((current) => [...current, { role: "assistant", content: data.reply }].slice(-13));
  }

  async function signOut() {
    await supabase.auth.signOut();
    setMessages([{ role: "assistant", content: "You have signed out. Sign in again to continue." }]);
    setNotice("");
  }

  return <section className="super-ai" aria-label="MEA BOKO SUPER AI">
    <div className="super-ai-head">
      <div>
        <p className="eyebrow">CENTRAL INTELLIGENCE</p>
        <h2>MEA BOKO SUPER AI</h2>
        <p>One assistant for the MEA BOKO departments.</p>
      </div>
      {session && <button className="super-ai-signout" type="button" onClick={signOut}>Sign out</button>}
    </div>

    {!session ? <form className="super-ai-auth" onSubmit={authenticate}>
      <div className="super-ai-auth-title">{mode === "signup" ? "Create your account" : "Sign in to continue"}</div>
      <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</button>
      <button className="super-ai-switch" type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setNotice(""); }}>
        {mode === "signup" ? "Already registered? Sign in" : "New to MEA BOKO? Create an account"}
      </button>
    </form> : <>
      <div className="super-ai-chat" aria-live="polite">
        {messages.map((message, index) => <div className={`super-ai-message ${message.role}`} key={index}>
          <span>{message.role === "assistant" ? "SUPER AI" : "YOU"}</span>
          <p>{message.content}</p>
        </div>)}
        {busy && <div className="super-ai-message assistant"><span>SUPER AI</span><p>Thinking…</p></div>}
        <div ref={bottomRef} />
      </div>
      <form className="super-ai-compose" onSubmit={sendMessage}>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} maxLength={4000} placeholder="Ask MEA BOKO SUPER AI…" aria-label="Message MEA BOKO SUPER AI" />
        <button type="submit" disabled={busy || !draft.trim()}>{busy ? "Sending…" : "Send"}</button>
      </form>
    </>}
    {notice && <p className="super-ai-notice" role="status">{notice}</p>}
    <p className="super-ai-foot">AI responses are suggestions. Verify business details and approve actions before publication.</p>
  </section>;
}
