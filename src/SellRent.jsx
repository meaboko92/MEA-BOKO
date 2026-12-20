import React, { useEffect, useMemo, useRef, useState } from "react";
import { hasSupabaseConfig, supabase } from "./lib/supabase";
import "./sell-rent.css";
import EquipmentShowcase from "./EquipmentShowcase.jsx";
import ProviderDirectory from "./ProviderDirectory.jsx";
import ProviderVerificationPanel from "./ProviderVerificationPanel.jsx";

const categories = ["All", "Property", "Vehicles", "Heavy machinery", "Transport", "Household", "Business", "Services"];
const samples = [
  { id: "demo-1", title: "Modern 3-bedroom house", category: "Property", offer_type: "Rent", price_etb: 45000, price_period: "month", city: "Addis Ababa", region: "Addis Ababa", description: "Sample preview listing. Not a live offer.", contact_phone: "" },
  { id: "demo-2", title: "Toyota pickup — 2022", category: "Vehicles", offer_type: "Sale", price_etb: 2850000, price_period: "one-time", city: "Adama", description: "Sample preview listing. Not a live offer.", contact_phone: "" },
  { id: "demo-3", title: "Wheel loader", category: "Heavy machinery", offer_type: "Lease", price_etb: 12000, price_period: "day", city: "Hawassa", description: "Sample preview listing. Not a live offer.", contact_phone: "" },
  { id: "demo-4", title: "Commercial shop space", category: "Business", offer_type: "Rent", price_etb: 32000, price_period: "month", city: "Bishoftu", description: "Sample preview listing. Not a live offer.", contact_phone: "" }
];
const money = n => new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 }).format(Number(n) || 0);
const emptyForm = { title: "", category: "Property", offer_type: "Sale", price_etb: "", price_period: "one-time", city: "Addis Ababa", region: "Addis Ababa", provider_name: "", service_type: "", brand_model: "", part_number: "", condition: "New", working_hours: "", service_area: "", description: "", contact_phone: "" };

function ListingPhoto({ item }) {
  const images = (item.imageUrls?.length ? item.imageUrls : item.imageUrl ? [item.imageUrl] : []).filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] || "";
  const photoClass = item.category === "Vehicles" ? "car" : item.category === "Heavy machinery" ? "machine" : item.category === "Business" ? "shop" : "home";

  function movePhoto(event, direction) {
    event.stopPropagation();
    setActiveIndex(current => (current + direction + images.length) % images.length);
  }

  return <div className={"sr-photo " + photoClass + (activeImage ? " has-photo" : " no-photo")}
    style={activeImage ? { backgroundImage: `linear-gradient(180deg,rgba(5,22,35,.05),rgba(5,22,35,.35)),url("${activeImage}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}}>
    <span>{item.category}</span><b>{item.offer_type}</b>
    {!activeImage && <span className="sr-photo-empty">Seller photo not uploaded</span>}
    {images.length > 1 && <div className="sr-photo-gallery" aria-label={`Photo ${activeIndex + 1} of ${images.length}`}>
      <button type="button" onClick={event => movePhoto(event, -1)} aria-label="Previous seller photo">‹</button>
      <span>{activeIndex + 1} / {images.length}</span>
      <button type="button" onClick={event => movePhoto(event, 1)} aria-label="Next seller photo">›</button>
    </div>}
  </div>;
}

export default function SellRent({ onBack, initialCategory = "All" }) {
  const [listings, setListings] = useState(hasSupabaseConfig ? [] : samples);
  const [verifiedProviderIds, setVerifiedProviderIds] = useState([]);
  const [session, setSession] = useState(null);
  const isMarketplaceAdmin = session?.user?.app_metadata?.role === "admin";
  const [showAdminStudio, setShowAdminStudio] = useState(false);
  const [pageContent, setPageContent] = useState({ kicker: "ETHIOPIA'S CONNECTED MARKETPLACE", title: "Find it. Own it.", accent: "Rent it.", description: "Discover property, vehicles, machinery and business assets across Ethiopia.", bannerImage: "" });
  const [adminSaveState, setAdminSaveState] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [mode, setMode] = useState("All");
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [showMine, setShowMine] = useState(false);
  const [showProviderDashboard, setShowProviderDashboard] = useState(false);
  const [savedIds, setSavedIds] = useState(() => { try { return JSON.parse(localStorage.getItem("mea-boko-saved-listings") || "[]"); } catch { return []; } });
  const [showForm, setShowForm] = useState(false);
  const [editingListingId, setEditingListingId] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [photos, setPhotos] = useState([]);
  const pendingPhotoUploads = useRef(new Map());
  const [photoError, setPhotoError] = useState("");
  const photoPreviews = useMemo(() => photos.map(file => ({ file, url: URL.createObjectURL(file) })), [photos]);
  useEffect(() => () => photoPreviews.forEach(photo => URL.revokeObjectURL(photo.url)), [photoPreviews]);
  function addPhotos(fileList) {
    const chosen = Array.from(fileList || []);
    const valid = chosen.filter(file => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 8 * 1024 * 1024);
    const rejected = chosen.length - valid.length;
    const room = Math.max(0, 5 - photos.length);
    const accepted = valid.slice(0, room);
    setPhotos(current => [...current, ...accepted]);
    const skipped = Math.max(0, valid.length - accepted.length);
    setPhotoError([rejected ? `${rejected} file(s) rejected. Use JPG, PNG or WebP under 8 MB.` : "", skipped ? `Only 5 photos are allowed; ${skipped} additional file(s) were skipped.` : ""].filter(Boolean).join(" "));
  }
  const [notice, setNotice] = useState(hasSupabaseConfig ? "Connecting to MEA BOKO marketplace…" : "Preview mode: connect the MEA BOKO Super App Supabase project to publish live listings.");
  const [busy, setBusy] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);

  async function loadListings() {
    if (!supabase) return;
    const { data, error } = await supabase.from("sell_rent_listings")
      .select("id,seller_id,title,category,offer_type,price_etb,price_period,city,region,description,contact_phone,status,created_at,sell_rent_listing_images(storage_path,sort_order)")
      .order("created_at", { ascending: false });
    if (error) setNotice("Marketplace database is not ready yet. Apply the Sell & Rent migration in the MEA BOKO Super App Supabase project.");
    else {
      setListings((data || []).filter(x => x.status === "published" || x.seller_id === session?.user?.id).map(x => { const images = [...(x.sell_rent_listing_images || [])].sort((a,b)=>a.sort_order-b.sort_order).map(image => supabase.storage.from("sell-rent-images").getPublicUrl(image.storage_path).data.publicUrl).filter(Boolean); return { ...x, imageUrls: images, imageUrl: images[0] || "" }; }));
      setNotice((data || []).length ? "" : "No published listings yet. Be the first to post an item.");
    }
  }

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (supabase) loadListings(); }, [session?.user?.id]);

  useEffect(() => {
    if (!supabase || !isMarketplaceAdmin) return;
    let active = true;
    supabase.from("platform_control_settings").select("setting_value").eq("setting_key", "sell_rent_page_content").maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAdminSaveState("Could not load page settings: " + error.message);
        else if (data?.setting_value) setPageContent(current => ({ ...current, ...data.setting_value }));
      });
    return () => { active = false; };
  }, [isMarketplaceAdmin]);

  async function saveMarketplaceContent(event) {
    event.preventDefault();
    if (!supabase || !isMarketplaceAdmin || !session?.user?.id) return;
    setAdminSaveState("Saving…");
    const { error } = await supabase.from("platform_control_settings").upsert({
      setting_key: "sell_rent_page_content",
      setting_label: "Sell & Rent page content",
      category: "marketplace",
      is_enabled: true,
      setting_value: pageContent,
      description: "Editable hero content for the MEA BOKO Sell & Rent marketplace.",
      updated_by: session.user.id,
      updated_at: new Date().toISOString()
    }, { onConflict: "setting_key" });
    setAdminSaveState(error ? "Save failed: " + error.message : "Saved. Your marketplace page content is now updated.");
  }

  useEffect(() => { if (!supabase) return; let active = true; supabase.from("provider_verified_accounts").select("user_id").then(({data,error}) => { if (active && !error) setVerifiedProviderIds((data || []).map(row => row.user_id)); }); return () => { active = false; }; }, []);

  const myProviderListings = useMemo(() => listings.filter(item => session?.user?.id && item.seller_id === session.user.id && ["Services", "Heavy machinery"].includes(item.category)), [listings, session?.user?.id]);
  const providerPublishedCount = myProviderListings.filter(item => item.status === "published").length;
  const providerPendingCount = myProviderListings.filter(item => item.status === "pending").length;

  const availableRegions = useMemo(() => [...new Set(listings.map(item => item.region).filter(Boolean))].sort(), [listings]);
  const categoryCounts = useMemo(() => categories.reduce((counts, name) => {
    counts[name] = name === "All" ? listings.length : listings.filter(item => item.category === name).length;
    return counts;
  }, {}), [listings]);
  const filtered = useMemo(() => {
    const terms = query.trim().toLocaleLowerCase().split(/\\s+/).filter(Boolean);
    const result = listings.filter(item => {
      const searchableText = [item.title, item.category, item.city, item.region, item.description, item.provider_name, item.brand_model, item.part_number].filter(Boolean).join(" ").toLocaleLowerCase();
      const matchesSearch = terms.every(term => searchableText.includes(term));
      return (category === "All" || item.category === category) &&
      (mode === "All" || item.offer_type === mode || (mode === "Rent & Lease" && ["Rent", "Lease"].includes(item.offer_type))) &&
      (regionFilter === "All" || item.region === regionFilter) &&
      (!showMine || item.seller_id === session?.user?.id || String(item.id).startsWith("local-")) &&
      matchesSearch;
    });
    return result.sort((a, b) => sortOrder === "price-low" ? Number(a.price_etb) - Number(b.price_etb) : sortOrder === "price-high" ? Number(b.price_etb) - Number(a.price_etb) : new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }, [listings, category, mode, regionFilter, showMine, session?.user?.id, query, sortOrder]);

  function toggleSaved(id) {
    const next = savedIds.includes(id) ? savedIds.filter(x => x !== id) : [...savedIds, id];
    setSavedIds(next);
    try { localStorage.setItem("mea-boko-saved-listings", JSON.stringify(next)); } catch {}
  }

  function editProviderListing(item) {
    const read = label => {
      const line = String(item.description || "").split("\n").find(value => value.toLowerCase().startsWith(label.toLowerCase() + ":"));
      return line ? line.slice(label.length + 1).trim() : "";
    };
    const cleanDescription = String(item.description || "").split("\n").filter(line => !/^(Provider \/ business|Service \/ part type|Brand \/ model|Part number|Condition|Working hours|Service area):/i.test(line)).join("\n").trim();
    setEditingListingId(item.id);
    setForm({ ...emptyForm, title:item.title || "", category:item.category || "Services", offer_type:item.offer_type || "Sale", price_etb:item.price_etb ?? "", price_period:item.price_period || "one-time", city:item.city || "", region:item.region || "", provider_name:read("Provider / business"), service_type:read("Service / part type"), brand_model:read("Brand / model"), part_number:read("Part number"), condition:read("Condition") || "New", working_hours:read("Working hours"), service_area:read("Service area"), description:cleanDescription, contact_phone:item.contact_phone || "" });
    setPhotos([]);
    setShowForm(true);
  }

  async function uploadListingPhotos(listingId) {
    const uploaded = [];
    const uploadedFiles = [];
    const failedFiles = [];
    const errors = [];
    const pendingUploads = pendingPhotoUploads.current;

    for (let i = 0; i < photos.length; i++) {
      const file = photos[i];
      const existingPath = pendingUploads.get(file);
      if (existingPath) {
        uploaded.push({
          listing_id: listingId,
          seller_id: session.user.id,
          storage_path: existingPath,
          sort_order: Date.now() + i
        });
        uploadedFiles.push(file);
        continue;
      }

      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-") || "listing-photo";
      const path = session.user.id + "/" + listingId + "/" + Date.now() + "-" + i + "-" + safeName;

      try {
        const { data, error } = await supabase.storage
          .from("sell-rent-images")
          .upload(path, file, { contentType: file.type, upsert: false });

        if (error) {
          failedFiles.push(file);
          errors.push(file.name + ": " + error.message);
          continue;
        }

        if (!data?.path) {
          failedFiles.push(file);
          errors.push(file.name + ": Supabase did not return an uploaded object path.");
          continue;
        }

        pendingUploads.set(file, data.path);
        uploaded.push({
          listing_id: listingId,
          seller_id: session.user.id,
          storage_path: data.path,
          sort_order: Date.now() + i
        });
        uploadedFiles.push(file);
      } catch (uploadError) {
        failedFiles.push(file);
        errors.push(file.name + ": " + (uploadError?.message || "Unexpected upload error."));
      }
    }

    if (uploaded.length) {
      try {
        const { error } = await supabase.from("sell_rent_listing_images").insert(uploaded);
        if (error) {
          return {
            failedFiles: photos,
            message: "Photo files uploaded, but gallery records were not saved: " + error.message
          };
        }
        uploadedFiles.forEach(file => pendingUploads.delete(file));
      } catch (metadataError) {
        return {
          failedFiles: photos,
          message: "Photo files uploaded, but gallery records could not be saved: " + (metadataError?.message || "Unexpected database error.")
        };
      }
    }

    return { failedFiles, message: errors.join(" ") };
  }

  async function saveListing(e) {
    e.preventDefault();
    const specialistDetails = [
      form.provider_name && "Provider / business: " + form.provider_name.trim(),
      form.service_type && "Service / part type: " + form.service_type.trim(),
      form.brand_model && "Brand / model: " + form.brand_model.trim(),
      form.part_number && "Part number: " + form.part_number.trim(),
      form.condition && ["Heavy machinery", "Services"].includes(form.category) && "Condition: " + form.condition,
      form.working_hours.trim() && "Working hours: " + form.working_hours.trim(),
      form.service_area.trim() && "Service area: " + form.service_area.trim(),
    ].filter(Boolean).join("\n");
    const listingDescription = [specialistDetails, form.description.trim()].filter(Boolean).join("\n\n");

    if (!supabase) {
      const next = [{ ...form, description: listingDescription, id: "local-" + Date.now(), price_etb: Number(form.price_etb), status: "preview" }, ...listings];
      setListings(next);
      try { localStorage.setItem("mea-sell-rent-listings", JSON.stringify(next)); } catch {}
      setShowForm(false);
      setNotice("Saved as a local preview only. Add the Super App Supabase settings to publish across devices.");
      setForm(emptyForm);
      setPhotos([]);
      return;
    }

    if (!session) {
      setNotice("Sign in to post a listing. Your listing details and selected photos are kept in this form.");
      setShowAuth(true);
      return;
    }

    setBusy(true);

    if (editingListingId) {
      const { error } = await supabase.from("sell_rent_listings").update({
        title: form.title.trim(), category: form.category, offer_type: form.offer_type,
        price_etb: Number(form.price_etb), price_period: form.price_period,
        city: form.city.trim(), region: form.region.trim() || null,
        description: listingDescription, contact_phone: form.contact_phone.trim() || null,
        status: "pending", reviewed_at: null, review_note: null
      }).eq("id", editingListingId).eq("seller_id", session.user.id);

      if (error) {
        setBusy(false);
        setNotice("Could not update listing: " + error.message);
        return;
      }

      if (photos.length) {
        const photoResult = await uploadListingPhotos(editingListingId);
        if (photoResult.failedFiles.length) {
          setPhotos(photoResult.failedFiles);
          setBusy(false);
          setNotice("Listing details were saved, but some photos still need attention. Your unsuccessful photo selections remain in the form. " + photoResult.message);
          return;
        }
      }

      setBusy(false);
      setShowForm(false);
      setEditingListingId(null);
      setForm(emptyForm);
      setPhotos([]);
      setPhotoError("");
      setNotice("Listing updated and submitted for admin review. " + (photos.length ? "Listing photos were saved to the gallery." : ""));
      await loadListings();
      return;
    }

    const { data: listing, error } = await supabase.from("sell_rent_listings").insert({
      seller_id: session.user.id, title: form.title.trim(), category: form.category,
      offer_type: form.offer_type, price_etb: Number(form.price_etb),
      price_period: form.price_period, city: form.city.trim(), region: form.region.trim() || null,
      description: listingDescription, contact_phone: form.contact_phone.trim() || null,
      status: "pending"
    }).select("id").single();

    if (error || !listing?.id) {
      setBusy(false);
      setNotice("Could not submit listing: " + (error?.message || "The database did not return a listing ID."));
      return;
    }

    if (photos.length) {
      const photoResult = await uploadListingPhotos(listing.id);
      if (photoResult.failedFiles.length) {
        setEditingListingId(listing.id);
        setPhotos(photoResult.failedFiles);
        setBusy(false);
        setNotice("Your listing was saved as pending, but photo upload is incomplete. Keep this form open and retry the remaining photos. " + photoResult.message);
        return;
      }
    }

    setBusy(false);
    setShowForm(false);
    setEditingListingId(null);
    setForm(emptyForm);
    setPhotos([]);
    setPhotoError("");
    setNotice("Listing submitted for admin review. It will appear publicly after approval." + (photos.length ? " Listing photos were saved to the gallery." : ""));
    await loadListings();
  }

  async function signIn(e) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: authEmail, password: authPassword })
      : await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else {
      setNotice(authMode === "signup" ? "Account created. Check your email if confirmation is required, then sign in." : "Signed in successfully.");
      if (authMode === "signin") setShowAuth(false);
    }
  }

  async function googleSignIn() {
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
    if (error) setNotice(error.message);
  }

  async function askAbout(item) {
    const message = "Hello, I am interested in " + item.title + " (" + item.offer_type + ") in " + item.city + ". Please share availability and details.";
    if (item.contact_phone) {
      window.open("https://wa.me/" + item.contact_phone.replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      return;
    }
    if (!supabase || String(item.id).startsWith("demo-")) { setNotice("This preview listing has no seller contact configured."); return; }
    if (!session) { setNotice("Sign in to send a private inquiry to this seller."); setShowAuth(true); return; }
    const { error } = await supabase.from("sell_rent_inquiries").insert({ listing_id: item.id, buyer_id: session.user.id, message });
    setNotice(error ? "Inquiry could not be sent: " + error.message : "Your inquiry has been sent to the seller.");
  }

  return <div className="sr-app">
    <header className="sr-top"><button className="sr-back" onClick={onBack}>← MEA BOKO</button><div className="sr-logo">MEA BOKO <span>{initialCategory === "Heavy machinery" ? "CONSTRUCTION EQUIPMENT" : "SELL & RENT"}</span></div><div className="sr-account">{isMarketplaceAdmin && <button className="sr-tool" onClick={() => setShowAdminStudio(value => !value)}>{showAdminStudio ? "Close Admin Studio" : "Admin Studio"}</button>}{session ? <><span>{session.user.email}</span><button onClick={() => supabase.auth.signOut()}>Sign out</button></> : <button onClick={() => setShowAuth(true)}>Sign in</button>}<button className="sr-post" onClick={() => setShowForm(true)}>＋ Post listing</button>{session && <button className="sr-tool" onClick={() => { setShowProviderDashboard(v => !v); setShowMine(false); }}>{showProviderDashboard ? "Close provider dashboard" : "Provider dashboard"}</button>}</div></header>
    <section className={"sr-hero" + (pageContent.bannerImage ? " sr-hero-custom" : "")} style={pageContent.bannerImage ? { backgroundImage: `linear-gradient(120deg,rgba(9,45,70,.94),rgba(20,83,106,.86)),url("${pageContent.bannerImage}")` } : {}}><div className="sr-kicker">{initialCategory === "Heavy machinery" ? "CONSTRUCTION EQUIPMENT · ETHIOPIA" : pageContent.kicker}</div><h1>{initialCategory === "Heavy machinery" ? <>Find equipment.<br/><em>Trade with confidence.</em></> : <>{pageContent.title}<br/><em>{pageContent.accent}</em></>}</h1><p>{initialCategory === "Heavy machinery" ? "Explore construction equipment listings and request managed rental-service quotations from verified providers." : pageContent.description}</p><div className="sr-search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, property or city..." aria-label="Search listings"/></div><div className="sr-hero-actions"><button onClick={() => {setMode("Sale"); document.getElementById("sr-listings")?.scrollIntoView({behavior:"smooth"});}}>Buy & sell</button><button onClick={() => {setMode("Rent"); document.getElementById("sr-listings")?.scrollIntoView({behavior:"smooth"});}}>Find rentals</button><button onClick={() => {setMode("Lease"); document.getElementById("sr-listings")?.scrollIntoView({behavior:"smooth"});}}>Lease equipment</button></div></section>
    {showAdminStudio && isMarketplaceAdmin && <section className="sr-admin-studio" aria-label="Sell and Rent Admin Studio"><div className="sr-admin-head"><div><small>AUTHORIZED ADMINISTRATORS</small><h2>Marketplace Page Editor</h2><p>Edit the Sell & Rent landing page. Changes are saved in the existing Supabase control-settings table.</p></div><span>Admin mode</span></div><form onSubmit={saveMarketplaceContent}><label>Hero kicker<input maxLength="100" value={pageContent.kicker} onChange={e=>setPageContent({...pageContent,kicker:e.target.value})}/></label><label>Main heading<input maxLength="90" value={pageContent.title} onChange={e=>setPageContent({...pageContent,title:e.target.value})}/></label><label>Accent heading<input maxLength="90" value={pageContent.accent} onChange={e=>setPageContent({...pageContent,accent:e.target.value})}/></label><label>Page description<textarea rows="3" maxLength="400" value={pageContent.description} onChange={e=>setPageContent({...pageContent,description:e.target.value})}/></label><label>Optional banner image URL<input type="url" value={pageContent.bannerImage} onChange={e=>setPageContent({...pageContent,bannerImage:e.target.value})} placeholder="https://…"/></label><div className="sr-admin-preview"><b>Live preview</b><h3>{pageContent.title} <em>{pageContent.accent}</em></h3><p>{pageContent.description}</p></div><button className="sr-submit" type="submit">Save page changes</button>{adminSaveState && <p className="sr-form-note" role="status">{adminSaveState}</p>}</form></section>}
    {initialCategory === "Heavy machinery" && <EquipmentShowcase onBrowseMarketplace={card => { setCategory(card.category); setMode(card.mode || "All"); setQuery(card.query || ""); setRegionFilter("All"); setShowMine(false); document.getElementById("sr-listings")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />}
    {initialCategory === "Heavy machinery" && <ProviderDirectory listings={listings} verifiedProviderIds={verifiedProviderIds} onContact={askAbout} onBrowse={() => { setCategory("Services"); setMode("All"); document.getElementById("sr-listings")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} onRegister={() => { setForm({ ...emptyForm, category: "Services", offer_type: "Sale", service_type: "Workshop / maintenance" }); setShowForm(true); }} />}
    <ProviderVerificationPanel session={session} />
    {showProviderDashboard && <section className="sr-cats" aria-label="My provider dashboard"><div className="sr-section-title"><div><small>MY BUSINESS</small><h2>Provider dashboard</h2></div><button className="sr-post" onClick={() => { setForm({ ...emptyForm, category: "Services", offer_type: "Sale", service_type: "Workshop / maintenance" }); setShowForm(true); }}>＋ Add provider listing</button></div><div className="sr-trust"><div><b>{myProviderListings.length}</b><p>Total provider listings</p></div><div><b>{providerPublishedCount}</b><p>Published</p></div><div><b>{providerPendingCount}</b><p>Awaiting review</p></div></div>{myProviderListings.length ? <div className="sr-grid">{myProviderListings.map(item => <article className="sr-card" key={item.id}><div className="sr-photo machine" style={item.imageUrl ? {backgroundImage:`url("${item.imageUrl}")`,backgroundSize:"cover",backgroundPosition:"center"} : {}}><span>{item.category}</span><b>{item.status || "Status unavailable"}</b></div><div className="sr-card-body"><h3>{item.title}</h3><p>{[item.city,item.region].filter(Boolean).join(", ")}</p><div className="sr-price"><strong>ETB {money(item.price_etb)}</strong></div><div className="sr-pending">{item.status === "published" ? "Visible in the marketplace" : item.status === "pending" ? "Waiting for administrator approval" : item.status === "rejected" ? "Administrator review: changes requested" : "Check listing status"}</div>{item.review_note && <div className="sr-pending"><b>Administrator feedback:</b> {item.review_note}</div>}{item.reviewed_at && <div className="sr-pending">Reviewed: {new Date(item.reviewed_at).toLocaleString()}</div>}<button className="sr-tool" onClick={() => editProviderListing(item)}>Edit listing</button></div></article>)}</div> : <div className="sr-empty"><h3>No provider listings yet</h3><p>Register your workshop, maintenance service or spare-parts business to get started.</p><button onClick={() => { setForm({ ...emptyForm, category: "Services", offer_type: "Sale", service_type: "Workshop / maintenance" }); setShowForm(true); }}>Register your business</button></div>}</section>}
    <section className="sr-cats"><div className="sr-section-title"><div><small>EXPLORE</small><h2>Browse categories</h2></div><span>{listings.length} listings</span></div><div className="sr-cat-row" aria-label="Filter by category">{categories.map(c => <button key={c} type="button" className={category===c?"active":""} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}<span className="sr-cat-count">{categoryCounts[c] || 0}</span></button>)}</div></section>
    <section id="sr-listings" className="sr-listings">
      <div className="sr-section-title"><div><small>MARKETPLACE</small><h2>{showMine ? "My listings" : "Latest listings"}</h2></div><div className="sr-toolbar-actions"><button className={showMine ? "sr-tool-active" : "sr-tool"} onClick={() => { if (!session) { setShowAuth(true); return; } setShowMine(v => !v); }}>{showMine ? "All listings" : "My listings"}</button><button className="sr-tool" onClick={() => { setCategory("All"); setMode("All"); setRegionFilter("All"); setQuery(""); setShowMine(false); setSortOrder("newest"); }}>Clear filters</button></div></div>
      <div className="sr-filter-bar"><label>Transaction<select value={mode} onChange={e=>setMode(e.target.value)} aria-label="Filter by transaction"><option>All</option><option>Sale</option><option>Rent</option><option>Lease</option><option>Rent &amp; Lease</option></select></label><label>Region<select value={regionFilter} onChange={e=>setRegionFilter(e.target.value)}><option>All</option>{availableRegions.map(r=><option key={r}>{r}</option>)}</select></label><label>Sort by<select value={sortOrder} onChange={e=>setSortOrder(e.target.value)}><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label><span className="sr-result-count">{filtered.length} result(s)</span></div>
      {notice && <div className="sr-notice" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
      {filtered.length ? <div className="sr-grid">{filtered.map(item=><article className="sr-card" key={item.id}><ListingPhoto item={item} /><div className="sr-card-body"><div className="sr-card-actions"><div className="sr-location">⌖ {[item.city, item.region].filter(Boolean).join(", ")}</div><button className={savedIds.includes(item.id) ? "sr-save saved" : "sr-save"} onClick={() => toggleSaved(item.id)} aria-label={savedIds.includes(item.id) ? "Remove saved listing" : "Save listing"}>{savedIds.includes(item.id) ? "♥ Saved" : "♡ Save"}</button></div><h3>{item.title}</h3><p>{item.description}</p><div className="sr-price"><strong>ETB {money(item.price_etb)}</strong>{item.price_period && item.price_period!=="one-time" && <span> / {item.price_period}</span>}</div>{item.status==="pending" && <div className="sr-pending">Awaiting admin approval</div>}<div className="sr-card-actions"><button className="sr-tool" onClick={()=>setSelectedListing(item)}>View details</button><button className="sr-inquire" onClick={()=>askAbout(item)}>Contact / inquire ↗</button></div></div></article>)}</div> : <div className="sr-empty"><h3>No matching listings yet</h3><p>Try another category or search term, or post the first listing.</p><button onClick={()=>setShowForm(true)}>Post a listing</button></div>}
    </section>
    <section className="sr-trust"><div><b>Saved listings</b><p>{savedIds.length} item(s) saved on this device for quick reference.</p></div><div><b>Local discovery</b><p>Search by city and category throughout Ethiopia.</p></div><div><b>Clear inquiries</b><p>Contact the advertiser before making a decision.</p></div><div><b>Safer marketplace</b><p>Verify ownership, documents and terms before making payments.</p></div></section>
    <footer className="sr-footer"><b>MEA BOKO SELL & RENT</b><span>Super App mini app · Ethiopia</span></footer>
    {showForm && <div className="sr-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false);}}><form className="sr-form" onSubmit={saveListing}><div className="sr-form-head"><div><small>ADVERTISE AN ITEM</small><h2>{editingListingId ? "Edit provider listing" : "Post a listing"}</h2></div><button type="button" onClick={()=>{setShowForm(false);setEditingListingId(null);}}>×</button></div><label>Listing title<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. 2-bedroom apartment"/></label><div className="sr-form-grid"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Offer type<select value={form.offer_type} onChange={e=>setForm({...form,offer_type:e.target.value})}><option>Sale</option><option>Rent</option><option>Lease</option></select></label></div><div className="sr-form-grid"><label>Price (ETB)<input required type="number" min="1" value={form.price_etb} onChange={e=>setForm({...form,price_etb:e.target.value})} placeholder="Price"/></label><label>Price period<select value={form.price_period} onChange={e=>setForm({...form,price_period:e.target.value})}><option value="one-time">One-time</option><option value="day">Per day</option><option value="week">Per week</option><option value="month">Per month</option><option value="year">Per year</option></select></label></div><div className="sr-form-grid"><label>City / town<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="e.g. Addis Ababa"/></label><label>Region / state<input value={form.region} onChange={e=>setForm({...form,region:e.target.value})} placeholder="e.g. Oromia"/></label></div>{["Services","Heavy machinery"].includes(form.category) && <fieldset className="sr-specialist-fields"><legend>{form.category === "Services" ? "Workshop / service provider details" : "Equipment / spare-parts details"}</legend><label>Provider or business name<input maxLength="120" value={form.provider_name} onChange={e=>setForm({...form,provider_name:e.target.value})} placeholder="Business or workshop name"/></label><label>Service or part type<input maxLength="120" value={form.service_type} onChange={e=>setForm({...form,service_type:e.target.value})} placeholder={form.category === "Services" ? "e.g. hydraulic repair, inspection" : "e.g. filters, bucket, hydraulic pump"}/></label><div className="sr-form-grid"><label>Brand / model<input maxLength="120" value={form.brand_model} onChange={e=>setForm({...form,brand_model:e.target.value})} placeholder="e.g. CAT 320"/></label><label>Part number (if applicable)<input maxLength="80" value={form.part_number} onChange={e=>setForm({...form,part_number:e.target.value})} placeholder="Manufacturer part number"/></label></div><label>Condition<select value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}><option>New</option><option>Used - good</option><option>Refurbished</option><option>Service provider</option></select></label><div className="sr-form-grid"><label>Working hours<input maxLength="100" value={form.working_hours} onChange={e=>setForm({...form,working_hours:e.target.value})} placeholder="e.g. Mon–Sat, 8:30–17:30"/></label><label>Service area<input maxLength="160" value={form.service_area} onChange={e=>setForm({...form,service_area:e.target.value})} placeholder="e.g. Addis Ababa and Oromia"/></label></div><small className="sr-form-note">These details are saved in the listing description, so no database schema change is required.</small></fieldset>}
      <label>Listing photos (up to 5, JPG/PNG/WebP, 8 MB each)<div className="sr-upload-zone" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();addPhotos(e.dataTransfer.files);}}><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>{addPhotos(e.target.files);e.target.value="";}}/><small>Choose photos or drag them here. Add clear views from different angles.</small></div><small className="sr-form-note">{photos.length} of 5 photos selected. Photos are uploaded to the MEA BOKO listing gallery when you submit.</small>{photoError && <small className="sr-photo-error" role="alert">{photoError}</small>}{photoPreviews.length > 0 && <div className="sr-photo-preview" aria-label="Selected photo previews">{photoPreviews.map(({file,url},index)=><figure key={file.name + file.lastModified + index}><img src={url} alt={`Selected listing photo ${index+1}`} /><figcaption>Photo {index+1} <button type="button" onClick={()=>setPhotos(current=>current.filter((_,i)=>i!==index))}>Remove</button></figcaption></figure>)}</div>}</label><label>Seller WhatsApp / phone<input value={form.contact_phone} onChange={e=>setForm({...form,contact_phone:e.target.value})} placeholder="+251..."/></label><label>Description<textarea rows="3" maxLength="3000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Condition, availability and important details"/></label><p className="sr-form-note">{hasSupabaseConfig ? "New listings are submitted as pending and require admin approval before public display." : "Preview mode: listing saves on this device only until Supabase settings are added."}</p><button className="sr-submit" type="submit" disabled={busy}>{busy?"Please wait…":editingListingId ? "Save changes" : "Submit listing"}</button></form></div>}
    {selectedListing && <div className="sr-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedListing(null);}}><section className="sr-form" role="dialog" aria-modal="true" aria-label="Listing details"><div className="sr-form-head"><div><small>{selectedListing.category} · {selectedListing.offer_type}</small><h2>{selectedListing.title}</h2></div><button type="button" onClick={()=>setSelectedListing(null)}>×</button></div>{(selectedListing.imageUrls?.length ? selectedListing.imageUrls : selectedListing.imageUrl ? [selectedListing.imageUrl] : []).length > 0 && <div className="sr-detail-gallery">{(selectedListing.imageUrls?.length ? selectedListing.imageUrls : [selectedListing.imageUrl]).map((url,index)=><img key={url} src={url} alt={`${selectedListing.title} photo ${index+1}`} loading="lazy" />)}</div>}<p>{selectedListing.description || "Contact the advertiser for further information."}</p><p><b>Location:</b> {[selectedListing.city,selectedListing.region].filter(Boolean).join(", ")}</p><p><b>Price:</b> ETB {money(selectedListing.price_etb)}{selectedListing.price_period && selectedListing.price_period!=="one-time" ? " / "+selectedListing.price_period : ""}</p><div className="sr-form-grid"><button type="button" className="sr-submit" onClick={()=>askAbout(selectedListing)}>Contact / inquire ↗</button><button type="button" className="sr-google" onClick={()=>toggleSaved(selectedListing.id)}>{savedIds.includes(selectedListing.id)?"♥ Saved":"♡ Save listing"}</button></div></section></div>}
    {showAuth && <div className="sr-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAuth(false);}}><form className="sr-form" onSubmit={signIn}><div className="sr-form-head"><div><small>MEA BOKO ACCOUNT</small><h2>{authMode==="signin"?"Sign in":"Create account"}</h2></div><button type="button" onClick={()=>setShowAuth(false)}>×</button></div><label>Email address<input type="email" required value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" required minLength="6" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="At least 6 characters"/></label><button className="sr-submit" type="submit" disabled={busy}>{busy?"Please wait…":authMode==="signin"?"Sign in":"Create account"}</button><button type="button" className="sr-google" onClick={googleSignIn}>Continue with Google</button><p className="sr-auth-switch">{authMode==="signin"?"New to MEA BOKO?":"Already have an account?"} <button type="button" onClick={()=>setAuthMode(authMode==="signin"?"signup":"signin")}>{authMode==="signin"?"Create account":"Sign in"}</button></p></form></div>}
  </div>;
}
