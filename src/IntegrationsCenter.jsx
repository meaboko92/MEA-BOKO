import React from "react";

const items = [
  {
    name: "GitHub",
    group: "Development",
    status: "Repository access verified",
    detail: "The MEA BOKO repository is accessible and the integration-centre work is being prepared on a feature branch.",
    href: "https://github.com/meaboko92/MEA-BOKO",
    action: "Open repository",
    tone: "good"
  },
  {
    name: "Cloudflare",
    group: "Hosting",
    status: "Deployment workflow found",
    detail: "A Cloudflare Workers deployment workflow and Wrangler configuration exist. The deployment credential and latest production status still need verification.",
    href: "https://dash.cloudflare.com/",
    action: "Open Cloudflare",
    tone: "review"
  },
  {
    name: "Supabase",
    group: "Database",
    status: "Project configuration found",
    detail: "The repository references the MEA BOKO Supabase project. Live connectivity, policies and production readiness have not been tested here.",
    href: "https://supabase.com/dashboard",
    action: "Open Supabase",
    tone: "review"
  },
  {
    name: "Make",
    group: "Automation",
    status: "Reconnect required",
    detail: "The repository's integration notes report an expired or scope-limited Make connection. Existing scenarios must be audited before changes or activation.",
    href: "https://www.make.com/",
    action: "Open Make",
    tone: "blocked"
  },
  {
    name: "OpenAI / ChatGPT API",
    group: "Artificial intelligence",
    status: "App-side API setup pending",
    detail: "ChatGPT is available in this assistant, but that does not automatically connect the MEA BOKO website. Add an OpenAI API key only as a server-side secret after the backend endpoint is implemented.",
    href: "https://platform.openai.com/",
    action: "Open OpenAI platform",
    tone: "pending"
  },
  {
    name: "Canva",
    group: "Creative tools",
    status: "ChatGPT connector available",
    detail: "Canva can be used through its ChatGPT connection. A direct Canva integration inside the MEA BOKO app has not yet been implemented.",
    href: "https://www.canva.com/",
    action: "Open Canva",
    tone: "review"
  }
];

const colors = {
  good: { color: "#16794b", bg: "#e8f6ee" },
  review: { color: "#8a5a08", bg: "#fff4d9" },
  blocked: { color: "#a33a32", bg: "#fdecea" },
  pending: { color: "#475569", bg: "#edf1f5" }
};

export default function IntegrationsCenter() {
  return (
    <div style={{ minHeight: "100vh", background: "#f4f6fa", color: "#14243a", fontFamily: "Inter, system-ui, sans-serif" }}>
      <header style={{ background: "#102744", color: "#fff", padding: "18px clamp(18px, 5vw, 64px)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <a href="#central-ai" style={{ color: "#f3d58a", textDecoration: "none", fontWeight: 700 }}>← Central AI</a>
        <div style={{ fontWeight: 800, letterSpacing: ".08em" }}>MEA BOKO <span style={{ color: "#e5bd62" }}>INTEGRATIONS CENTRE</span></div>
      </header>
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "42px 20px 64px" }}>
        <p style={{ color: "#a27a2f", fontSize: 12, fontWeight: 800, letterSpacing: ".16em" }}>ONE PLATFORM · CONNECTED SERVICES</p>
        <h1 style={{ fontSize: "clamp(30px, 5vw, 48px)", lineHeight: 1.08, margin: "10px 0 12px", color: "#102744" }}>Integration control centre</h1>
        <p style={{ maxWidth: 760, lineHeight: 1.7, color: "#526174" }}>A single place to review the services supporting MEA BOKO SUPER APP. Status labels reflect what has been verified in the repository—not assumptions about live production connections.</p>

        <section style={{ marginTop: 28, padding: 22, borderRadius: 18, background: "#fff", border: "1px solid #e1e7ef", boxShadow: "0 8px 28px rgba(16,39,68,.06)" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "#102744" }}>Security rule</h2>
          <p style={{ margin: 0, lineHeight: 1.7, color: "#526174" }}>Never place API keys, service-role keys, passwords or access tokens in React code, public environment variables, Git commits or chat messages. Keep secrets in Cloudflare Worker secrets or an approved server-side secret manager. The browser must never receive privileged keys.</p>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 16, marginTop: 24 }}>
          {items.map((item) => (
            <article key={item.name} style={{ background: "#fff", border: "1px solid #e1e7ef", borderRadius: 16, padding: 20, display: "flex", flexDirection: "column", minHeight: 218 }}>
              <div style={{ color: "#a27a2f", fontSize: 11, fontWeight: 800, letterSpacing: ".12em" }}>{item.group.toUpperCase()}</div>
              <h2 style={{ margin: "8px 0 10px", fontSize: 21, color: "#102744" }}>{item.name}</h2>
              <span style={{ alignSelf: "flex-start", padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 750, color: colors[item.tone].color, background: colors[item.tone].bg }}>{item.status}</span>
              <p style={{ margin: "14px 0 20px", color: "#526174", lineHeight: 1.6, fontSize: 14, flex: 1 }}>{item.detail}</p>
              <a href={item.href} target="_blank" rel="noreferrer" style={{ color: "#102f55", fontWeight: 750, textDecoration: "none" }}>{item.action} ↗</a>
            </article>
          ))}
        </div>

        <section style={{ marginTop: 28, padding: 22, borderRadius: 18, background: "#102744", color: "#fff" }}>
          <p style={{ margin: 0, color: "#e5bd62", fontSize: 11, fontWeight: 800, letterSpacing: ".14em" }}>IMPLEMENTATION SEQUENCE</p>
          <ol style={{ lineHeight: 1.9, paddingLeft: 22, marginBottom: 0 }}>
            <li>Verify GitHub Actions build and Cloudflare deployment status.</li>
            <li>Confirm the existing MEA BOKO Supabase project, schema and row-level security.</li>
            <li>Reconnect Make and audit existing scenarios before editing.</li>
            <li>Implement a secure server-side AI gateway for OpenAI and other approved providers.</li>
            <li>Add Canva and social-media workflows with human approval before publishing.</li>
          </ol>
        </section>
        <p style={{ marginTop: 22, color: "#64748b", fontSize: 13, lineHeight: 1.6 }}>The Coffee Ethiopia app and database remain independent. This centre coordinates links and status only; it does not merge or migrate Coffee infrastructure.</p>
      </main>
    </div>
  );
}
