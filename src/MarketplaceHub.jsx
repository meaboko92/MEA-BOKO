import React from "react";

const destinations = [
  {
    number: "01",
    title: "Sell • Buy • Rent",
    category: "General marketplace",
    description:
      "Browse and publish property, vehicles, household goods, business opportunities and services.",
    href: "#sell-rent",
    action: "OPEN MARKETPLACE",
  },
  {
    number: "02",
    title: "Construction equipment",
    category: "Equipment marketplace",
    description:
      "Explore construction machinery listings and the existing managed rental and owner workspaces.",
    href: "#construction-equipment",
    action: "EXPLORE EQUIPMENT",
  },
  {
    number: "03",
    title: "Coffee Ethiopia",
    category: "Independent specialist app",
    description:
      "Open the dedicated Ethiopian coffee marketplace. Its application, repository and database remain separate.",
    href: "#coffee",
    action: "OPEN COFFEE DEPARTMENT",
  },
];

export default function MarketplaceHub({ onBack }) {
  return (
    <main className="marketplace-hub">
      <style>{`
        .marketplace-hub{max-width:1120px;margin:0 auto;padding:26px 28px 48px;color:#12364a;font-family:'DM Sans',sans-serif}
        .marketplace-hub *{box-sizing:border-box}
        .marketplace-hub-back{border:0;background:transparent;padding:10px 0;color:#526d79;font:600 12px 'DM Sans',sans-serif;cursor:pointer}
        .marketplace-hub-hero{position:relative;overflow:hidden;margin:28px 0 34px;padding:clamp(28px,5vw,54px);border-radius:18px;background:linear-gradient(120deg,#071b35 0%,#092d46 68%,#124d5b 100%);color:#fff}
        .marketplace-hub-hero:after{content:"";position:absolute;width:260px;height:260px;right:-85px;top:-115px;border:1px solid #e5bd5966;border-radius:50%;box-shadow:0 0 0 28px #e5bd5910,0 0 0 58px #e5bd5908;pointer-events:none}
        .marketplace-hub-eyebrow{margin:0 0 14px;color:#e5bd59;font-size:10px;font-weight:800;letter-spacing:.19em}
        .marketplace-hub-hero h1{position:relative;z-index:1;margin:0;color:#fff;font:800 clamp(36px,7vw,64px)/1.05 Manrope,sans-serif;letter-spacing:-.055em}
        .marketplace-hub-hero h1 em{color:#e5bd59;font-style:normal}
        .marketplace-hub-lead{position:relative;z-index:1;max-width:650px;margin:18px 0 0;color:#c8d6dc;font-size:14px;line-height:1.75}
        .marketplace-hub-heading{display:flex;align-items:end;justify-content:space-between;gap:16px;margin:0 0 16px}
        .marketplace-hub-heading h2{margin:0;color:#092d46;font:800 25px Manrope,sans-serif;letter-spacing:-.035em}
        .marketplace-hub-heading span{color:#758994;font-size:11px}
        .marketplace-hub-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
        .marketplace-hub-card{display:flex;flex-direction:column;min-height:235px;padding:21px;background:#fff;border:1px solid #e1e9ec;border-radius:13px}
        .marketplace-hub-number{color:#b58b31;font:700 12px Manrope,sans-serif}
        .marketplace-hub-category{align-self:flex-start;margin-top:12px;padding:5px 8px;border-radius:20px;background:#f1f5f6;color:#607986;font-size:9px;font-weight:700}
        .marketplace-hub-card h3{margin:17px 0 8px;color:#12364a;font:700 17px Manrope,sans-serif}
        .marketplace-hub-card p{margin:0 0 18px;color:#70838c;font-size:12px;line-height:1.65}
        .marketplace-hub-link{display:inline-block;margin-top:auto;padding:11px 13px;border-radius:7px;background:#092d46;color:#fff;text-align:center;text-decoration:none;font-size:10px;font-weight:800;letter-spacing:.07em}
        .marketplace-hub-link:hover{background:#124b62}
        .marketplace-hub-boundary{margin-top:22px;padding:18px 20px;border-left:3px solid #c39b42;background:#edf2f3}
        .marketplace-hub-boundary strong{color:#15394c;font:700 12px Manrope,sans-serif}
        .marketplace-hub-boundary p{margin:6px 0 0;color:#647983;font-size:11px;line-height:1.65}
        @media(max-width:760px){.marketplace-hub{padding:18px}.marketplace-hub-grid{grid-template-columns:1fr}.marketplace-hub-card{min-height:0}.marketplace-hub-heading{align-items:flex-start;flex-direction:column}.marketplace-hub-hero{margin-top:20px}}
      `}</style>

      <button className="marketplace-hub-back" type="button" onClick={onBack}>
        ← Back to MEA BOKO departments
      </button>

      <section className="marketplace-hub-hero">
        <p className="marketplace-hub-eyebrow">MEA BOKO SUPER APP · COMMERCE</p>
        <h1>MEA BOKO <em>MARKETPLACE</em></h1>
        <p className="marketplace-hub-lead">
          Discover business opportunities, products, property, vehicles and
          equipment through the MEA BOKO marketplace departments.
        </p>
      </section>

      <section aria-labelledby="marketplace-hub-title">
        <div className="marketplace-hub-heading">
          <h2 id="marketplace-hub-title">Choose a marketplace</h2>
          <span>Open an existing department</span>
        </div>
        <div className="marketplace-hub-grid">
          {destinations.map((item) => (
            <article className="marketplace-hub-card" key={item.number}>
              <span className="marketplace-hub-number">{item.number}</span>
              <span className="marketplace-hub-category">{item.category}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <a className="marketplace-hub-link" href={item.href}>
                {item.action} →
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="marketplace-hub-boundary">
        <strong>Existing systems and specialist boundaries preserved</strong>
        <p>
          This page is a navigation hub. Existing marketplace routes remain
          responsible for their own features and data. Coffee Ethiopia remains
          a separate specialist application and database.
        </p>
      </section>
    </main>
  );
}
