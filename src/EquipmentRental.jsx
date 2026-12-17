import React, { useEffect, useMemo, useState } from "react";
import { hasSupabaseConfig, supabase } from "./lib/supabase";

const today = () => new Date().toISOString().slice(0, 10);
const daysBetween = (start, end) => {
  if (!start || !end) return 0;
  const a = new Date(start + "T00:00:00Z");
  const b = new Date(end + "T00:00:00Z");
  return Math.max(0, Math.ceil((b - a) / 86400000) + 1);
};

export default function EquipmentRental({ onBack }) {
  const [session, setSession] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState("signin");
  const [listings, setListings] = useState([]);
  const [listingId, setListingId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [requirements, setRequirements] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(hasSupabaseConfig ? "Loading published equipment rental offers…" : "Connect the MEA BOKO Supabase project to submit live rental requests.");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) return;
      const { data, error } = await supabase.from("sell_rent_listings")
        .select("id,title,category,offer_type,price_etb,price_period,city,region,description")
        .eq("category", "Heavy machinery")
        .in("offer_type", ["Rent", "Lease"])
        .eq("status", "published")
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) setNotice("Equipment offers could not be loaded. Please try again later.");
      else {
        setListings(data || []);
        setListingId(data?.[0]?.id || "");
        setNotice(data?.length ? "" : "No published rental or lease offers are available yet. Open the equipment marketplace to view all equipment or post an offer.");
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const selected = useMemo(() => listings.find(item => item.id === listingId), [listings, listingId]);
  const rentalDays = daysBetween(startDate, endDate);
  const estimate = selected && selected.price_period === "day" ? Number(selected.price_etb) * rentalDays : null;

  async function signIn(event) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: authEmail, password: authPassword })
      : await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else setNotice(authMode === "signup" ? "Account created. Check your email if confirmation is required, then sign in." : "Signed in. You can now submit your rental request.");
  }

  async function submitRequest(event) {
    event.preventDefault();
    if (!supabase || !hasSupabaseConfig) {
      setNotice("Live requests are unavailable until the MEA BOKO Supabase connection is configured.");
      return;
    }
    if (!session) {
      setNotice("Please sign in to send a private request to the equipment provider.");
      return;
    }
    if (!selected || !startDate || !endDate || endDate < startDate || !projectLocation.trim()) {
      setNotice("Select equipment, valid dates, and a project location.");
      return;
    }
    const message = [
      "MANAGED EQUIPMENT RENTAL REQUEST",
      "Equipment: " + selected.title,
      "Requested service dates: " + startDate + " to " + endDate + " (" + rentalDays + " calendar day(s))",
      "Project location: " + projectLocation.trim(),
      "Operator and qualified service supervision: REQUIRED",
      "Additional requirements: " + (requirements.trim() || "Not specified"),
      "Price shown on listing: ETB " + Number(selected.price_etb || 0) + " / " + (selected.price_period || "quote"),
      "Please confirm availability, total quotation, transport, operator and service terms before any agreement."
    ].join("\n");
    setBusy(true);
    const { error } = await supabase.from("sell_rent_inquiries").insert({
      listing_id: selected.id,
      buyer_id: session.user.id,
      message
    });
    setBusy(false);
    if (error) setNotice("Request could not be submitted: " + error.message);
    else {
      setSubmitted(true);
      setNotice("Your private request has been sent to the listing owner. Wait for the provider to confirm availability and terms.");
    }
  }

  const panel = { background: "#fff", border: "1px solid #e3e8ef", borderRadius: 16, padding: 20, boxShadow: "0 8px 28px rgba(8,25,45,.06)" };
  const field = { display: "grid", gap: 7, color: "#344256", fontSize: 13, fontWeight: 650 };
  const control = { width: "100%", minHeight: 44, padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 9, background: "#fff", color: "#13243a", font: "inherit", boxSizing: "border-box" };

  return <main style={{ minHeight: "100vh", background: "#f4f6fa", color: "#10243c", fontFamily: "Inter, system-ui, sans-serif" }}>
    <header style={{ background: "#071d36", color: "#fff", padding: "16px clamp(16px,4vw,48px)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <button onClick={onBack} style={{ border: "1px solid #64748b", color: "#fff", background: "transparent", borderRadius: 8, padding: "9px 12px", cursor: "pointer" }}>← Equipment marketplace</button>
      <strong style={{ letterSpacing: 1 }}>MEA BOKO <span style={{ color: "#e3bd63" }}>MANAGED RENTALS</span></strong>
      <span style={{ color: "#d9e3ef", fontSize: 12 }}>{session ? session.user.email : "Sign-in required to request"}</span>
    </header>
    <section style={{ padding: "clamp(28px,6vw,64px) clamp(16px,5vw,64px)", background: "linear-gradient(120deg,#08233f,#123b5d)", color: "#fff" }}>
      <p style={{ color: "#e3bd63", fontSize: 11, fontWeight: 800, letterSpacing: 2 }}>ETHIOPIA · CONSTRUCTION EQUIPMENT SERVICES</p>
      <h1 style={{ maxWidth: 760, fontSize: "clamp(32px,5vw,54px)", lineHeight: 1.05, margin: "12px 0" }}>Request equipment rental with a qualified service team.</h1>
      <p style={{ maxWidth: 700, color: "#d9e3ef", lineHeight: 1.7 }}>Send a managed-service request to an equipment provider. Availability, transport, operator, supervision and final pricing must be confirmed directly with the provider.</p>
    </section>
    <section style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 16px 56px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 20 }}>
      <div style={panel}>
        <p style={{ color: "#a67d27", fontSize: 11, fontWeight: 800, letterSpacing: 1.5 }}>HOW IT WORKS</p>
        <h2 style={{ marginTop: 0 }}>A managed rental request</h2>
        <ol style={{ paddingLeft: 20, color: "#46566b", lineHeight: 1.9 }}>
          <li>Choose a published equipment rental or lease offer.</li>
          <li>Provide your project location and requested dates.</li>
          <li>The provider reviews your request and confirms availability.</li>
          <li>Agree on the written quotation, transport and service terms directly with the provider.</li>
        </ol>
        <div style={{ background: "#fff8e8", border: "1px solid #f0dfb4", borderRadius: 10, padding: 13, color: "#654b19", fontSize: 13, lineHeight: 1.6 }}>
          <strong>Service safeguard</strong><br/>This module is for managed equipment services with a qualified operator and appropriate supervision. It is not a booking for unsupervised equipment operation.
        </div>
        <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.6, marginBottom: 0 }}>No payment is collected here. Confirm supplier identity, equipment condition, insurance, operator qualifications and the written agreement before proceeding.</p>
      </div>
      <form onSubmit={submitRequest} style={{ ...panel, display: "grid", gap: 15 }}>
        <div><p style={{ color: "#a67d27", fontSize: 11, fontWeight: 800, letterSpacing: 1.5, margin: "0 0 6px" }}>REQUEST A QUOTATION</p><h2 style={{ margin: 0 }}>Rental details</h2></div>
        <label style={field}>Equipment offer
          <select required value={listingId} onChange={e => setListingId(e.target.value)} style={control}>
            <option value="">Select a published offer</option>
            {listings.map(item => <option key={item.id} value={item.id}>{item.title} — {item.city} · ETB {Number(item.price_etb || 0).toLocaleString("en-ET")}/{item.price_period}</option>)}
          </select>
        </label>
        {selected && <div style={{ background: "#f4f7fb", padding: 12, borderRadius: 9, fontSize: 13, color: "#46566b" }}><strong style={{ color: "#10243c" }}>{selected.title}</strong><br/>{[selected.city, selected.region].filter(Boolean).join(", ")} · ETB {Number(selected.price_etb || 0).toLocaleString("en-ET")} / {selected.price_period}<p style={{ marginBottom: 0 }}>{selected.description}</p></div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
          <label style={field}>Start date<input type="date" required min={today()} value={startDate} onChange={e => setStartDate(e.target.value)} style={control}/></label>
          <label style={field}>End date<input type="date" required min={startDate || today()} value={endDate} onChange={e => setEndDate(e.target.value)} style={control}/></label>
        </div>
        <label style={field}>Project location<input required maxLength={180} value={projectLocation} onChange={e => setProjectLocation(e.target.value)} placeholder="City, area or project site" style={control}/></label>
        <label style={field}>Project and service requirements<textarea rows={4} maxLength={1000} value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="Describe the project, expected work and transport needs." style={{ ...control, resize: "vertical" }}/></label>
        <div style={{ background: "#edf5f1", color: "#24513c", padding: 12, borderRadius: 9, fontSize: 13 }}>
          <strong>Operator and qualified service supervision: required</strong>
          <div style={{ marginTop: 4 }}>Requested duration: {rentalDays || "—"} day(s)</div>
          {estimate !== null && rentalDays > 0 && <div>Indicative equipment rate × days: ETB {estimate.toLocaleString("en-ET")}. Provider confirmation required; this is not a final quote.</div>}
        </div>
        {!session && <div style={{ display: "grid", gap: 10, padding: 12, border: "1px solid #dbe3ed", borderRadius: 10 }}><strong style={{ fontSize: 14 }}>Sign in to submit your request</strong><label style={field}>Email<input type="email" required value={authEmail} onChange={e => setAuthEmail(e.target.value)} style={control} placeholder="you@example.com"/></label><label style={field}>Password<input type="password" required minLength={6} value={authPassword} onChange={e => setAuthPassword(e.target.value)} style={control} placeholder="At least 6 characters"/></label><button type="button" onClick={signIn} disabled={busy} style={{ background: "#123b5d", color: "#fff", border: 0, borderRadius: 8, padding: 11, fontWeight: 700 }}>{busy ? "Please wait…" : authMode === "signup" ? "Create account" : "Sign in"}</button><button type="button" onClick={() => setAuthMode(authMode === "signin" ? "signup" : "signin")} style={{ background: "transparent", border: 0, color: "#17456a", cursor: "pointer" }}>{authMode === "signin" ? "New user? Create an account" : "Already registered? Sign in"}</button><p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>Your inquiry is private under the existing database access rules.</p></div>}
        {notice && <div role="status" style={{ background: "#f1f5f9", padding: 11, borderRadius: 8, color: "#334155", fontSize: 13 }}>{notice}</div>}
        <button type="submit" disabled={busy || submitted || !listings.length} style={{ background: busy || submitted || !listings.length ? "#94a3b8" : "#b58a36", color: "#071d36", border: 0, borderRadius: 9, padding: 14, fontWeight: 800, cursor: busy || submitted || !listings.length ? "not-allowed" : "pointer" }}>{busy ? "Sending request…" : submitted ? "Request submitted" : session ? "Send private rental request" : "Sign in to request"}</button>
        <a href="#construction-equipment" style={{ textAlign: "center", color: "#17456a", fontSize: 13 }}>Browse or post equipment offers</a>
      </form>
    </section>
  </main>;
}
