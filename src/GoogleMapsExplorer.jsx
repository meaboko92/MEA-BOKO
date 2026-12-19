import React, { useMemo, useState } from "react";

const categories = [
  { label: "All places", value: "" },
  { label: "Property & houses", value: "houses and property" },
  { label: "Cars & motorcycles", value: "cars and motorcycles" },
  { label: "Equipment", value: "construction equipment" },
  { label: "Workshops", value: "vehicle and machinery workshops" },
  { label: "Shops & services", value: "shops and services" }
];

export default function GoogleMapsExplorer() {
  const [place, setPlace] = useState("Addis Ababa, Ethiopia");
  const [category, setCategory] = useState("");
  const [notice, setNotice] = useState("Search a city, neighbourhood or address to explore nearby places.");
  const [mapPlace, setMapPlace] = useState("Addis Ababa, Ethiopia");

  const search = useMemo(() => [category, place.trim(), "Ethiopia"].filter(Boolean).join(" "), [category, place]);
  const embedUrl = useMemo(() => "https://maps.google.com/maps?q=" + encodeURIComponent(mapPlace) + "&z=12&output=embed", [mapPlace]);
  const mapsUrl = useMemo(() => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(search), [search]);

  function submitSearch(event) {
    event.preventDefault();
    if (!place.trim()) {
      setNotice("Enter a city, neighbourhood or address first.");
      return;
    }
    setMapPlace(search);
    setNotice("Showing Google Maps results for: " + search);
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setNotice("Location access is not supported by this browser. Enter a place manually.");
      return;
    }
    setNotice("Waiting for your location permission…");
    navigator.geolocation.getCurrentPosition(
      position => {
        const coords = position.coords.latitude + "," + position.coords.longitude;
        setPlace(coords);
        setMapPlace(coords);
        setNotice("Showing the map near your current location.");
      },
      () => setNotice("Location was not shared. You can still search by city or address."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  return <section className="mb-maps" aria-label="MEA BOKO Google Maps place finder">
    <style>{`
      .mb-maps{margin:24px 0 34px;padding:clamp(16px,3vw,24px);border:1px solid #d8e0e9;border-radius:16px;background:#fff;color:#10243a;box-shadow:0 12px 32px #10243a0b}
      .mb-maps-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:16px}
      .mb-maps-kicker{font-size:10px;font-weight:850;letter-spacing:.16em;color:#9b7626;margin:0 0 7px}
      .mb-maps h2{font-size:clamp(21px,3vw,29px);line-height:1.15;margin:0;color:#10243a}
      .mb-maps-intro{font-size:12px;line-height:1.65;color:#64748b;max-width:680px;margin:8px 0 0}
      .mb-maps-form{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;margin:16px 0 10px}
      .mb-maps input{min-width:0;width:100%;padding:12px 13px;border:1px solid #cbd5e1;border-radius:9px;font:inherit;font-size:13px;background:#fff;color:#10243a}
      .mb-maps button,.mb-maps a{border:0;border-radius:9px;padding:11px 14px;font-size:11px;font-weight:800;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
      .mb-maps-primary{background:#102d4b;color:#fff}.mb-maps-secondary{background:#f3e7c7;color:#654b12}
      .mb-maps-categories{display:flex;gap:7px;overflow:auto;padding:3px 0 12px}
      .mb-maps-categories button{white-space:nowrap;border:1px solid #d8e0e9;background:#f8fafc;color:#40536a;padding:8px 11px}
      .mb-maps-categories button.active{background:#102d4b;color:#fff;border-color:#102d4b}
      .mb-maps-frame{display:block;width:100%;height:360px;border:1px solid #d5dde6;border-radius:12px;background:#e8edf2}
      .mb-maps-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:11px}
      .mb-maps-note{font-size:11px;line-height:1.55;color:#64748b;margin:0}
      @media(max-width:620px){.mb-maps-form{grid-template-columns:1fr 1fr}.mb-maps-form input{grid-column:1/-1}.mb-maps-frame{height:300px}.mb-maps-head{display:block}.mb-maps-foot{align-items:flex-start;flex-direction:column}}
    `}</style>
    <div className="mb-maps-head"><div><p className="mb-maps-kicker">LOCATION DISCOVERY · GOOGLE MAPS</p><h2>Find places on the map</h2><p className="mb-maps-intro">Explore property areas, vehicles, equipment dealers, workshops and local services across Ethiopia.</p></div></div>
    <form className="mb-maps-form" onSubmit={submitSearch}>
      <input aria-label="Search location" value={place} onChange={event => setPlace(event.target.value)} placeholder="Enter city, neighbourhood or address"/>
      <button className="mb-maps-primary" type="submit">Search map</button>
      <button className="mb-maps-secondary" type="button" onClick={useMyLocation}>Use my location</button>
    </form>
    <div className="mb-maps-categories">{categories.map(item => <button type="button" key={item.label} className={category===item.value?"active":""} onClick={() => setCategory(item.value)}>{item.label}</button>)}</div>
    <iframe className="mb-maps-frame" title="Google Maps place search" src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>
    <div className="mb-maps-foot"><p className="mb-maps-note">{notice} Google Maps search/embed is used here, so no Google Maps API key or billing activation is required for this initial map finder.</p><a className="mb-maps-primary" href={mapsUrl} target="_blank" rel="noreferrer">Open full Google Maps ↗</a></div>
  </section>;
}
