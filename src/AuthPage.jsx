import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./auth.css";

export default function AuthPage({ initialMode = "signin", onSuccess, onCancel }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } }
        });
        if (authError) throw authError;
        if (data.session) onSuccess?.(data.session);
        else setNotice("Registration received. Check your email to confirm your account, then sign in.");
      } else if (mode === "signin") {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(), password
        });
        if (authError) throw authError;
        onSuccess?.(data.session);
      } else {
        const redirectTo = window.location.origin + window.location.pathname + "#login";
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
        if (authError) throw authError;
        setNotice("If an account exists for that email, a password-reset link has been sent.");
      }
    } catch (err) {
      setError(err?.message || "Authentication could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="mb-auth-page">
    <section className="mb-auth-card">
      <a className="mb-auth-brand" href="#" onClick={onCancel}><span>MB</span><b>MEA BOKO<small>SUPER APP</small></b></a>
      <p className="mb-auth-kicker">SECURE ACCOUNT ACCESS</p>
      <h1>{mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back"}</h1>
      <p className="mb-auth-intro">One account for your authorized MEA BOKO Super App workspaces.</p>
      <form onSubmit={submit}>
        {mode === "signup" && <label>Full name<input autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} required maxLength={120} /></label>}
        <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
        {mode !== "reset" && <label>Password<input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} /></label>}
        {error && <p className="mb-auth-error" role="alert">{error}</p>}
        {notice && <p className="mb-auth-notice" role="status">{notice}</p>}
        <button className="mb-auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}</button>
      </form>
      <div className="mb-auth-links">
        {mode === "signin" && <><button onClick={()=>{setMode("reset");setError("");setNotice("");}}>Forgot password?</button><button onClick={()=>{setMode("signup");setError("");setNotice("");}}>Create an account</button></>}
        {mode === "signup" && <button onClick={()=>{setMode("signin");setError("");setNotice("");}}>Already registered? Sign in</button>}
        {mode === "reset" && <button onClick={()=>{setMode("signin");setError("");setNotice("");}}>Back to sign in</button>}
      </div>
      <button className="mb-auth-cancel" onClick={onCancel}>Return to public marketplace</button>
      <p className="mb-auth-foot">Your access level is assigned by MEA BOKO administrators. Registration does not grant administrator privileges.</p>
    </section>
  </main>;
}
