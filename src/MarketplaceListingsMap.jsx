import React, { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";

const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return new Promise((resolve, reject) => {
    let script = document.querySelector('script[data-mea-leaflet="true"]');
    if (!script) {
      script = document.createElement("script");
      script.src = LEAFLET_JS;
      script.async = true;
      script.dataset.meaLeaflet = "true";
      document.head.appendChild(script);
    }
    const css = document.querySelector('link[data-mea-leaflet="true"]') || document.createElement("link");
    if (!css.parentNode) {
      css.rel = "stylesheet";
      css.href = LEAFLET_CSS;
      css.dataset.meaLeaflet = "true";
      document.head.appendChild(css);
    }
    script.addEventListener("load", () => resolve(window.L), { once: true });
    script.addEventListener("error", reject, { once: true });
    if (window.L) resolve(window.L);
  });
}

export default function MarketplaceListingsMap() {
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(null);
  const [listings, setListings] = useState([]);
  const [category, setCategory] = useState("All");
  const [notice, setNotice] = useState("Loading published listings with saved map coordinates…");
  const [mapError, setMapError] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [radiusKm, setRadiusKm] = useState("10");
  const [locationBusy, setLocationBusy] = useState(false);

  const distanceKm = (a, b) => {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(Number(b.latitude) - a.latitude);
    const dLon = rad(Number(b.longitude) - a.longitude);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(Number(b.latitude))) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  };

  function findNearby() {
    if (!navigator.geolocation) { setNotice("Location services are not available in this browser."); return; }
    setLocationBusy(true);
    navigator.geolocation.getCurrentPosition(position => {
      setUserLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      setLocationBusy(false);
      setNotice("Nearby search is active. Your location is used only in this browser session.");
    }, error => {
      setLocationBusy(false);
      setNotice(error.code === 1 ? "Location permission was not granted. You can still browse all map listings." : "Could not determine your location. Please try again.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  }

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) {
        setNotice("Marketplace database is not connected.");
        return;
      }
      const { data, error } = await supabase.from("sell_rent_listings")
        .select("id,title,category,offer_type,price_etb,price_period,city,region,address,latitude,longitude,status")
        .eq("status", "published")
        .not("latitude", "is", null)
        .not("longitude", "is", null)
        .order("created_at", { ascending: false })
        .limit(500);
      if (!active) return;
      if (error) {
        setNotice("Could not load map listings: " + error.message);
        return;
      }
      const valid = (data || []).filter(item => Number.isFinite(Number(item.latitude)) &&
        Number.isFinite(Number(item.longitude)) && Math.abs(Number(item.latitude)) <= 90 &&
        Math.abs(Number(item.longitude)) <= 180);
      setListings(valid);
      setNotice(valid.length ? valid.length + " published listing(s) have map coordinates." :
        "No published listings with map coordinates yet. Sellers can add a location when posting.");
    }
    load();
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => listings.filter(item => {
    if (category !== "All" && item.category !== category) return false;
    if (userLocation && radiusKm !== "all" && distanceKm(userLocation, item) > Number(radiusKm)) return false;
    return true;
  }), [listings, category, userLocation, radiusKm]);
  const categories = useMemo(() => ["All", ...new Set(listings.map(item => item.category).filter(Boolean))], [listings]);

  useEffect(() => {
    let active = true;
    if (!mapElement.current) return;
    loadLeaflet().then(L => {
      if (!active || !mapElement.current) return;
      if (!mapRef.current) {
        mapRef.current = L.map(mapElement.current, { scrollWheelZoom: false }).setView([9.03, 38.74], 6);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19
        }).addTo(mapRef.current);
        markersRef.current = L.layerGroup().addTo(mapRef.current);
      }
      markersRef.current.clearLayers();
      visible.forEach(item => {
        const marker = L.marker([Number(item.latitude), Number(item.longitude)]);
        const address = item.address || [item.city, item.region].filter(Boolean).join(", ");
        const price = item.price_etb ? new Intl.NumberFormat("en-ET").format(Number(item.price_etb)) + " ETB" : "Price on request";
        const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(Number(item.latitude) + "," + Number(item.longitude));
        const popup = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = item.title || "Marketplace listing";
        const details = document.createElement("p");
        details.textContent = [item.category, item.offer_type, price, address].filter(Boolean).join(" · ");
        const link = document.createElement("a");
        link.href = mapsUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Directions in Google Maps";
        popup.append(title, details, link);
        marker.bindPopup(popup).addTo(markersRef.current);
      });
      if (visible.length) {
        const bounds = markersRef.current.getBounds();
        if (bounds.isValid()) mapRef.current.fitBounds(bounds.pad(0.15), { maxZoom: 13 });
      } else {
        mapRef.current.setView([9.03, 38.74], 6);
      }
      setMapError("");
    }).catch(() => setMapError("The map library could not load. Check your internet connection and try again."));
    return () => { active = false; };
  }, [visible, userLocation]);

  useEffect(() => () => {
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }
  }, []);

  return <section style={{ maxWidth: 1180, margin: "28px auto", padding: "24px", background: "#fff", border: "1px solid #e2e8ee", borderRadius: 16, color: "#102f46" }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
      <div><p style={{ color: "#a17b2a", fontSize: 11, fontWeight: 800, letterSpacing: ".16em", margin: 0 }}>LIVE LISTING LOCATIONS</p>
        <h2 style={{ margin: "7px 0", fontSize: 25 }}>Explore the marketplace map</h2></div>
      <select aria-label="Filter map by category" value={category} onChange={event => setCategory(event.target.value)} style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5dc", background: "white" }}>
        {categories.map(value => <option key={value} value={value}>{value === "All" ? "All categories" : value}</option>)}
      </select>
    </div>
    <p style={{ color: "#617785", fontSize: 13 }}>{notice} {userLocation && <strong>{visible.length} listing(s) in selected radius.</strong>}</p>
    {mapError && <p role="alert" style={{ color: "#9b342d" }}>{mapError}</p>}
    <div ref={mapElement} style={{ width: "100%", height: 390, borderRadius: 12, overflow: "hidden", background: "#e8eef0" }} />
    <p style={{ fontSize: 11, color: "#71818b", marginBottom: 0 }}>Only published listings with valid coordinates appear. Nearby search requires your permission and keeps your location in this browser session. Map tiles are provided by OpenStreetMap; directions open in Google Maps.</p>
  </section>;
}
