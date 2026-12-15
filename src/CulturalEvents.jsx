import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./cultural-events.css";

const culturalHighlights = [
  { name: "Irreecha", community: "Oromo", kind: "Thanksgiving and nature", area: "Oromia", note: "Community-led celebrations; dates and local protocols are confirmed by organizers." },
  { name: "Fichee-Chambalaalla (Chambalala)", community: "Sidama", kind: "New Year celebration", area: "Sidama", note: "Sidama New Year celebration; follow announcements from Sidama cultural institutions." },
  { name: "Gifaataa", community: "Wolaita", kind: "New Year and renewal", area: "Wolaita", note: "Community-led cultural observance; local dates may vary." },
  { name: "Ashenda", community: "Tigrayan and neighboring communities", kind: "Girls' and women's cultural festival", area: "Tigray and neighboring areas", note: "Practices and timing differ between communities and localities." },
  { name: "Gadaa ceremonies", community: "Oromo", kind: "Indigenous governance and cultural ceremonies", area: "Oromia", note: "Ceremonies are organized by Gadaa institutions and communities." },
  { name: "Other community ceremonies", community: "All Ethiopian communities", kind: "Community-submitted celebration", area: "Across Ethiopia and diaspora", note: "Community organizers can submit verified local information." }
];


const travelCategories = ["All", "Hotels", "Restaurants", "Destinations", "Tour operators", "Transport", "Event venues"];
const travelDirectory = [
  { id:"place-hotel-skylight", name:"Ethiopian Skylight Hotel", type:"Hotels", area:"Airport Road, Addis Ababa", detail:"Hotel and conference facilities", url:"https://visitethiopia.et/" },
  { id:"place-hotel-sheraton", name:"Sheraton Addis", type:"Hotels", area:"Taitu Street, Addis Ababa", detail:"Hotel and event venue", url:"https://visitethiopia.et/" },
  { id:"place-hotel-hilton", name:"Hilton Addis Ababa", type:"Hotels", area:"Menelik II Avenue, Addis Ababa", detail:"Hotel, dining and event facilities", url:"https://visitethiopia.et/" },
  { id:"place-hotel-hyatt", name:"Hyatt Regency Addis Ababa", type:"Hotels", area:"Meskel Square, Addis Ababa", detail:"Hotel in central Addis Ababa", url:"https://visitethiopia.et/" },
  { id:"place-hotel-radisson", name:"Radisson Blu Hotel", type:"Hotels", area:"Kazanchis, Addis Ababa", detail:"Hotel and conference facilities", url:"https://visitethiopia.et/" },
  { id:"place-hotel-bestwestern", name:"Best Western Plus Addis Ababa", type:"Hotels", area:"Cameroon Street, Addis Ababa", detail:"Hotel in the Bole area", url:"https://visitethiopia.et/" },
  { id:"place-hotel-goldentulip", name:"Golden Tulip Addis Ababa", type:"Hotels", area:"Cameroon Street, Addis Ababa", detail:"Hotel and restaurant", url:"https://visitethiopia.et/" },
  { id:"place-hotel-ramada", name:"Ramada Addis Hotel", type:"Hotels", area:"Africa Avenue, Bole, Addis Ababa", detail:"Hotel and event facilities", url:"https://visitethiopia.et/" },
  { id:"place-restaurant-habesha", name:"2000 Habesha Cultural Restaurant", type:"Restaurants", area:"Bole, Addis Ababa", detail:"Cultural dining and performances", url:"https://visitaddisababa.et/explore" },
  { id:"place-dest-nationalmuseum", name:"National Museum of Ethiopia", type:"Destinations", area:"Addis Ababa", detail:"Museum and heritage destination", url:"https://visitaddisababa.et/explore" },
  { id:"place-dest-entoto", name:"Entoto Natural Park", type:"Destinations", area:"Addis Ababa", detail:"Nature and outdoor destination", url:"https://visitaddisababa.et/explore" },
  { id:"place-dest-unity", name:"Unity Park", type:"Destinations", area:"Addis Ababa", detail:"Heritage and visitor attraction", url:"https://visitaddisababa.et/explore" },
  { id:"place-dest-adwa", name:"Adwa Victory Memorial Museum", type:"Destinations", area:"Piassa, Addis Ababa", detail:"History and heritage destination", url:"https://visitaddisababa.et/explore" },
  { id:"place-operators", name:"Ethiopia tour operators directory", type:"Tour operators", area:"Across Ethiopia", detail:"Find local guides and tour providers", url:"https://exploreethiopia.travel/" },
  { id:"place-transport", name:"Car hire and airport transfers", type:"Transport", area:"Across Ethiopia", detail:"Explore transport options for trips", url:"https://visitethiopia.et/" },
  { id:"place-venues", name:"Cultural and conference venues", type:"Event venues", area:"Across Ethiopia", detail:"Find venues for community gatherings", url:"https://visitethiopia.et/" }
];

const categories = ["All ceremonies", "Irreecha", "New Year", "Gadaa", "Harvest and thanksgiving", "Music and dance", "Religious and community", "Other"];
const sampleEvents = culturalHighlights.map((item, index) => ({
  id: "highlight-" + index, title: item.name, community: item.community, category: item.kind,
  region: item.area, location: item.area, description: item.note, starts_at: null,
  status: "highlight", isHighlight: true
}));

export default function CulturalEvents({ onBack }) {
  const [events, setEvents] = useState(sampleEvents);
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mea-cultural-bookmarks") || "[]"); } catch { return []; }
  });
  const [filter, setFilter] = useState("All ceremonies");
  const [travelFilter, setTravelFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [travelSearch, setTravelSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [moderationQueue, setModerationQueue] = useState([]);
  const [moderationLoading, setModerationLoading] = useState(false);
  const [reviewNotes, setReviewNotes] = useState({});
  const isModerator = user?.app_metadata?.role === "admin";
  const [form, setForm] = useState({ title: "", community: "", category: "Other", region: "", location: "", starts_at: "", description: "", source_url: "" });

  useEffect(() => {
    let alive = true;
    async function load() {
      const [{ data: auth }, { data, error }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("cultural_events").select("id,title,community,category,region,location,starts_at,description,source_url,status").eq("status", "published").order("starts_at", { ascending: true, nullsFirst: false }).limit(100)
      ]);
      if (!alive) return;
      const signedInUser = auth?.user || null;
      setUser(signedInUser);
      if (!error && Array.isArray(data)) setEvents([...data, ...sampleEvents]);
      if (signedInUser?.app_metadata?.role === "admin") {
        const { data: pendingRows } = await supabase.from("cultural_events").select("id,title,community,category,region,location,starts_at,description,source_url,submitted_by,created_at").eq("status", "pending").order("created_at", { ascending: true }).limit(100);
        if (alive) setModerationQueue(Array.isArray(pendingRows) ? pendingRows : []);
      }
      if (signedInUser) {
        const { data: ownRows } = await supabase.from("cultural_events")
          .select("id,title,community,category,region,location,starts_at,description,status,created_at")
          .eq("submitted_by", signedInUser.id)
          .order("created_at", { ascending: false }).limit(50);
        if (alive && Array.isArray(ownRows)) setMySubmissions(ownRows);
      }
      setLoading(false);
    }
    load();
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const signedInUser = session?.user || null;
      setUser(signedInUser);
      if (!signedInUser) { setMySubmissions([]); setModerationQueue([]); return; }
      if (signedInUser.app_metadata?.role === "admin") {
        setModerationLoading(true);
        const { data: pendingRows } = await supabase.from("cultural_events").select("id,title,community,category,region,location,starts_at,description,source_url,submitted_by,created_at").eq("status", "pending").order("created_at", { ascending: true }).limit(100);
        setModerationQueue(Array.isArray(pendingRows) ? pendingRows : []);
        setModerationLoading(false);
      } else setModerationQueue([]);
      setSubmissionsLoading(true);
      const { data: ownRows } = await supabase.from("cultural_events")
        .select("id,title,community,category,region,location,starts_at,description,status,created_at")
        .eq("submitted_by", signedInUser.id)
        .order("created_at", { ascending: false }).limit(50);
      setMySubmissions(Array.isArray(ownRows) ? ownRows : []);
      setSubmissionsLoading(false);
    });
    return () => { alive = false; listener?.subscription?.unsubscribe(); };
  }, []);

  const savedEntries = useMemo(() => {
    const eventEntries = events.filter(item => saved.includes(item.id)).map(item => ({...item, savedType: "Ceremony / event"}));
    const placeEntries = travelDirectory.filter(item => saved.includes(item.id)).map(item => ({...item, title: item.name, location: item.area, description: item.detail, savedType: item.type}));
    return [...eventEntries, ...placeEntries];
  }, [events, saved]);

  const visibleEvents = useMemo(() => events.filter(event => {
    const text = [event.title, event.community, event.category, event.region, event.location].join(" ").toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesFilter = filter === "All ceremonies" || event.title.toLowerCase().includes(filter.toLowerCase()) || event.category.toLowerCase().includes(filter.toLowerCase());
    return matchesSearch && matchesFilter;
  }), [events, filter, search]);

  async function toggleBookmark(event) {
    const id = event.id;
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    localStorage.setItem("mea-cultural-bookmarks", JSON.stringify(next));
    if (user && !String(id).startsWith("highlight-") && !String(id).startsWith("place-")) {
      if (next.includes(id)) {
        const { error } = await supabase.from("cultural_event_bookmarks").upsert({ user_id: user.id, event_id: id }, { onConflict: "user_id,event_id" });
        if (error) setNotice("Saved on this device. Cloud bookmark sync is unavailable right now.");
      } else {
        await supabase.from("cultural_event_bookmarks").delete().eq("user_id", user.id).eq("event_id", id);
      }
    }
  }

  async function refreshModerationQueue() {
    if (!isModerator) return;
    setModerationLoading(true);
    const { data, error } = await supabase.from("cultural_events")
      .select("id,title,community,category,region,location,starts_at,description,source_url,submitted_by,created_at")
      .eq("status", "pending").order("created_at", { ascending: true }).limit(100);
    if (error) setNotice("Moderation queue could not be loaded. Confirm the latest MEA BOKO database migration is applied.");
    else setModerationQueue(Array.isArray(data) ? data : []);
    setModerationLoading(false);
  }

  async function reviewCulturalEvent(event, decision) {
    if (!isModerator) return;
    const note = (reviewNotes[event.id] || "").trim();
    if (decision === "rejected" && note.length < 5) {
      setNotice("Add a short review note before returning this submission.");
      return;
    }
    setModerationLoading(true);
    const { error } = await supabase.from("cultural_events").update({
      status: decision,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
      review_note: note || null
    }).eq("id", event.id).eq("status", "pending");
    if (error) setNotice("Review action failed. Check the admin role and cultural-events migration.");
    else {
      setNotice(decision === "published" ? "Cultural event approved and published." : "Submission returned to the organizer.");
      setReviewNotes(current => ({ ...current, [event.id]: "" }));
      await refreshModerationQueue();
      await refreshMySubmissions();
    }
    setModerationLoading(false);
  }

  async function refreshMySubmissions() {
    if (!user) return;
    setSubmissionsLoading(true);
    const { data, error } = await supabase.from("cultural_events")
      .select("id,title,community,category,region,location,starts_at,description,status,created_at")
      .eq("submitted_by", user.id)
      .order("created_at", { ascending: false }).limit(50);
    if (!error && Array.isArray(data)) setMySubmissions(data);
    else setNotice("Could not refresh your submissions. Please try again.");
    setSubmissionsLoading(false);
  }

  async function submitEvent(e) {
    e.preventDefault();
    setNotice("");
    if (!user) {
      setNotice("Please sign in to submit an event. Your draft has not been sent.");
      return;
    }
    const payload = { ...form, starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null, submitted_by: user.id, status: "pending" };
    const { error } = await supabase.from("cultural_events").insert(payload);
    if (error) {
      setNotice("Submission could not be saved. Check that the MEA cultural-events database migration has been applied.");
      return;
    }
    setShowForm(false);
    setForm({ title: "", community: "", category: "Other", region: "", location: "", starts_at: "", description: "", source_url: "" });
    await refreshMySubmissions();
    setNotice("Thank you. Your event is submitted for community and moderator review before publication.");
  }

  return <div className="culture-shell">
    <header className="culture-topbar">
      <button className="culture-back" onClick={onBack}>← MEA BOKO</button>
      <div className="culture-brand"><span className="culture-mark">✦</span><span>MEA IRREECHA<small>ETHIOPIAN CULTURAL CELEBRATIONS</small></span></div>
      <span className="culture-language">EN · አማ · Afaan Oromoo</span>
    </header>
    <main className="culture-main">
      <section className="culture-hero">
        <p className="culture-kicker">CULTURE · COMMUNITY · HERITAGE</p>
        <h1>Every community.<br/><em>Every celebration.</em></h1>
        <p>Discover, bookmark and share cultural ceremonies across Ethiopia and its global communities — led by the people who preserve them.</p>
        <div className="culture-actions">
          <button onClick={() => setShowForm(true)}>＋ Submit a ceremony or event</button>
          <a href="#culture-events">Explore celebrations ↓</a>
        </div>
      </section>
      <section className="culture-principles">
        <div><strong>Community-led</strong><span>Local cultural institutions and organizers guide event details.</span></div>
        <div><strong>Respectful records</strong><span>Traditions are described in their own community context.</span></div>
        <div><strong>Verified listings</strong><span>New public listings are reviewed before publication.</span></div>
      </section>
      <section className="culture-section" id="culture-events">
        <div className="culture-heading"><div><p className="culture-kicker">DISCOVER</p><h2>Ceremonies and events</h2><p>Browse cultural celebrations, save favourites and follow organizer announcements.</p></div><span>{visibleEvents.length} listings</span></div>
        <div className="culture-tools">
          <input aria-label="Search ceremonies" placeholder="Search by ceremony, community or region…" value={search} onChange={e => setSearch(e.target.value)}/>
          <select aria-label="Filter ceremonies" value={filter} onChange={e => setFilter(e.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select>
        </div>
        {notice && <div className="culture-notice" role="status">{notice}</div>}
        {loading && <p className="culture-loading">Loading published community events…</p>}
        <div className="culture-grid">{visibleEvents.map(event => <article className="culture-card" key={event.id}>
          <div className="culture-card-top"><span>{event.community || "Community event"}</span><button className={saved.includes(event.id) ? "saved" : ""} aria-label={saved.includes(event.id) ? "Remove bookmark" : "Bookmark event"} onClick={() => toggleBookmark(event)}>{saved.includes(event.id) ? "★ Saved" : "☆ Save"}</button></div>
          <h3>{event.title}</h3><p className="culture-kind">{event.category}</p>
          <p className="culture-description">{event.description || "Details are provided by the event organizer."}</p>
          <div className="culture-meta"><span>⌖ {event.location || event.region || "Location to be confirmed"}</span><span>{event.starts_at ? new Date(event.starts_at).toLocaleDateString() : "Date announced locally"}</span></div>
          {event.source_url && <a className="culture-source" href={event.source_url} target="_blank" rel="noreferrer">Organizer information ↗</a>}
        </article>)}</div>
        {!visibleEvents.length && <div className="culture-empty">No matching events yet. Try another search or submit a community event.</div>}
      </section>

      <section className="culture-section" id="culture-travel">
        <div className="culture-heading"><div><p className="culture-kicker">PLAN YOUR VISIT</p><h2>Hotels, places and travel services</h2><p>Save places to your bookmarks and use trusted tourism directories to check current details and booking terms.</p></div><span>{travelDirectory.length} directory entries</span></div>
        <div className="culture-tools">
          <input aria-label="Search travel directory" placeholder="Search hotels, destinations, restaurants…" value={travelSearch} onChange={e => setTravelSearch(e.target.value)}/>
          <select aria-label="Filter travel directory" value={travelFilter} onChange={e => setTravelFilter(e.target.value)}>{travelCategories.map(item => <option key={item}>{item}</option>)}</select>
        </div>
        <div className="culture-grid">{travelDirectory.filter(item => (travelFilter === "All" || item.type === travelFilter) && [item.name,item.type,item.area,item.detail].join(" ").toLowerCase().includes(travelSearch.toLowerCase())).map(item => <article className="culture-card" key={item.id}>
          <div className="culture-card-top"><span>{item.type}</span><button className={saved.includes(item.id) ? "saved" : ""} onClick={() => toggleBookmark(item)}>{saved.includes(item.id) ? "★ Saved" : "☆ Save"}</button></div>
          <h3>{item.name}</h3><p className="culture-kind">{item.area}</p><p className="culture-description">{item.detail}</p>
          <div className="culture-meta"><span>Directory listing</span><span>Confirm availability directly</span></div>
          <a className="culture-source" href={item.url} target="_blank" rel="noreferrer">Explore tourism information ↗</a>
        </article>)}</div>
        <div className="culture-directory-links"><strong>Tourism booking and visitor information</strong><p><a href="https://visitethiopia.et/" target="_blank" rel="noreferrer">Visit Ethiopia – national tourism portal</a> · <a href="https://addisbaba.com/booking" target="_blank" rel="noreferrer">AddisBaba – travel booking directory</a> · <a href="https://visitaddisababa.et/plan" target="_blank" rel="noreferrer">Visit Addis Ababa – plan your visit</a></p></div>
      </section>

      <section className="culture-section" id="culture-organizer-dashboard">
        <div className="culture-heading"><div><p className="culture-kicker">ORGANIZER WORKSPACE</p><h2>My event submissions</h2><p>Track the review status of events submitted from your signed-in account.</p></div><button className="culture-source" type="button" onClick={refreshMySubmissions} disabled={!user || submissionsLoading}>{submissionsLoading ? "Refreshing…" : "↻ Refresh"}</button></div>
        {!user ? <div className="culture-empty">Sign in to view and track your event submissions.</div> : submissionsLoading && !mySubmissions.length ? <p className="culture-loading">Loading your submissions…</p> : mySubmissions.length ? <div className="culture-grid">{mySubmissions.map(item => <article className="culture-card" key={item.id}>
          <div className="culture-card-top"><span>{item.community}</span><span className="culture-kind">{item.status === "published" ? "Published" : item.status === "rejected" ? "Needs changes / not approved" : item.status === "archived" ? "Archived" : "Pending review"}</span></div>
          <h3>{item.title}</h3><p className="culture-kind">{item.category}</p><p className="culture-description">{item.description}</p>
          <div className="culture-meta"><span>{item.location || item.region}</span><span>Submitted {new Date(item.created_at).toLocaleDateString()}</span></div>
        </article>)}</div> : <div className="culture-empty">You have not submitted an event yet. Use “Submit a ceremony or event” to get started.</div>}
        <p className="culture-form-help">Only your own submissions are shown here. Pending listings are not public; moderators control publication.</p>
      </section>

      {isModerator && <section className="culture-section" id="culture-moderation">
        <div className="culture-heading"><div><p className="culture-kicker">TRUSTED ADMINISTRATOR</p><h2>Community moderation queue</h2><p>Only accounts with the trusted Supabase app_metadata admin role can review submissions.</p></div><button className="culture-source" type="button" onClick={refreshModerationQueue} disabled={moderationLoading}>{moderationLoading ? "Refreshing…" : "↻ Refresh queue"}</button></div>
        {moderationQueue.length ? <div className="culture-grid">{moderationQueue.map(item => <article className="culture-card" key={item.id}>
          <div className="culture-card-top"><span>{item.community}</span><span className="culture-kind">Pending review</span></div>
          <h3>{item.title}</h3><p className="culture-kind">{item.category} · {item.region}</p><p className="culture-description">{item.description}</p>
          <div className="culture-meta"><span>{item.location || "Location not supplied"}</span><span>Submitted {new Date(item.created_at).toLocaleDateString()}</span></div>
          {item.source_url && <a className="culture-source" href={item.source_url} target="_blank" rel="noreferrer">Organizer source ↗</a>}
          <label className="culture-form-help">Moderator note<textarea rows="2" maxLength="1000" value={reviewNotes[item.id] || ""} onChange={e => setReviewNotes(current => ({...current,[item.id]:e.target.value}))} placeholder="Required when returning for changes"/></label>
          <div className="culture-actions"><button type="button" disabled={moderationLoading} onClick={() => reviewCulturalEvent(item,"rejected")}>Return for changes</button><button type="button" disabled={moderationLoading} onClick={() => reviewCulturalEvent(item,"published")}>Approve & publish</button></div>
        </article>)}</div> : <div className="culture-empty">{moderationLoading ? "Loading moderation queue…" : "No community submissions are waiting for review."}</div>}
        <p className="culture-form-help">Review actions are also enforced by Supabase row-level security; hiding this panel does not grant permissions.</p>
      </section>}

      <section className="culture-section" id="culture-saved">
        <div className="culture-heading"><div><p className="culture-kicker">YOUR COLLECTION</p><h2>Saved places and celebrations</h2><p>Your bookmarked ceremonies, hotels, restaurants and destinations in one place on this device.</p></div><span>{savedEntries.length} saved</span></div>
        {savedEntries.length ? <div className="culture-grid">{savedEntries.map(item => <article className="culture-card" key={item.id}>
          <div className="culture-card-top"><span>{item.savedType}</span><button className="saved" onClick={() => toggleBookmark(item)}>★ Remove</button></div>
          <h3>{item.title}</h3><p className="culture-kind">{item.location || item.region || "Location to be confirmed"}</p>
          <p className="culture-description">{item.description || "Details to be confirmed by the organizer."}</p>
        </article>)}</div> : <div className="culture-empty">No saved items yet. Use ☆ Save on a ceremony or travel listing to build your collection.</div>}
        <p className="culture-form-help">Current version: saved items are stored on this device. Sign-in and cross-device cloud sync for saved tourism places are not enabled yet.</p>
      </section>

      <section className="culture-organizers">
        <div><p className="culture-kicker">FOR CULTURAL INSTITUTIONS</p><h2>Bring your community event to the calendar.</h2><p>Traditional leaders, cultural associations, local administrations, artists and event organizers can submit details. Listings stay pending until reviewed.</p></div>
        <button onClick={() => setShowForm(true)}>Register an event →</button>
      </section>
      <section className="culture-note"><strong>Important cultural standard</strong><p>MEA IRREECHA is a shared directory, not an authority over any tradition. Ceremony names, meanings, dates, access rules, images and protocols must be confirmed by the relevant community or recognized cultural institution. Sensitive or restricted ceremonies should not be publicly mapped or documented without permission.</p></section>
    </main>
    {showForm && <div className="culture-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
      <form className="culture-form" onSubmit={submitEvent}>
        <div className="culture-form-heading"><div><p className="culture-kicker">COMMUNITY SUBMISSION</p><h2>Submit a cultural event</h2></div><button type="button" onClick={() => setShowForm(false)} aria-label="Close">×</button></div>
        <p className="culture-form-help">Sign in is required. Submissions are private until approved by a moderator.</p>
        <label>Event or ceremony name<input required maxLength="140" value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></label>
        <div className="culture-form-row"><label>Community / nation<input required maxLength="100" value={form.community} onChange={e => setForm({...form,community:e.target.value})}/></label><label>Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.slice(1).map(item=><option key={item}>{item}</option>)}</select></label></div>
        <div className="culture-form-row"><label>Region / area<input required maxLength="120" value={form.region} onChange={e => setForm({...form,region:e.target.value})}/></label><label>Town / venue<input maxLength="160" value={form.location} onChange={e => setForm({...form,location:e.target.value})}/></label></div>
        <label>Start date and time (if confirmed)<input type="datetime-local" value={form.starts_at} onChange={e => setForm({...form,starts_at:e.target.value})}/></label>
        <label>Description and community guidance<textarea required minLength="20" maxLength="2500" value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></label>
        <label>Official source or organizer website (optional)<input type="url" placeholder="https://" value={form.source_url} onChange={e => setForm({...form,source_url:e.target.value})}/></label>
        <button className="culture-submit" type="submit">Submit for review</button>
      </form>
    </div>}
  </div>;
}
