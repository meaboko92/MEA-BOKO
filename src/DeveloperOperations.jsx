import React, { useMemo, useState } from "react";
import "./developer-operations.css";

const onboardingSteps = [
  "Platform orientation",
  "Repository and branch workflow",
  "Code review standards",
  "Security and secrets training",
  "Testing and release process"
];

const emptyForm = { name: "", email: "", role: "Frontend Developer", specialties: "" };

export default function DeveloperOperations() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");

  const visibleMembers = useMemo(() => members.filter((member) => {
    const matchesText = (member.name + " " + member.email + " " + member.role + " " + member.specialties).toLowerCase().includes(query.toLowerCase());
    return matchesText && (statusFilter === "All" || member.status === statusFilter);
  }), [members, query, statusFilter]);

  const activeCount = members.filter((member) => member.status === "Active").length;
  const onboardingCount = members.filter((member) => member.steps.every(Boolean)).length;

  function addMember(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setMessage("Enter a display name before adding a team profile.");
      return;
    }
    const duplicate = form.email.trim() && members.some((member) => member.email.toLowerCase() === form.email.trim().toLowerCase());
    if (duplicate) {
      setMessage("A profile with that work email is already in this session.");
      return;
    }
    setMembers((current) => [...current, {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      specialties: form.specialties.trim(),
      status: "Invited",
      steps: onboardingSteps.map(() => false),
      openTasks: 0,
      completedTasks: 0
    }]);
    setForm(emptyForm);
    setMessage("Profile added to this browser session only. No invitation was sent.");
  }

  function updateMember(id, changes) {
    setMembers((current) => current.map((member) => member.id === id ? { ...member, ...changes } : member));
  }

  function updateTaskCount(id, key, value) {
    const safeValue = Math.max(0, Math.min(999, Number(value) || 0));
    updateMember(id, { [key]: safeValue });
  }

  return <section className="do-panel" aria-labelledby="do-title">
    <div className="do-heading">
      <div>
        <p className="do-kicker">PEOPLE · ONBOARDING · WORKLOAD</p>
        <h2 id="do-title">Developer Operations</h2>
        <p>Organize the engineering team, track onboarding and review workload in one workspace.</p>
      </div>
      <span className="do-preview-tag">SESSION PREVIEW</span>
    </div>

    <div className="do-warning" role="note">
      <strong>Prototype mode — not a live staff database.</strong>
      <span>Profiles and checklist changes remain in this browser session and disappear when the page is refreshed. No emails are sent, no app accounts are created, and no repository or production permissions are changed. Do not enter confidential or sensitive information.</span>
    </div>

    <div className="do-stats" aria-label="Team summary">
      <article><strong>{members.length}</strong><span>Profiles in session</span></article>
      <article><strong>{activeCount}</strong><span>Marked active</span></article>
      <article><strong>{onboardingCount}</strong><span>Onboarding complete</span></article>
    </div>

    <div className="do-layout">
      <form className="do-form" onSubmit={addMember}>
        <h3>Add a team profile</h3>
        <label>Display name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Team member name" maxLength={80} required /></label>
        <label>Work email (optional)<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@company.com" maxLength={120} /></label>
        <label>Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
          <option>Frontend Developer</option><option>Backend Developer</option><option>Full-stack Developer</option><option>QA Engineer</option><option>DevOps Engineer</option><option>UI/UX Designer</option><option>Security Engineer</option><option>Project Coordinator</option><option>Other</option>
        </select></label>
        <label>Specialties<input value={form.specialties} onChange={(event) => setForm({ ...form, specialties: event.target.value })} placeholder="React, APIs, testing..." maxLength={160} /></label>
        <button type="submit" className="do-primary">Add profile to session</button>
        {message && <p className="do-message" role="status">{message}</p>}
      </form>

      <div className="do-directory">
        <div className="do-directory-head">
          <h3>Team directory</h3>
          <span>{visibleMembers.length} shown</span>
        </div>
        <div className="do-filters">
          <input aria-label="Search team profiles" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, role or skill..." />
          <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All</option><option>Invited</option><option>Active</option><option>On leave</option><option>Inactive</option>
          </select>
        </div>
        {visibleMembers.length === 0 ? <div className="do-empty"><strong>No team profiles yet</strong><span>Add a profile to preview onboarding and workload tracking. This preview is not connected to a shared database.</span></div> :
          <div className="do-member-list">
            {visibleMembers.map((member) => <article className="do-member" key={member.id}>
              <div className="do-member-top">
                <div><h4>{member.name}</h4><p>{member.role}{member.specialties ? " · " + member.specialties : ""}</p>{member.email && <small>{member.email}</small>}</div>
                <select aria-label={"Status for " + member.name} value={member.status} onChange={(event) => updateMember(member.id, { status: event.target.value })}>
                  <option>Invited</option><option>Active</option><option>On leave</option><option>Inactive</option>
                </select>
              </div>
              <div className="do-onboarding">
                <div className="do-onboarding-title"><strong>Onboarding checklist</strong><span>{member.steps.filter(Boolean).length}/{onboardingSteps.length}</span></div>
                {onboardingSteps.map((step, index) => <label key={step}><input type="checkbox" checked={member.steps[index]} onChange={(event) => updateMember(member.id, { steps: member.steps.map((checked, i) => i === index ? event.target.checked : checked) })} />{step}</label>)}
              </div>
              <div className="do-workload">
                <label>Open tasks<input type="number" min="0" max="999" value={member.openTasks} onChange={(event) => updateTaskCount(member.id, "openTasks", event.target.value)} /></label>
                <label>Completed tasks<input type="number" min="0" max="999" value={member.completedTasks} onChange={(event) => updateTaskCount(member.id, "completedTasks", event.target.value)} /></label>
                <button type="button" className="do-remove" onClick={() => setMembers((current) => current.filter((item) => item.id !== member.id))}>Remove from preview</button>
              </div>
            </article>)}
          </div>
        }
      </div>
    </div>

    <div className="do-next">
      <strong>Required before live use</strong>
      <ul>
        <li>Connect a verified backend and define an employee-profile schema.</li>
        <li>Enforce administrator-only access with database row-level security.</li>
        <li>Link workload summaries to the actual project task register.</li>
        <li>Add server-side validation, audit events and automated authorization tests.</li>
        <li>Only an authorized owner should approve account invitations and external system permissions.</li>
      </ul>
    </div>
  </section>;
}
