import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./mea-ride.css";

const services = [
  ["car", "MEA TAXI", "Passenger rides", "🚗"],
  ["bajaj", "MEA BAJAJ", "Three-wheel transport", "🛺"],
  ["motorcycle", "MEA MOTO", "Motorcycle trips", "🏍️"],
  ["bicycle", "MEA BICYCLE", "Short local trips", "🚲"],
  ["delivery", "MEA DELIVERY", "Parcel and goods delivery", "📦"],
  ["business", "MEA BUSINESS", "Business and fleet transport", "🏢"]
];

export default function MEARide({ onBack = () => { window.location.hash = "modules"; } }) {
  const [service, setService] = useState("car");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [driverCity, setDriverCity] = useState("Addis Ababa");
  const [driverVehicle, setDriverVehicle] = useState("car");
  const [driverConsent, setDriverConsent] = useState(false);
  const [driverBusy, setDriverBusy] = useState(false);
  const [driverMessage, setDriverMessage] = useState("");

  async function submitRequest(event) {
    event.preventDefault();
    setMessage("");
    if (!pickup.trim() || !destination.trim()) {
      setMessage("Enter both pickup and destination areas.");
      return;
    }
    setBusy(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setMessage("Please sign in to submit a ride request. No request has been saved.");
        return;
      }
      const { error } = await supabase.from("ride_requests").insert({
        rider_id: user.id,
        service_type: service,
        pickup_area: pickup.trim(),
        destination_area: destination.trim(),
        rider_notes: notes.trim() || null
      });
      if (error) throw error;
      setMessage("Request received. Driver matching and live dispatch are not enabled yet; this is a pilot request record only.");
      setPickup(""); setDestination(""); setNotes("");
    } catch (error) {
      setMessage(error?.message || "Could not submit the request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitDriverInterest(event) {
    event.preventDefault();
    setDriverMessage("");
    if (!driverConsent) {
      setDriverMessage("Please confirm consent to be contacted.");
      return;
    }
    setDriverBusy(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setDriverMessage("Please sign in before submitting driver interest.");
        return;
      }
      const { error } = await supabase.from("ride_driver_interest").insert({
        applicant_id: user.id,
        display_name: driverName.trim(),
        contact_phone: driverPhone.trim(),
        operating_city: driverCity.trim(),
        vehicle_type: driverVehicle,
        consent_to_contact: driverConsent
      });
      if (error) throw error;
      setDriverMessage("Interest submitted. This is not driver approval or permission to provide rides. The team must complete verification and local compliance checks.");
      setDriverName(""); setDriverPhone(""); setDriverConsent(false);
    } catch (error) {
      setDriverMessage(error?.message || "Could not submit driver interest. Please try again.");
    } finally {
      setDriverBusy(false);
    }
  }

  return <div className="ride-page">
    <header className="ride-header"><button onClick={onBack} className="ride-back">← Back to MEA BOKO</button><span className="ride-brand"><b>MEA</b> RIDE <small>BY MEA BOKO</small></span><span className="ride-phase">PILOT FOUNDATION</span></header>
    <main className="ride-main">
      <section className="ride-hero"><p className="ride-kicker">ETHIOPIA FIRST · MOBILITY & LOGISTICS</p><h1>Move people.<br/><em>Move business.</em></h1><p>One mobility department for passenger transport, local delivery and business fleets — coordinated as a module of MEA BOKO SUPER APP.</p><div className="ride-tags"><span>Addis Ababa pilot</span><span>ETB-ready design</span><span>English · Afaan Oromo · Amharic roadmap</span></div></section>
      <section className="ride-services"><div className="ride-section-title"><div><p className="ride-kicker">SERVICE DIRECTORY</p><h2>Choose a service</h2></div><span>6 service categories</span></div><div className="ride-service-grid">{services.map(([id,title,desc,icon])=><button key={id} className={service===id?"ride-service selected":"ride-service"} onClick={()=>setService(id)}><span className="ride-service-icon">{icon}</span><strong>{title}</strong><small>{desc}</small></button>)}</div></section>
      <section className="ride-booking"><div><p className="ride-kicker">PILOT REQUEST FORM</p><h2>Request a ride or delivery</h2><p className="ride-muted">This records an authenticated request. It does not yet dispatch a driver, calculate a fare or provide live GPS tracking.</p></div><form onSubmit={submitRequest} className="ride-form"><label>Pickup area<input value={pickup} onChange={e=>setPickup(e.target.value)} placeholder="e.g. Bole, Addis Ababa" required maxLength={160}/></label><label>Destination area<input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="e.g. Kazanchis, Addis Ababa" required maxLength={160}/></label><label>Additional notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Optional details" maxLength={500}/></label><button disabled={busy} type="submit">{busy?"Submitting…":"Submit pilot request"}</button>{message&&<p role="status" className="ride-message">{message}</p>}</form></section>
      <section className="ride-booking ride-driver-section"><div><p className="ride-kicker">DRIVER NETWORK</p><h2>Register your interest</h2><p className="ride-muted">Submit basic contact details for follow-up. Do not upload identity documents here. Submission does not approve a driver or authorize transport services.</p></div><form onSubmit={submitDriverInterest} className="ride-form"><label>Full name<input value={driverName} onChange={e=>setDriverName(e.target.value)} required minLength={2} maxLength={100} placeholder="Your name"/></label><label>Contact phone<input value={driverPhone} onChange={e=>setDriverPhone(e.target.value)} required minLength={7} maxLength={24} inputMode="tel" placeholder="Phone number"/></label><label>Operating city<input value={driverCity} onChange={e=>setDriverCity(e.target.value)} required maxLength={100}/></label><label>Vehicle category<select value={driverVehicle} onChange={e=>setDriverVehicle(e.target.value)}><option value="car">Passenger car</option><option value="bajaj">Bajaj</option><option value="motorcycle">Motorcycle</option><option value="bicycle">Bicycle</option><option value="delivery_vehicle">Delivery vehicle</option></select></label><label className="ride-consent"><input type="checkbox" checked={driverConsent} onChange={e=>setDriverConsent(e.target.checked)} required/> I consent to MEA RIDE contacting me about this application.</label><button disabled={driverBusy} type="submit">{driverBusy?"Submitting…":"Submit driver interest"}</button>{driverMessage&&<p role="status" className="ride-message">{driverMessage}</p>}</form></section>
      <section className="ride-roadmap"><p className="ride-kicker">PLATFORM ROADMAP</p><h2>Built in safe stages</h2><div className="ride-roadmap-grid"><article><b>01 · REQUESTS</b><h3>Authenticated requests</h3><p>Rider request records with private-by-default access.</p></article><article><b>02 · DRIVER NETWORK</b><h3>Driver onboarding</h3><p>Vehicle and driver verification with operational review.</p></article><article><b>03 · DISPATCH</b><h3>Matching and maps</h3><p>Server-authorized dispatch, routing and trip status events.</p></article><article><b>04 · PAYMENTS</b><h3>Approved checkout</h3><p>Integrate licensed payment providers after sandbox and compliance checks.</p></article></div></section>
      <aside className="ride-safety"><strong>Safety and launch boundary</strong><p>No driver has been recruited or verified, and no transport licence, insurance, payment provider or emergency-response workflow is being represented as active. These must be validated before public rides begin.</p></aside>
    </main>
    <footer className="ride-footer">© {new Date().getFullYear()} MEA BOKO · MEA RIDE AI · CENTRAL AI DEPARTMENT</footer>
  </div>;
}
