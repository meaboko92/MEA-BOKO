import React, { useCallback, useEffect, useState } from "react";
import { hasSupabaseConfig, supabase } from "./lib/supabase";

const money = value => new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function EquipmentOwnerDashboard({ onBack }) {
  const [session, setSession] = useState(null);
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(hasSupabaseConfig ? "Loading your equipment account…" : "Connect the MEA BOKO Supabase project to use the owner dashboard.");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");

  const load = useCallback(async userId => {
    if (!supabase || !userId) return;
    setBusy(true);
    const [listingResult, inquiryResult] = await Promise.all([
      supabase.from("sell_rent_listings")
        .select("id,title,category,offer_type,price_etb,price_period,city,status,created_at")
        .eq("seller_id", userId).eq("category", "Heavy machinery")
        .order("created_at", { ascending: false }),
      supabase.from("sell_rent_inquiries")
        .select("id,listing_id,buyer_id,message,status,created_at,sell_rent_listings!inner(title,seller_id,category,offer_type)")
        .eq("sell_rent_listings.seller_id", userId)
        .eq("sell_rent_listings.category", "Heavy machinery")
        .order("created_at", { ascending: false })
    ]);
    setBusy(false);
    if (listingResult.error || inquiryResult.error) {
      setNotice("Could not load all owner records. Check the Sell & Rent database migration and access policies.");
      return;
    }
    setListings(listingResult.data || []);
    setRequests(inquiryResult.data || []);
    setNotice("");
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user?.id) load(data.session.user.id);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next?.user?.id) load(next.user.id);
      else { setListings([]); setRequests([]); }
    });
    return () => listener.subscription.unsubscribe();
  }, [load]);

  async function signIn(event) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    setBusy(false);
    setNotice(error ? error.message : "Signed in. Loading your equipment records…");
  }

  async function updateRequest(id, status) {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from("sell_rent_inquiries").update({ status }).eq("id", id);
    setBusy(false);
    if (error) setNotice("Request status could not be updated: " + error.message);
    else {
      setRequests(current => current.map(item => item.id === id ? { ...item, status } : item));
      setNotice("Request status updated.");
    }
  }

  const shell = { minHeight: "100vh", background: "#f4f6fa", color: "#10243c", fontFamily: "Inter,system-ui,sans-serif" };
  const card = { background: "#fff", border: "1px solid #e1e7ef", borderRadius: 14, padding: 18 };
  const button = { border: 0, borderRadius: 8, padding: "9px 12px", background: "#123b5d", color: "#fff", fontWeight: 700, cursor: "pointer" };

  return <main style={shell}>
    <header style={{ background: "#071d36", color: "#fff", padding: "16px clamp(16px,4vw,48px)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <button onClick={onBack} style={{ ...button, background: "transparent", border: "1px solid #64748b" }}>← Equipment marketplace</button>
      <strong>MEA BOKO <span style={{ color: "#e3bd63" }}>EQUIPMENT OWNER</span></strong>
      {session && <button onClick={() => supabase.auth.signOut()} style={{ ...button, background: "#27435e" }}>Sign out</button>}
    </header>
    <section style={{ padding: "30px clamp(16px,5vw,56px)", background: "linear-gradient(120deg,#08233f,#123b5d)", color: "#fff" }}>
      <p style={{ color: "#e3bd63", fontSize: 11, fontWeight: 800, letterSpacing: 2 }}>PROVIDER WORKSPACE</p>
      <h1 style={{ fontSize: "clamp(30px,5vw,48px)", margin: "8px 0" }}>Manage equipment enquiries.</h1>
      <p style={{ maxWidth: 700, color: "#d9e3ef", lineHeight: 1.7 }}>Review requests for your heavy-equipment listings and update their enquiry status. Confirm availability, operator arrangements, pricing and contract terms directly with the customer.</p>
    </section>
    <section style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 16px 52px", display: "grid", gap: 18 }}>
      {!session ? <form onSubmit={signIn} style={{ ...card, display: "grid", gap: 12, maxWidth: 480 }}>
        <h2 style={{ margin: 0 }}>Sign in to your provider account</h2>
        <label style={{ display: "grid", gap: 6, fontSize: 13 }}>Email<input type="email" required value={authEmail} onChange={e => setAuthEmail(e.target.value)} style={{ padding: 12, border: "1px solid #cbd5e1", borderRadius: 8 }}/></label>
        <label style={{ display: "grid", gap: 6, fontSize: 13 }}>Password<input type="password" required value={authPassword} onChange={e => setAuthPassword(e.target.value)} style={{ padding: 12, border: "1px solid #cbd5e1", borderRadius: 8 }}/></label>
        <button disabled={busy} style={button}>{busy ? "Please wait…" : "Sign in"}</button>
        <p style={{ margin: 0, color: "#64748b", fontSize: 12 }}>Use the account that posted your equipment listing.</p>
      </form> : <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
          {[["Equipment listings",listings.length],["Published",listings.filter(x=>x.status==="published").length],["Pending review",listings.filter(x=>x.status==="pending").length],["Incoming enquiries",requests.length],["New enquiries",requests.filter(x=>x.status==="new").length]].map(([label,value])=><div key={label} style={card}><div style={{ color: "#64748b", fontSize: 12 }}>{label}</div><strong style={{ display: "block", fontSize: 28, marginTop: 6 }}>{value}</strong></div>)}
        </div>
        <div style={card}>
          <h2 style={{ marginTop: 0 }}>My equipment listings</h2>
          {!listings.length ? <p style={{ color: "#64748b" }}>You have not posted a heavy-equipment listing yet. Use the equipment marketplace to submit one for review.</p> : <div style={{ display: "grid", gap: 10 }}>
            {listings.map(item=><article key={item.id} style={{ padding: 12, border: "1px solid #e5eaf1", borderRadius: 10, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div><strong>{item.title}</strong><div style={{ color: "#64748b", fontSize: 12, marginTop: 4 }}>{item.city} · {item.offer_type} · ETB {money(item.price_etb)} / {item.price_period}</div></div>
              <span style={{ alignSelf: "center", borderRadius: 20, background: item.status==="published" ? "#e7f5ed" : "#fef3d7", color: item.status==="published" ? "#24613e" : "#805c13", padding: "5px 10px", fontSize: 12 }}>{item.status}</span>
            </article>)}
          </div>}
        </div>
        <div style={card}>
          <h2 style={{ marginTop: 0 }}>Incoming customer enquiries</h2>
          {!requests.length ? <p style={{ color: "#64748b" }}>No enquiries have arrived for your heavy-equipment listings yet.</p> : <div style={{ display: "grid", gap: 12 }}>
            {requests.map(item=><article key={item.id} style={{ border: "1px solid #e5eaf1", borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}><strong>{item.sell_rent_listings?.title || "Equipment enquiry"}</strong><span style={{ color: "#64748b", fontSize: 12 }}>{new Date(item.created_at).toLocaleString()}</span></div>
              <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, color: "#405168", fontSize: 13 }}>{item.message}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <label style={{ fontSize: 12, color: "#64748b" }}>Enquiry status</label>
                <select aria-label="Enquiry status" value={item.status} disabled={busy} onChange={e=>updateRequest(item.id,e.target.value)} style={{ padding: 8, border: "1px solid #cbd5e1", borderRadius: 8 }}>
                  <option value="new">New</option><option value="replied">Replied</option><option value="closed">Closed</option>
                </select>
              </div>
            </article>)}
          </div>}
        </div>
      </>}
      {notice && <div role="status" style={{ background: "#edf2f7", borderRadius: 9, padding: 12, color: "#334155", fontSize: 13 }}>{notice}</div>}
      <p style={{ margin: 0, color: "#64748b", fontSize: 12, lineHeight: 1.6 }}>This workspace manages enquiries only; it does not confirm a reservation, payment, equipment availability or contract. Final rental arrangements must be agreed with the provider, including qualified operator and supervision.</p>
    </section>
  </main>;
}
