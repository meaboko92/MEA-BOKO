import { useEffect, useState } from "react";

export default function AuthGate({ supabase, children, allowPublicPaths = [], appName = "MEA BOKO" }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [path, setPath] = useState(location.hash.slice(1));
  const [method, setMethod] = useState("email");
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const sync = () => setPath(location.hash.slice(1));
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (!supabase) { setReady(true); setError("Supabase authentication is not configured."); return; }
    let active = true;
    supabase.auth.getSession().then(({ data, error: e }) => {
      if (!active) return;
      if (e) setError(e.message);
      setSession(data?.session || null); setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next || null); setError(""); setNotice("");
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [supabase]);

  if (allowPublicPaths.includes(path)) return children;
  if (!ready) return <main style={wrap}><section style={card}>Checking secure session…</section></main>;
  if (session) return <><div style={{ position: "fixed", top: 10, right: 12, zIndex: 9999 }}><button type="button" onClick={() => supabase.auth.signOut()} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", color: "#142d50", fontWeight: 650, cursor: "pointer" }}>Sign out</button></div>{children}</>;

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if (method === "email") {
        if (mode === "signup") {
          const { data, error: e } = await supabase.auth.signUp({ email: email.trim(), password });
          if (e) throw e;
          setNotice(data.session ? "Account created." : "Check your email to confirm your account, then sign in.");
        } else if (mode === "reset") {
          const { error: e } = await supabase.auth.resetPasswordForEmail(email.trim());
          if (e) throw e;
          setNotice("If the address is registered, a reset link will be sent.");
        } else {
          const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
          if (e) throw e;
        }
      } else if (!sent) {
        const { error: e } = await supabase.auth.signInWithOtp({ phone: phone.trim() });
        if (e) throw e;
        setSent(true); setNotice("SMS code sent.");
      } else {
        const { error: e } = await supabase.auth.verifyOtp({ phone: phone.trim(), token: code.trim(), type: "sms" });
        if (e) throw e;
      }
    } catch (e) { setError(e.message || "Authentication failed."); }
    finally { setBusy(false); }
  }

  return <main style={wrap}><section style={card}>
    <small style={{ color: "#b28a37", fontWeight: 800, letterSpacing: 2 }}>SECURE ACCESS</small>
    <h1>{appName}</h1><p>Sign in to access protected business tools. Public marketplace pages remain accessible.</p>
    <div style={{ display: "flex", gap: 8 }}>
      <button type="button" style={tab} onClick={() => { setMethod("email"); setError(""); }}>Email</button>
      <button type="button" style={tab} onClick={() => { setMethod("phone"); setError(""); }}>Phone OTP</button>
    </div>
    <form onSubmit={submit}>
      {method === "email" ? <>
        <label>Email address<input style={field} type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        {mode !== "reset" && <label>Password<input style={field} type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label>}
        <button style={primary} disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}</button>
        <button type="button" style={tab} onClick={() => setMode(mode === "signup" ? "login" : "signup")}>{mode === "signup" ? "Back to sign in" : "Create account"}</button>
        <button type="button" style={tab} onClick={() => setMode(mode === "reset" ? "login" : "reset")}>Forgot password?</button>
      </> : <>
        <label>Phone number<input style={field} type="tel" required placeholder="+251…" value={phone} onChange={e => setPhone(e.target.value)} /></label>
        {sent && <label>SMS code<input style={field} required inputMode="numeric" value={code} onChange={e => setCode(e.target.value)} /></label>}
        <button style={primary} disabled={busy}>{busy ? "Please wait…" : sent ? "Verify code" : "Send SMS code"}</button>
      </>}
    </form>
    {notice && <p role="status" style={{ color: "#17603a" }}>{notice}</p>}
    {error && <p role="alert" style={{ color: "#a22" }}>{error}</p>}
    <p style={{ fontSize: 12, color: "#64748b" }}>Phone sign-in requires an enabled Supabase SMS provider. Email confirmation and password recovery depend on your Supabase Auth settings.</p>
  </section></main>;
}
const wrap = { minHeight: "100vh", display: "grid", placeItems: "center", padding: 20, background: "#f3f5f8", fontFamily: "system-ui,sans-serif", color: "#142d50" };
const card = { width: "100%", maxWidth: 440, boxSizing: "border-box", background: "#fff", border: "1px solid #dce2ea", borderRadius: 16, padding: 26, boxShadow: "0 18px 50px #10233f18" };
const field = { display: "block", width: "100%", boxSizing: "border-box", padding: 12, margin: "6px 0 14px", border: "1px solid #cbd5e1", borderRadius: 8 };
const primary = { width: "100%", padding: 12, margin: "8px 0", background: "#142d50", color: "#fff", border: 0, borderRadius: 8, fontWeight: 700 };
const tab = { padding: 9, margin: "8px 4px 8px 0", background: "#eef2f7", color: "#142d50", border: 0, borderRadius: 8 };
