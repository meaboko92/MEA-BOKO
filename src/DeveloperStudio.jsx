import React, { useMemo, useState } from "react";
import "./developer-studio.css";
import DeveloperOperations from "./DeveloperOperations.jsx";

const areas = [
  { title: "Application workspace", detail: "Plan modules, inspect source files and prepare implementation tasks.", tag: "BUILD" },
  { title: "AI coding desk", detail: "Prepare structured prompts for your connected coding assistant. API execution is not performed in this browser module.", tag: "ASSIST" },
  { title: "Integration directory", detail: "Keep existing services organized without replacing their credentials or connections.", tag: "CONNECT" },
  { title: "Quality & release", detail: "Track tests, reviews, deployment readiness and release notes.", tag: "SHIP" }
];

const integrations = [
  ["GitHub", "Repository, branches, pull requests and source control", "https://github.com/meaboko92/MEA-BOKO"],
  ["Supabase", "Existing Super App database and authentication configuration", "https://supabase.com/dashboard"],
  ["Cloudflare", "Worker deployment and build monitoring", "https://dash.cloudflare.com/"],
  ["Make", "Central AI scenarios and automation workflows", "https://www.make.com/"],
  ["Grok / xAI", "AI provider integration; keep API keys in server-side secrets", "https://console.x.ai/"],
  ["Telegram", "MEA BOKO bot gateway and admin bot", "https://web.telegram.org/"]
];

export default function DeveloperStudio({ onBack }) {
  const [project, setProject] = useState("MEA BOKO SUPER APP");
  const [goal, setGoal] = useState("");
  const [task, setTask] = useState("Build a new feature");
  const [copied, setCopied] = useState(false);
  const prompt = useMemo(() => [
    "MEA BOKO DEVELOPER STUDIO — IMPLEMENTATION BRIEF",
    "Project: " + project,
    "Task type: " + task,
    "Goal: " + (goal.trim() || "Describe the feature and acceptance criteria."),
    "Guardrails: preserve existing modules and integrations; keep Coffee Ethiopia independent; do not expose secrets in client code; use a feature branch and pull request; run the production build and report actual test results.",
    "Deliverables: implementation plan, changed files, validation results, deployment notes and rollback considerations."
  ].join("\n"), [project, goal, task]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return <main className="dev-studio">
    <header className="ds-topbar">
      <button type="button" className="ds-back" onClick={onBack}>← Super App</button>
      <div className="ds-brand"><span>MB</span><div>MEA BOKO<small>DEVELOPER STUDIO</small></div></div>
      <span className="ds-status">ENGINEERING WORKSPACE</span>
    </header>
    <section className="ds-hero">
      <p className="ds-kicker">DESIGN · DEVELOP · TEST · DEPLOY</p>
      <h1>Build the next<br/><em>MEA BOKO.</em></h1>
      <p>A central workspace for product engineering, code planning, integrations and release readiness.</p>
      <div className="ds-hero-actions">
        <a href="https://github.com/meaboko92/MEA-BOKO" target="_blank" rel="noreferrer" className="ds-primary">Open GitHub repository ↗</a>
        <a href="#dev-prompt" className="ds-secondary">Prepare a coding task ↓</a>
      </div>
    </section>
    <section className="ds-metrics">
      <article><strong>01</strong><span>Plan features</span></article>
      <article><strong>02</strong><span>Preserve integrations</span></article>
      <article><strong>03</strong><span>Validate changes</span></article>
      <article><strong>04</strong><span>Release safely</span></article>
    </section>
    <section className="ds-area-grid">
      {areas.map((area) => <article className="ds-card" key={area.title}><span>{area.tag}</span><h2>{area.title}</h2><p>{area.detail}</p></article>)}
    </section>
    <DeveloperOperations />
    <section className="ds-section">
      <div className="ds-section-head"><div><p className="ds-kicker">CONNECTED SERVICES</p><h2>Integration directory</h2></div><span>Existing systems retained</span></div>
      <div className="ds-integration-grid">
        {integrations.map(([name, detail, url]) => <a className="ds-integration" href={url} target="_blank" rel="noreferrer" key={name}><span className="ds-integration-mark">{name.slice(0,2).toUpperCase()}</span><span><strong>{name}</strong><small>{detail}</small></span><b>↗</b></a>)}
      </div>
      <p className="ds-note">Connection status is not verified by this directory. Manage credentials in the provider's secure settings; never paste private API keys into prompts or browser-visible code.</p>
    </section>
    <section className="ds-section" id="dev-prompt">
      <div className="ds-section-head"><div><p className="ds-kicker">AI ENGINEERING DESK</p><h2>Prepare an implementation brief</h2></div><span>Copy-ready</span></div>
      <div className="ds-form">
        <label>Project<select value={project} onChange={e=>setProject(e.target.value)}><option>MEA BOKO SUPER APP</option><option>Developer Studio</option><option>Creative Studio</option><option>Shared platform services</option></select></label>
        <label>Task type<select value={task} onChange={e=>setTask(e.target.value)}><option>Build a new feature</option><option>Fix a bug</option><option>Review an integration</option><option>Improve performance</option><option>Prepare a release</option></select></label>
        <label className="ds-wide">Describe the goal<textarea rows="5" value={goal} onChange={e=>setGoal(e.target.value)} placeholder="Describe what you want to build, who will use it and how success should be tested."/></label>
        <div className="ds-prompt-preview"><strong>Implementation guardrails</strong><p>Use a feature branch and pull request. Preserve existing systems, protect secrets, test before release, and report limitations honestly.</p></div>
        <button type="button" className="ds-primary" onClick={copyPrompt}>{copied ? "Brief copied ✓" : "Copy implementation brief"}</button>
      </div>
    </section>
    <footer className="ds-footer"><span>© {new Date().getFullYear()} MEA BOKO</span><span>DEVELOPER STUDIO · FOUNDATION RELEASE</span></footer>
  </main>;
}
