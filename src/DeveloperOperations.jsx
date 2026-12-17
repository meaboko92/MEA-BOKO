import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./developer-operations.css";

const onboardingSteps = [
  ["platform_orientation", "Platform orientation"],
  ["repository_workflow", "Repository and branch workflow"],
  ["code_review", "Code review standards"],
  ["security_training", "Security and secrets training"],
  ["testing_release", "Testing and release process"]
];
const emptyForm = { name: "", email: "", role: "Frontend Developer", specialties: "" };

export default function DeveloperOperations() {
  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [members, setMembers] = useState([]);
  const [onboarding, setOnboarding] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [taskMessage, setTaskMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("Checking administrator access…");
  const [busy, setBusy] = useState(false);

  const isAdmin = session?.user?.app_metadata?.role === "admin";

  const refresh = useCallback(async (user) => {
    if (!user || user.app_metadata?.role !== "admin") {
      setMembers([]); setOnboarding([]); setTasks([]);
      return;
    }
    setBusy(true);
    const [profileResult, onboardingResult] = await Promise.all([
      supabase.from("developer_profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("developer_onboarding_items").select("*").order("created_at", { ascending: true })
    ]);
    const coreError = profileResult.error || onboardingResult.error;
    if (coreError) {
      setMessage("Developer Operations profile backend is not ready. Apply the reviewed database migration, then refresh. Details: " + coreError.message);
      setBusy(false);
      return;
    }
    setMembers(profileResult.data || []);
    setOnboarding(onboardingResult.data || []);

    // Fetch every task page so workload totals are not silently capped at 1,000.
    const pageSize = 1000;
    const allTasks = [];
    let from = 0;
    let taskError = null;
    while (true) {
      const { data, error } = await supabase
        .from("super_ai_tasks")
        .select("id,assigned_to,status,title,department_key,due_at")
        .order("id", { ascending: true })
        .range(from, from + pageSize - 1);
      if (error) {
        taskError = error;
        break;
      }
      allTasks.push(...(data || []));
      if (!data || data.length < pageSize) break;
      from += pageSize;
    }
    setTasks(allTasks);
    setTaskMessage(taskError
      ? "Task workload is temporarily unavailable: " + taskError.message
      : "");
    setMessage("");
    setBusy(false);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setMessage("Could not verify session: " + error.message);
      const next = data.session || null;
      setSession(next);
      setAuthChecked(true);
      if (next?.user?.app_metadata?.role === "admin") refresh(next.user);
      else setMessage(next ? "This account is signed in but does not have the trusted administrator role." : "Sign in with a trusted administrator account to use this department.");
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next?.user?.app_metadata?.role === "admin") refresh(next.user);
      else {
        setMembers([]); setOnboarding([]); setTasks([]);
        setMessage(next ? "Administrator access is required." : "Sign in with a trusted administrator account to use this department.");
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [refresh]);

  const taskCounts = useMemo(() => {
    const result = new Map();
    for (const task of tasks) {
      if (!task.assigned_to) continue;
      const current = result.get(task.assigned_to) || { open: 0, in_progress: 0, blocked: 0, completed: 0 };
      if (Object.prototype.hasOwnProperty.call(current, task.status)) current[task.status] += 1;
      else if (task.status !== "completed") current.open += 1;
      result.set(task.assigned_to, current);
    }
    return result;
  }, [tasks]);

  const visibleMembers = useMemo(() => members.filter((member) => {
    const text = [member.display_name, member.work_email, member.role_title, (member.specialties || []).join(" ")].join(" ").toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === "All" || member.status === statusFilter);
  }), [members, query, statusFilter]);

  const completedProfiles = members.filter((member) => member.onboarding_status === "completed").length;
  const activeCount = members.filter((member) => member.status === "active").length;

  async function addMember(event) {
    event.preventDefault();
    if (!isAdmin) return setMessage("Administrator access is required.");
    if (form.name.trim().length < 2) return setMessage("Enter a display name with at least two characters.");
    setBusy(true); setMessage("");
    const payload = {
      display_name: form.name.trim(),
      work_email: form.email.trim() ? form.email.trim().toLowerCase() : null,
      role_title: form.role,
      specialties: form.specialties.split(",").map((item) => item.trim()).filter(Boolean),
      created_by: session.user.id,
      updated_by: session.user.id
    };
    const { data, error } = await supabase.from("developer_profiles").insert(payload).select("*").single();
    if (error) {
      setMessage("Could not save developer profile: " + error.message);
      setBusy(false);
      return;
    }
    const checklistRows = onboardingSteps.map(([item_key, title]) => ({ developer_id: data.id, item_key, title }));
    const checklistResult = await supabase.from("developer_onboarding_items").insert(checklistRows);
    if (checklistResult.error) setMessage("Profile saved, but onboarding checklist creation needs attention: " + checklistResult.error.message);
    else setMessage("Developer profile saved securely. No invitation or external permissions were granted.");
    setForm(emptyForm);
    await refresh(session.user);
  }

  async function updateStatus(member, status) {
    if (!isAdmin) return;
    setBusy(true);
    const { error } = await supabase.from("developer_profiles").update({ status, updated_by: session.user.id }).eq("id", member.id);
    setMessage(error ? "Status update failed: " + error.message : "Developer status updated.");
    await refresh(session.user);
  }

  async function updateOnboarding(member, item, checked) {
    if (!isAdmin) return;
    setBusy(true);
    const { error } = await supabase.from("developer_onboarding_items").update({
      status: checked ? "completed" : "pending",
      completed_at: checked ? new Date().toISOString() : null,
      completed_by: checked ? session.user.id : null,
      updated_at: new Date().toISOString()
    }).eq("id", item.id);
    if (error) {
      setMessage("Checklist update failed: " + error.message);
      setBusy(false);
      return;
    }
    const nextItems = onboarding.map((row) => row.id === item.id ? { ...row, status: checked ? "completed" : "pending" } : row);
    const forMember = nextItems.filter((row) => row.developer_id === member.id);
    const nextStatus = forMember.length > 0 && forMember.every((row) => row.status === "completed") ? "completed" : forMember.some((row) => row.status === "completed") ? "in_progress" : "not_started";
    const profileUpdate = await supabase.from("developer_profiles").update({ onboarding_status: nextStatus, updated_by: session.user.id }).eq("id", member.id);
    if (profileUpdate.error) setMessage("Checklist saved, but profile summary could not update: " + profileUpdate.error.message);
    else setMessage("Onboarding progress saved.");
    await refresh(session.user);
  }

  if (!authChecked) return <section className="do-panel"><p>Checking secure administrator session…</p></section>;

  return <section className="do-panel" aria-labelledby="do-title">
    <div className="do-heading">
      <div>
        <p className="do-kicker">PEOPLE · ONBOARDING · WORKLOAD</p>
        <h2 id="do-title">Developer Operations</h2>
        <p>Manage the engineering directory, onboarding and task assignments in the Super App.</p>
      </div>
      <span className="do-preview-tag">{isAdmin ? "ADMIN WORKSPACE" : "RESTRICTED"}</span>
    </div>

    {!isAdmin ? <div className="do-warning" role="alert">
      <strong>Administrator access required.</strong>
      <span>{message || "Sign in with an account whose trusted app_metadata role is admin. Database row-level security independently enforces this restriction."}</span>
    </div> : <>
      <div className="do-stats" aria-label="Team summary">
        <article><strong>{members.length}</strong><span>Team profiles</span></article>
        <article><strong>{activeCount}</strong><span>Active developers</span></article>
        <article><strong>{completedProfiles}</strong><span>Onboarding complete</span></article>
      </div>

      <div className="do-layout">
        <form className="do-form" onSubmit={addMember}>
          <h3>Add a team profile</h3>
          <label>Display name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Team member name" maxLength={80} required /></label>
          <label>Work email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@company.com" maxLength={254} /></label>
          <label>Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option>Frontend Developer</option><option>Backend Developer</option><option>Full-stack Developer</option><option>QA Engineer</option><option>DevOps Engineer</option><option>UI/UX Designer</option><option>Security Engineer</option><option>Project Coordinator</option><option>Other</option>
          </select></label>
          <label>Specialties<input value={form.specialties} onChange={(event) => setForm({ ...form, specialties: event.target.value })} placeholder="React, APIs, testing…" maxLength={300} /></label>
          <button type="submit" className="do-primary" disabled={busy}>Save developer profile</button>
          {message && <p className="do-message" role="status">{message}</p>}
        </form>

        <div className="do-directory">
          <div className="do-directory-head"><h3>Team directory</h3><span>{visibleMembers.length} shown</span></div>
          <div className="do-filters">
            <input aria-label="Search team profiles" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, role or skill…" />
            <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="All">All</option><option value="invited">Invited</option><option value="active">Active</option><option value="on_leave">On leave</option><option value="inactive">Inactive</option>
            </select>
          </div>
          {visibleMembers.length === 0 ? <div className="do-empty"><strong>No team profiles yet</strong><span>Add a developer profile. Only trusted administrators can access this directory.</span></div> :
            <div className="do-member-list">
              {visibleMembers.map((member) => {
                const items = onboarding.filter((row) => row.developer_id === member.id);
                const counts = member.user_id ? taskCounts.get(member.user_id) || { open: 0, in_progress: 0, blocked: 0, completed: 0 } : null;
                return <article className="do-member" key={member.id}>
                  <div className="do-member-top">
                    <div><h4>{member.display_name}</h4><p>{member.role_title}{member.specialties?.length ? " · " + member.specialties.join(", ") : ""}</p>{member.work_email && <small>{member.work_email}</small>}</div>
                    <select aria-label={"Status for " + member.display_name} value={member.status} onChange={(event) => updateStatus(member, event.target.value)} disabled={busy}>
                      <option value="invited">Invited</option><option value="active">Active</option><option value="on_leave">On leave</option><option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="do-onboarding">
                    <div className="do-onboarding-title"><strong>Onboarding checklist</strong><span>{items.filter((row) => row.status === "completed").length}/{items.length}</span></div>
                    {items.map((item) => <label key={item.id}><input type="checkbox" checked={item.status === "completed"} onChange={(event) => updateOnboarding(member, item, event.target.checked)} disabled={busy} />{item.title}</label>)}
                  </div>
                  <div className="do-workload-live">
                    <strong>Assigned tasks</strong>
                    {taskMessage ? <span>{taskMessage}</span> : counts ? <span>{counts.open} open · {counts.in_progress} in progress · {counts.blocked} blocked · {counts.completed} completed</span> : <span>No Super App account linked yet. Task totals will appear after the profile is linked to an Auth user.</span>}
                  </div>
                </article>;
              })}
            </div>
          }
        </div>
      </div>

      <div className="do-next">
        <strong>Access and governance</strong>
        <ul>
          <li>Profiles, onboarding, handovers and access requests are protected by administrator-only database policies.</li>
          <li>Access requests record approvals only. They do not invite users or grant GitHub, Supabase, Cloudflare, Base44 or Make permissions.</li>
          <li>Workload counts come from the existing Super AI task register and use assigned Auth user IDs.</li>
          <li>Administrative changes are recorded in a restricted audit table.</li>
        </ul>
      </div>
    </>}
  </section>;
}
