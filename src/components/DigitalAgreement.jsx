import React, { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabase.js";

/**
 * MEA BOKO Digital Agreement — reusable React form module.
 * This is a front-end draft workflow. Connect it to an authenticated backend,
 * audit log, PDF renderer and legally reviewed e-signature provider before
 * using it as a production signing service.
 */
const AGREEMENT_TYPES = [
  "Excavator / Machinery Rental",
  "Coffee Buying & Selling",
  "Vehicle / Trailer Rental",
  "Agricultural Product Supply",
  "Property Rental",
  "Brokerage / Commission",
  "Import & Export",
  "General Business Agreement",
];

const initialForm = {
  type: AGREEMENT_TYPES[0],
  reference: "",
  partyAName: "",
  partyACompany: "",
  partyAContact: "",
  partyAAddress: "",
  partyBName: "",
  partyBCompany: "",
  partyBContact: "",
  partyBAddress: "",
  partyCName: "",
  partyCCompany: "",
  partyCContact: "",
  partyCAddress: "",
  agentCommission: "",
  agentCommissionTerms: "",
  item: "",
  quantity: "",
  unit: "",
  amount: "",
  currency: "ETB",
  paymentTerms: "",
  startDate: "",
  endDate: "",
  deliveryLocation: "",
  qualityOrCondition: "",
  responsibilities: "",
  cancellation: "",
  additionalTerms: "",
};


function SignaturePad({ label, value, onChange }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const point = (event) => { const canvas = canvasRef.current; const rect = canvas.getBoundingClientRect(); return { x:(event.clientX-rect.left)*canvas.width/rect.width, y:(event.clientY-rect.top)*canvas.height/rect.height }; };
  const start = (event) => { const canvas=canvasRef.current; const ctx=canvas.getContext("2d"); drawing.current=true; canvas.setPointerCapture?.(event.pointerId); const p=point(event); ctx.beginPath(); ctx.moveTo(p.x,p.y); event.preventDefault(); };
  const move = (event) => { if(!drawing.current)return; const ctx=canvasRef.current.getContext("2d"); const p=point(event); ctx.lineWidth=2.5; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.strokeStyle="#14233b"; ctx.lineTo(p.x,p.y); ctx.stroke(); event.preventDefault(); };
  const finish = () => { if(!drawing.current)return; drawing.current=false; onChange(canvasRef.current.toDataURL("image/png")); };
  const clear = () => { const canvas=canvasRef.current; canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height); onChange(""); };
  return <div className="mb-field" style={{marginTop:12}}>
    <span>{label} — draw with finger, stylus or mouse</span>
    <canvas ref={canvasRef} width={700} height={180} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerLeave={finish} onPointerCancel={finish} style={{width:"100%",height:110,border:"1px solid #cbd5e1",borderRadius:8,background:"#fff",touchAction:"none"}} />
    <div className="mb-actions"><button className="mb-btn secondary" type="button" onClick={clear}>Clear signature</button><span style={{fontSize:12,alignSelf:"center"}}>{value ? "Handwritten signature captured on this device" : "No handwritten signature captured"}</span></div>
  </div>;
}
\nexport default function DigitalAgreement() {
  const [form, setForm] = useState(initialForm);
  const [acceptedA, setAcceptedA] = useState(false);
  const [acceptedB, setAcceptedB] = useState(false);
  const [acceptedC, setAcceptedC] = useState(false);
  const [signatureA, setSignatureA] = useState("");
  const [signatureB, setSignatureB] = useState("");
  const [signatureC, setSignatureC] = useState("");\n  const [drawnA, setDrawnA] = useState("");\n  const [drawnB, setDrawnB] = useState("");\n  const [drawnC, setDrawnC] = useState("");
  const [witness, setWitness] = useState("");
  const [stage, setStage] = useState("edit");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => { if (active) setUser(data.session?.user ?? null); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const authenticate = async (mode) => {
    if (!supabase) return setAuthMessage("Supabase environment settings are missing.");
    setAuthMessage("");
    const result = mode === "signup" ? await supabase.auth.signUp({ email: email.trim(), password }) : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (result.error) setAuthMessage(result.error.message);
    else if (mode === "signup" && !result.data.session) setAuthMessage("Check your email to confirm your account, then sign in.");
    else setAuthMessage("Account connected.");
  };

  const saveDraft = async () => {
    if (!supabase || !user) return setSaveMessage("Sign in to save a private draft.");
    setSaving(true); setSaveMessage("");
    const agreementNumber = `MB-${Date.now()}`;
    const parties = {
      first: { name: form.partyAName, company: form.partyACompany, contact: form.partyAContact, address: form.partyAAddress },
      second: { name: form.partyBName, company: form.partyBCompany, contact: form.partyBContact, address: form.partyBAddress },
      agent: { name: form.partyCName, company: form.partyCCompany, contact: form.partyCContact, address: form.partyCAddress, commission: form.agentCommission, commissionTerms: form.agentCommissionTerms }
    };
    const { data, error } = await supabase.from("agreements").insert({ created_by: user.id, agreement_number: agreementNumber, agreement_type: form.type, reference: form.reference || null, status: "draft", parties, terms: { ...form, partyAName: undefined, partyACompany: undefined, partyAContact: undefined, partyAAddress: undefined, partyBName: undefined, partyBCompany: undefined, partyBContact: undefined, partyBAddress: undefined, partyCName: undefined, partyCCompany: undefined, partyCContact: undefined, partyCAddress: undefined, agentCommission: undefined, agentCommissionTerms: undefined } }).select("id, agreement_number").single();
    if (error) { setSaveMessage(`Could not save draft: ${error.message}`); setSaving(false); return; }
    const audit = await supabase.from("agreement_audit_events").insert({ agreement_id: data.id, action: "created", details: { source: "MEA BOKO Digital Agreement form", recordType: "draft" } });
    setSaveMessage(audit.error ? `Draft ${data.agreement_number} saved; audit entry could not be recorded.` : `Private draft saved: ${data.agreement_number}`);
    setSaving(false);
  };

  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const ready = useMemo(
    () =>
      form.partyAName.trim() &&
      form.partyBName.trim() &&
      form.partyCName.trim() &&
      form.item.trim() &&
      form.amount.trim() &&
      form.paymentTerms.trim() &&
      acceptedA &&
      acceptedB &&
      acceptedC &&
      (signatureA.trim() || drawnA) &&
      (signatureB.trim() || drawnB) &&
      (signatureC.trim() || drawnC),
    [form, acceptedA, acceptedB, acceptedC, signatureA, signatureB, signatureC, drawnA, drawnB, drawnC]
  );

  const field = (label, key, placeholder = "", type = "text") => (
    <label className="mb-field">
      <span>{label}</span>
      <input
        type={type}
        value={form[key]}
        onChange={update(key)}
        placeholder={placeholder}
      />
    </label>
  );

  const area = (label, key, placeholder) => (
    <label className="mb-field">
      <span>{label}</span>
      <textarea
        rows={3}
        value={form[key]}
        onChange={update(key)}
        placeholder={placeholder}
      />
    </label>
  );

  const preview = () => {
    const lines = [
      "MEA BOKO — DIGITAL BUSINESS AGREEMENT",
      `Agreement type: ${form.type}`,
      `Reference: ${form.reference || "To be assigned"}`,
      "",
      `FIRST PARTY: ${form.partyAName} — ${form.partyACompany}`,
      `Contact/address: ${form.partyAContact} / ${form.partyAAddress}`,
      `SECOND PARTY (BUYER / RENTER): ${form.partyBName} — ${form.partyBCompany}`,
      `Contact/address: ${form.partyBContact} / ${form.partyBAddress}`,
      `THIRD PARTY (AGENT / BROKER): ${form.partyCName} — ${form.partyCCompany}`,
      `Contact/address: ${form.partyCContact} / ${form.partyCAddress}`,
      `Agent commission: ${form.agentCommission || "Not specified"}`,
      `Commission terms: ${form.agentCommissionTerms || "Not specified"}`,
      "",
      `Goods/equipment/service: ${form.item}`,
      `Quantity: ${form.quantity} ${form.unit}`,
      `Agreed amount: ${form.currency} ${form.amount}`,
      `Payment terms: ${form.paymentTerms}`,
      `Start date: ${form.startDate}; End date: ${form.endDate}`,
      `Delivery/location: ${form.deliveryLocation}`,
      `Quality/condition: ${form.qualityOrCondition}`,
      `Responsibilities: ${form.responsibilities}`,
      `Cancellation/dispute terms: ${form.cancellation}`,
      `Additional terms: ${form.additionalTerms}`,
      "",
      `First party signature: ${signatureA.trim() ? signatureA : drawnA ? "Handwritten signature captured (image not embedded in this text draft)" : "Not supplied"}`,
      `Second party signature: ${signatureB.trim() ? signatureB : drawnB ? "Handwritten signature captured (image not embedded in this text draft)" : "Not supplied"}`,
      `Third party (agent) signature: ${signatureC.trim() ? signatureC : drawnC ? "Handwritten signature captured (image not embedded in this text draft)" : "Not supplied"}`,
      `Witness: ${witness || "Not supplied"}`,
      "",
      "All three parties confirm they have reviewed the terms and intend to sign this agreement.",
      "Signing and enforceability are subject to applicable law and identity/authority verification.",
    ];
    return lines.join("\n");
  };

  const downloadDraft = () => {
    const blob = new Blob([preview()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mea-boko-agreement-draft.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mb-agreement">
      <style>{`
        .mb-agreement{max-width:920px;margin:24px auto;padding:24px;color:#14233b;font-family:Arial,sans-serif}
        .mb-head{background:linear-gradient(120deg,#092d55,#087b61);color:white;padding:26px;border-radius:18px}
        .mb-head h1{margin:0 0 8px;font-size:26px}.mb-head p{margin:0;opacity:.9}
        .mb-note{background:#fff8e8;border:1px solid #f0d69b;padding:12px 14px;border-radius:10px;margin:16px 0;font-size:13px}
        .mb-card{border:1px solid #dce4ed;border-radius:14px;padding:18px;margin:16px 0;background:white}
        .mb-card h2{font-size:17px;margin:0 0 14px}.mb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .mb-field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
        .mb-field input,.mb-field textarea,.mb-field select{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:11px;font:inherit;font-weight:400;background:#fff;color:#14233b}
        .mb-field textarea{resize:vertical}.mb-check{display:flex;gap:9px;align-items:flex-start;margin:12px 0;font-size:13px}
        .mb-actions{display:flex;gap:10px;flex-wrap:wrap}.mb-btn{border:0;border-radius:9px;padding:12px 18px;font-weight:700;cursor:pointer;background:#087b61;color:white}
        .mb-btn.secondary{background:#e8eef5;color:#14233b}.mb-btn:disabled{opacity:.45;cursor:not-allowed}
        .mb-preview{white-space:pre-wrap;background:#f7f9fc;border:1px solid #dce4ed;border-radius:10px;padding:16px;font:13px/1.6 monospace;overflow-wrap:anywhere}
        @media(max-width:640px){.mb-agreement{padding:12px}.mb-grid{grid-template-columns:1fr}.mb-head h1{font-size:22px}}
      `}</style>
      <header className="mb-head">
        <h1>MEA BOKO DIGITAL AGREEMENT</h1>
        <p>Prepare, review and sign business agreements in one place.</p>
      </header>
      <div className="mb-note">
        Draft tool only: electronic signatures may be typed or drawn on this device. This version does not verify identity, securely store signatures,
        or certify legal enforceability. Have the agreement reviewed under applicable
        Ethiopian law and connect a secure signing/audit service before production use.
      </div>

      <section className="mb-card">
        <h2>Private draft account</h2>
        {supabase ? (user ? <div className="mb-actions"><span>Signed in: {user.email}</span><button className="mb-btn secondary" type="button" onClick={async () => { await supabase.auth.signOut(); setAuthMessage("Signed out."); }}>Sign out</button></div> : <div className="mb-grid">
          <label className="mb-field"><span>Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
          <label className="mb-field"><span>Password</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
          <div className="mb-actions"><button className="mb-btn" type="button" onClick={() => authenticate("signin")}>Sign in</button><button className="mb-btn secondary" type="button" onClick={() => authenticate("signup")}>Create account</button></div>
        </div>) : <p>Cloud saving is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the deployment environment.</p>}
        {authMessage && <p role="status">{authMessage}</p>}
      </section>

      <section className="mb-card">
        <h2>1. Agreement details</h2>
        <div className="mb-grid">
          <label className="mb-field"><span>Agreement category</span>
            <select value={form.type} onChange={update("type")}>
              {AGREEMENT_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          {field("Reference number (optional)", "reference", "Assigned by MEA BOKO")}
          {field("Goods, equipment or service", "item", "e.g. 30-ton excavator / Guji washed coffee")}
          {field("Quantity", "quantity", "e.g. 20")}
          {field("Unit", "unit", "e.g. days, hours, quintals, tonnes")}
          <label className="mb-field"><span>Currency</span>
            <select value={form.currency} onChange={update("currency")}>
              <option>ETB</option><option>USD</option><option>EUR</option><option>Other</option>
            </select>
          </label>
          {field("Total agreed amount", "amount", "Enter amount")}
          {field("Start / delivery date", "startDate", "", "date")}
          {field("End / completion date", "endDate", "", "date")}
          {field("Delivery or work location", "deliveryLocation", "Town, site, warehouse or destination")}
        </div>
      </section>

      <section className="mb-card">
        <h2>2. First party — owner / seller / supplier</h2>
        <div className="mb-grid">
          {field("Full legal name", "partyAName")}
          {field("Company / business name", "partyACompany")}
          {field("Phone or email", "partyAContact")}
          {field("Address", "partyAAddress")}
        </div>
      </section>

      <section className="mb-card">
        <h2>3. Second party — buyer / renter</h2>
        <div className="mb-grid">
          {field("Full legal name", "partyBName")}
          {field("Company / business name", "partyBCompany")}
          {field("Phone or email", "partyBContact")}
          {field("Address", "partyBAddress")}
        </div>
      </section>

      <section className="mb-card">
        <h2>4. Third party — MEA BOKO agent / broker</h2>
        <div className="mb-grid">
          {field("Agent full legal name", "partyCName")}
          {field("Agency / company name", "partyCCompany")}
          {field("Phone or email", "partyCContact")}
          {field("Address", "partyCAddress")}
          {field("Agreed commission", "agentCommission", "e.g. 2% or ETB amount")}
          {field("Commission payment terms", "agentCommissionTerms", "Who pays, when due, and payment method")}
        </div>
      </section>

      <section className="mb-card">
        <h2>5. Commercial terms</h2>
        <div className="mb-grid">
          {area("Payment schedule and method", "paymentTerms", "Deposit, balance, due dates, bank/payment reference")}
          {area("Product quality / equipment condition", "qualityOrCondition", "Coffee grade, moisture, defect limits / machinery condition and inspection")}
          {area("Responsibilities of each party", "responsibilities", "Fuel, operator, maintenance, transport, loading, insurance, permits")}
          {area("Cancellation, delay and dispute process", "cancellation", "Notice period, refund, late delivery, dispute resolution")}
        </div>
        {area("Additional agreed conditions", "additionalTerms", "Any other terms both parties accept")}
      </section>

      <section className="mb-card">
        <h2>6. Review and signatures — all three parties</h2>
        <p>Each party should read the complete agreement before entering their name as a signature.</p>
        <label className="mb-check"><input type="checkbox" checked={acceptedA} onChange={(e) => setAcceptedA(e.target.checked)} />
          First party confirms they reviewed and agree to the terms shown in this draft.</label>
        <input aria-label="First party typed signature" value={signatureA} onChange={(e) => setSignatureA(e.target.value)} placeholder="Type full legal name (or draw below)" />\n        <SignaturePad label="Seller electronic signature" value={drawnA} onChange={setDrawnA} />
        <label className="mb-check"><input type="checkbox" checked={acceptedB} onChange={(e) => setAcceptedB(e.target.checked)} />
          Second party confirms they reviewed and agree to the terms shown in this draft.</label>
        <input aria-label="Second party typed signature" value={signatureB} onChange={(e) => setSignatureB(e.target.value)} placeholder="Buyer / renter: type full legal name (or draw below)" />\n        <SignaturePad label="Buyer electronic signature" value={drawnB} onChange={setDrawnB} />
        <label className="mb-check"><input type="checkbox" checked={acceptedC} onChange={(e) => setAcceptedC(e.target.checked)} />
          Third party agent / broker confirms they reviewed and agree to the terms, including the commission terms.</label>
        <input aria-label="Third party agent typed signature" value={signatureC} onChange={(e) => setSignatureC(e.target.value)} placeholder="Agent / broker: type full legal name (or draw below)" />\n        <SignaturePad label="Agent / broker electronic signature" value={drawnC} onChange={setDrawnC} />
        <input aria-label="Witness name" value={witness} onChange={(e) => setWitness(e.target.value)} placeholder="Witness full name" />
        <div className="mb-actions" style={{marginTop:16}}>
          <button className="mb-btn" type="button" disabled={!user || saving} onClick={saveDraft}>{saving ? "Saving..." : "Save private draft"}</button>
          <button className="mb-btn secondary" type="button" onClick={() => setStage("preview")}>Review agreement</button>
          <button className="mb-btn" type="button" disabled={!ready} onClick={downloadDraft}>Download draft record</button>
        </div>
        {saveMessage && <p role="status">{saveMessage}</p>}
        {stage === "preview" && <div style={{marginTop:16}}>
          <h2>Agreement preview</h2>
          <pre className="mb-preview">{preview()}</pre>
        </div>}
      </section>
    </main>
  );
}
