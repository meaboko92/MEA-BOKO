import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import { loadAuthorizedModuleCandidates } from "./central-ai/supabase-module-data";
import { getRecommendations } from "./central-ai/algorithm-service";

const panel = { background:"#fff", border:"1px solid #e1e9ec", borderRadius:12, padding:20 };
const button = { border:0, borderRadius:8, padding:"11px 15px", background:"#092d46", color:"#fff", fontWeight:700, cursor:"pointer" };

export default function CentralAIConsole({ onBack }) {
  const [session,setSession] = useState(null);
  const [authReady,setAuthReady] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [candidates,setCandidates] = useState([]);
  const [query,setQuery] = useState("");
  const [module,setModule] = useState("all");
  const [lastLoaded,setLastLoaded] = useState(null);

  useEffect(() => {
    let live = true;
    supabase.auth.getSession().then(({data,error}) => {
      if (!live) return;
      if (error) setNotice("Could not read the current sign-in session.");
      setSession(data?.session || null);
      setAuthReady(true);
    });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,next) => {
      setSession(next);
      setCandidates([]);
      setLastLoaded(null);
      setNotice("");
    });
    return () => { live = false; subscription.unsubscribe(); };
  }, []);

  const loadData = useCallback(async () => {
    if (!session) return;
    setBusy(true);
    setNotice("Loading records allowed by your account permissions…");
    try {
      const rows = await loadAuthorizedModuleCandidates(supabase, {
        marketplace: true, social: true, limit: 50
      });
      setCandidates(rows);
      setLastLoaded(new Date());
      setNotice(rows.length
        ? "Loaded authorized marketplace and social records. Existing database access rules remain in force."
        : "No records were returned for the modules your account can access.");
    } catch (error) {
      setCandidates([]);
      setNotice(error instanceof Error ? error.message : "Could not load authorized module data.");
    } finally {
      setBusy(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) loadData();
  }, [session?.user?.id, loadData]);

  const recommendations = useMemo(() => getRecommendations(
    candidates
      .filter((item) => module === "all" || item.module === module)
      .filter((item) => !query || item.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()) ||
        item.tags.some((tag) => tag.toLocaleLowerCase().includes(query.toLocaleLowerCase()))),
    50
  ), [candidates,module,query]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true); setNotice("");
    const {error} = await supabase.auth.signInWithPassword({email:email.trim(),password});
    setBusy(false);
    setPassword("");
    setNotice(error ? "Sign-in failed. Check your email and password, then try again." : "Signed in. Loading authorized module data…");
  }

  return <div className="central-ai-shell">
    <header className="central-ai-header">
      <button className="central-ai-back" onClick={onBack}>← MEA BOKO</button>
      <div><p className="central-ai-kicker">MEA BOKO · CENTRAL INTELLIGENCE</p><h1>Algorithm Control Centre</h1></div>
      {session && <button className="central-ai-signout" onClick={() => supabase.auth.signOut()}>Sign out</button>}
    </header>
    <section className="central-ai-banner">
      <p className="central-ai-kicker">ONE CENTRAL AI · MODULE-SCOPED DATA</p>
      <h2>Recommendations from authorized records</h2>
      <p>Ranking is advisory and explainable. The dashboard uses your signed-in Supabase session; database Row Level Security decides which rows you can read.</p>
    </section>
    {!authReady ? <section style={panel}>Checking sign-in session…</section> :
      !session ? <section className="central-ai-auth" style={panel}>
        <div><h2>Sign in to the MEA BOKO workspace</h2><p>Use your existing Super App account. No new account or extra password is created here.</p></div>
        <form onSubmit={signIn}>
          <label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
          <button style={button} disabled={busy}>{busy?"Signing in…":"Sign in"}</button>
        </form>
      </section> : <>
        <section className="central-ai-toolbar" style={panel}>
          <div><strong>{session.user.email}</strong><small>Authenticated Supabase session</small></div>
          <button style={button} disabled={busy} onClick={loadData}>{busy?"Loading…":"Refresh data"}</button>
        </section>
        <section className="central-ai-filters" style={panel}>
          <label>Search title or tags<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search listings and social posts" /></label>
          <label>Department<select value={module} onChange={e=>setModule(e.target.value)}><option value="all">All connected modules</option><option value="marketplace">Marketplace</option><option value="social">Social media</option></select></label>
        </section>
        <section className="central-ai-stats">
          <article style={panel}><strong>{candidates.length}</strong><span>Authorized records loaded</span></article>
          <article style={panel}><strong>{recommendations.length}</strong><span>Matching recommendations</span></article>
          <article style={panel}><strong>RLS</strong><span>Database access control</span></article>
        </section>
        <section className="central-ai-results">
          <h2>Recommended records</h2>
          {recommendations.length ? recommendations.map(item=><article key={item.id} style={panel}>
            <div><h3>{item.title || "Untitled record"}</h3><span>{item.module}</span></div>
            <strong>{Math.round(item.score*100)} / 100</strong>
            <p>Signals: {item.explanation.join(", ") || "No positive ranking signals"}</p>
            <small>{item.tags.join(" · ")}</small>
          </article>) : <p style={panel}>No matching records. Try another search or refresh your data.</p>}
        </section>
      </>}
    {notice && <p className="central-ai-notice" role="status">{notice}</p>}
    <p className="central-ai-footnote">Read-only dashboard. It does not create, edit, approve, publish, message customers, or access the separate Coffee Ethiopia database. Recommendations are not automated decisions.</p>
    {lastLoaded && <p className="central-ai-timestamp">Last refreshed: {lastLoaded.toLocaleString()}</p>}
  </div>;
}
