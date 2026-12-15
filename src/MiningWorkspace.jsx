import React, { useMemo, useState } from "react";

const initialProjects = [
  { id: "PRJ-DEMO-001", name: "Demo geological study", commodity: "User-defined", location: "Administrative area only", status: "Draft", owner: "Demo workspace" }
];

export default function MiningWorkspace() {
  const [projects, setProjects] = useState(initialProjects);
  const [samples, setSamples] = useState([]);
  const [results, setResults] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [commodity, setCommodity] = useState("");
  const [location, setLocation] = useState("");
  const [projectStatus, setProjectStatus] = useState("Draft");
  const [sampleCode, setSampleCode] = useState("");
  const [sampleType, setSampleType] = useState("Rock");
  const [collectedOn, setCollectedOn] = useState("");
  const [custodyNote, setCustodyNote] = useState("");
  const [labSample, setLabSample] = useState("");
  const [labName, setLabName] = useState("");
  const [certificate, setCertificate] = useState("");
  const [method, setMethod] = useState("");
  const [analyte, setAnalyte] = useState("");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("");
  const [reviewStatus, setReviewStatus] = useState("Unreviewed");
  const [notice, setNotice] = useState("");
  const [active, setActive] = useState("projects");

  const selectedProject = projects[0]?.id || "";
  const sampleOptions = useMemo(() => samples.map(s => ({ value: s.id, label: s.code + " — " + s.type })), [samples]);

  function addProject(e) {
    e.preventDefault();
    if (!projectName.trim()) return setNotice("Enter a project name.");
    const id = "PRJ-" + String(projects.length + 1).padStart(4, "0");
    setProjects(current => [...current, { id, name: projectName.trim(), commodity: commodity.trim() || "Not specified", location: location.trim() || "Not specified", status: projectStatus, owner: "Current preview user" }]);
    setProjectName(""); setCommodity(""); setLocation(""); setNotice("Project added to this browser preview.");
  }
  function addSample(e) {
    e.preventDefault();
    if (!selectedProject) return setNotice("Create a project before registering a sample.");
    if (!sampleCode.trim()) return setNotice("Enter a unique sample code.");
    if (samples.some(s => s.projectId === selectedProject && s.code.toLowerCase() === sampleCode.trim().toLowerCase())) return setNotice("That sample code already exists in this project.");
    const id = "SMP-" + String(samples.length + 1).padStart(4, "0");
    setSamples(current => [...current, { id, code: sampleCode.trim(), type: sampleType, projectId: selectedProject, collectedOn: collectedOn || "Not recorded", custody: [{ at: new Date().toISOString(), note: custodyNote.trim() || "Sample registered in preview", actor: "Current preview user" }] }]);
    setSampleCode(""); setCollectedOn(""); setCustodyNote(""); setNotice("Sample registered. A first custody event was added in this preview.");
  }
  function addResult(e) {
    e.preventDefault();
    if (!labSample) return setNotice("Select a registered sample.");
    if (!labName.trim() || !certificate.trim() || !analyte.trim() || value.trim() === "") return setNotice("Complete the laboratory, certificate, analyte and result fields.");
    const id = "LAB-" + String(results.length + 1).padStart(4, "0");
    setResults(current => [...current, { id, sampleId: labSample, lab: labName.trim(), certificate: certificate.trim(), method: method.trim() || "Not supplied", analyte: analyte.trim(), value, unit: unit.trim(), review: reviewStatus }]);
    setLabName(""); setCertificate(""); setMethod(""); setAnalyte(""); setValue(""); setUnit(""); setNotice("Laboratory result added as a preview record. Verify against the original certificate.");
  }

  return <section className="mining-section mining-workspace">
    <p className="mining-kicker">LOCAL PREVIEW · TEST DATA ONLY</p>
    <h2>Geological project workspace</h2>
    <p className="mining-reader-intro">Create sample project records, register samples and capture laboratory result references. These records exist only in this browser session; they are not saved to MEA BOKO servers.</p>
    <div className="mining-workspace-tabs">
      {[[ "projects", "Projects" ], [ "samples", "Samples & custody" ], [ "laboratory", "Laboratory results" ], [ "reports", "Report readiness" ]].map(([key, label]) => <button key={key} className={active === key ? "active" : ""} onClick={() => setActive(key)}>{label}</button>)}
    </div>
    {notice && <p className="mining-workspace-notice" role="status">{notice}</p>}
    {active === "projects" && <>
      <form className="mining-workspace-form" onSubmit={addProject}>
        <h3>Register a project</h3>
        <label>Project name<input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. Geological baseline study" /></label>
        <label>Commodity / study focus<input value={commodity} onChange={e => setCommodity(e.target.value)} placeholder="Enter classification; not independently verified" /></label>
        <label>Administrative location<input value={location} onChange={e => setLocation(e.target.value)} placeholder="Region / zone / district; avoid public precise coordinates" /></label>
        <label>Project status<select value={projectStatus} onChange={e => setProjectStatus(e.target.value)}><option>Draft</option><option>Under review</option><option>Active</option><option>On hold</option><option>Closed</option></select></label>
        <button type="submit">Add project</button>
      </form>
      <h3>Project register ({projects.length})</h3>
      <div className="mining-workspace-table"><table><thead><tr><th>Project ID</th><th>Name</th><th>Study focus</th><th>Location</th><th>Status</th></tr></thead><tbody>{projects.map(p => <tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.commodity}</td><td>{p.location}</td><td>{p.status}</td></tr>)}</tbody></table></div>
    </>}
    {active === "samples" && <>
      <form className="mining-workspace-form" onSubmit={addSample}>
        <h3>Register a sample</h3>
        <label>Project<select value={selectedProject} disabled><option value={selectedProject}>{projects[0]?.name || "No project"}</option></select></label>
        <label>Unique sample code<input value={sampleCode} onChange={e => setSampleCode(e.target.value)} placeholder="e.g. SAMPLE-001" /></label>
        <label>Sample type<select value={sampleType} onChange={e => setSampleType(e.target.value)}><option>Rock</option><option>Soil</option><option>Sediment</option><option>Core</option><option>Water</option><option>Other</option></select></label>
        <label>Collection date<input type="date" value={collectedOn} onChange={e => setCollectedOn(e.target.value)} /></label>
        <label className="wide">Custody note<input value={custodyNote} onChange={e => setCustodyNote(e.target.value)} placeholder="Received by / transfer reference; no sensitive details" /></label>
        <button type="submit">Register sample</button>
      </form>
      <h3>Sample register ({samples.length})</h3>
      {samples.length ? <div className="mining-workspace-table"><table><thead><tr><th>Sample ID</th><th>Sample code</th><th>Type</th><th>Collected</th><th>Custody events</th></tr></thead><tbody>{samples.map(s => <tr key={s.id}><td>{s.id}</td><td>{s.code}</td><td>{s.type}</td><td>{s.collectedOn}</td><td>{s.custody.length}</td></tr>)}</tbody></table></div> : <p className="mining-workspace-empty">No samples registered yet.</p>}
    </>}
    {active === "laboratory" && <>
      <form className="mining-workspace-form" onSubmit={addResult}>
        <h3>Record a laboratory result</h3>
        <label>Sample<select value={labSample} onChange={e => setLabSample(e.target.value)}><option value="">Select sample</option>{sampleOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <label>Laboratory name<input value={labName} onChange={e => setLabName(e.target.value)} placeholder="As printed on certificate" /></label>
        <label>Certificate reference<input value={certificate} onChange={e => setCertificate(e.target.value)} placeholder="Certificate / report number" /></label>
        <label>Reported method<input value={method} onChange={e => setMethod(e.target.value)} placeholder="Copy from laboratory certificate" /></label>
        <label>Analyte / parameter<input value={analyte} onChange={e => setAnalyte(e.target.value)} placeholder="As reported by laboratory" /></label>
        <label>Reported value<input value={value} onChange={e => setValue(e.target.value)} placeholder="Keep original notation" /></label>
        <label>Unit<input value={unit} onChange={e => setUnit(e.target.value)} placeholder="As reported" /></label>
        <label>Review status<select value={reviewStatus} onChange={e => setReviewStatus(e.target.value)}><option>Unreviewed</option><option>Pending verification</option><option>Reviewed against certificate</option></select></label>
        <button type="submit">Add result reference</button>
      </form>
      <h3>Laboratory register ({results.length})</h3>
      {results.length ? <div className="mining-workspace-table"><table><thead><tr><th>Result ID</th><th>Sample</th><th>Laboratory</th><th>Certificate</th><th>Parameter</th><th>Reported result</th><th>Review</th></tr></thead><tbody>{results.map(r => <tr key={r.id}><td>{r.id}</td><td>{samples.find(s => s.id === r.sampleId)?.code || r.sampleId}</td><td>{r.lab}</td><td>{r.certificate}</td><td>{r.analyte}</td><td>{r.value} {r.unit}</td><td>{r.review}</td></tr>)}</tbody></table></div> : <p className="mining-workspace-empty">No laboratory result references yet.</p>}
    </>}
    {active === "reports" && <>
      <h3>Report readiness checklist</h3>
      <div className="mining-report-checks">
        {[[ "Project registered", projects.length > 0 ], [ "Samples registered", samples.length > 0 ], [ "Laboratory references recorded", results.length > 0 ], [ "Laboratory certificates reviewed", results.length > 0 && results.every(r => r.review === "Reviewed against certificate") ]].map(([label, done]) => <div key={label}><span className={done ? "done" : ""}>{done ? "✓" : "○"}</span>{label}</div>)}
      </div>
      <p className="mining-reader-note">This checklist only indicates whether preview records exist. It does not assess geological validity, mineral grade, reserves, economic viability, environmental compliance or permit status. Reports require original source documents and qualified professional review.</p>
      <button className="mining-workspace-export" onClick={() => {
        const payload = { previewOnly: true, projects, samples, laboratoryResults: results, generatedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "mea-mining-preview-records.json"; a.click(); URL.revokeObjectURL(url);
      }}>Export preview records (JSON)</button>
    </>}
    <p className="mining-workspace-footnote">Demonstration only: refresh clears this preview data. No database, private file storage, account roles or server-side audit trail is connected yet.</p>
  </section>;
}
