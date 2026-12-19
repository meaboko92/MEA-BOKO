import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";

const money = value => new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function MarketplaceListingMap() {
  const [listings, setListings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("Loading approved listings with map coordinates…");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) {
        setNotice("Marketplace database is not configured.");
        return;
      }
      const { data, error } = await supabase
        .from("sell_rent_listings")
        .select("id,title,category,offer_type,price_etb,price_period,city,region,latitude,longitude")
        .eq("status", "published")
        .not("latitude", "is", null)
        .not("longitude", "is", null)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!active) return;
      if (error) setNotice("Could not load mapped listings. Please try again later.");
      else {
        const valid = (data || []).filter(item =>
          Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude)) &&
          Math.abs(Number(item.latitude)) <= 90 && Math.abs(Number(item.longitude)) <= 180
        );
        setListings(valid);
        setSelected(valid[0] || null);
        setNotice(valid.length ? valid.length + " approved listing(s) have map coordinates." : "No approved listings with GPS coordinates yet. Sellers can add coordinates when posting.");
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => listings.filter(item => category === "All" || item.category === category), [listings, category]);
  const current = selected && visible.some(item => item.id === selected.id) ? selected : visible[0] || null;
  const mapQuery = current ? encodeURIComponent(current.latitude + "," + current.longitude) : encodeURIComponent("Addis Ababa, Ethiopia");
  const directionsUrl = current ? "https://www.google.com/maps/dir/?api=1&destination=" + mapQuery : "";

  return <section className="mb-listing-map" aria-label="MEA BOKO mapped marketplace listings">
    <style>{`
      .mb-listing-map{margin:22px 0;padding:18px;border:1px solid #d8e0e9;border-radius:15px;background:#fff;color:#10243a}
      .mb-listing-map h2{margin:0;color:#10243a;font-size:22px}
      .mb-listing-map p{color:#64748b;font-size:12px;line-height:1.55}
      .mb-listing-map-controls{display:flex;gap:7px;overflow:auto;margin:12px 0}
      .mb-listing-map button,.mb-listing-map a{border:1px solid #d8e0e9;border-radius:8px;padding:9px 11px;background:#f8fafc;color:#17324d;font-weight:750;font-size:11px;text-decoration:none;white-space:nowrap}
      .mb-listing-map button.active,.mb-listing-map .primary{background:#102d4b;color:#fff;border-color:#102d4b}
      .mb-listing-map-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(220px,.7fr);gap:12px}
      .mb-listing-map iframe{width:100%;height:330px;border:1px solid #d8e0e9;border-radius:10px}
      .mb-listing-map-list{display:grid;gap:7px;max-height:330px;overflow:auto}
      .mb-listing-map-list button{text-align:left;white-space:normal}
      .mb-listing-map-list button[aria-pressed=true]{border-color:#b38a2e;background:#fff8e8}
      .mb-listing-map-list strong{display:block;font-size:12px}
      .mb-listing-map-list small{display:block;color:#64748b;margin-top:4px}
      @media(max-width:650px){.mb-listing-map-grid{grid-template-columns:1fr}.mb-listing-map iframe{height:270px}.mb-listing-map-list{max-height:220px}}
    `}</style>
    <h2>Marketplace listings on the map</h2>
    <p>Explore approved MEA BOKO listings whose sellers have supplied GPS coordinates. Select a listing to view its location and directions.</p>
    <div className="mb-listing-map-controls">{["All","Property","Vehicles","Heavy machinery","Transport","Household","Business","Services"].map(value => <button key={value} type="button" className={category===value?"active":""} onClick={()=>setCategory(value)}>{value}</button>)}</div>
    <div className="mb-listing-map-grid">
      <div>
        <iframe title="Selected MEA BOKO marketplace listing location" src={"https://maps.google.com/maps?q=" + mapQuery + "&z=15&output=embed"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        {current && <p><strong>{current.title}</strong> · {[current.city,current.region].filter(Boolean).join(", ")}<br/><a className="primary" href={directionsUrl} target="_blank" rel="noreferrer">Get directions in Google Maps ↗</a></p>}
      </div>
      <div className="mb-listing-map-list">
        {visible.map(item => <button key={item.id} type="button" aria-pressed={current?.id===item.id} onClick={()=>setSelected(item)}>
          <strong>{item.title}</strong>
          <small>{item.category} · {item.offer_type} · {item.city}</small>
          <small>ETB {money(item.price_etb)}{item.price_period && item.price_period!=="one-time" ? " / "+item.price_period : ""}</small>
        </button>)}
        {!visible.length && <p>No mapped listings in this category yet.</p>}
      </div>
    </div>
    <p role="status">{notice}</p>
  </section>;
}
