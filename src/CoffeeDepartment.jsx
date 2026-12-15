import React from "react";

const COFFEE_APP = "https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/";
const COFFEE_BOT = "https://t.me/ethiocoffeemarketbot";
const CENTRAL_AI_BOT = "https://t.me/KIdbrokerage_bot";

export default function CoffeeDepartment({ onBack }) {
  return (
    <main className="coffee-department">
      <button className="coffee-back" onClick={onBack}>← Back to MEA BOKO departments</button>
      <section className="coffee-hero">
        <p className="eyebrow">MEA BOKO CENTRAL AI · SPECIALIST DEPARTMENT</p>
        <h1>COFFEE <em>ETHIOPIA</em></h1>
        <p className="coffee-intro">
          The dedicated coffee-trade department for Ethiopian suppliers, cooperatives,
          processors, exporters and international buyers.
        </p>
        <div className="coffee-actions">
          <a className="coffee-primary" href={COFFEE_APP} target="_blank" rel="noreferrer">OPEN COFFEE MARKETPLACE ↗</a>
          <a className="coffee-secondary" href={COFFEE_BOT} target="_blank" rel="noreferrer">OPEN COFFEE TELEGRAM BOT ↗</a>
        </div>
      </section>

      <section className="coffee-grid" aria-label="Coffee department services">
        <article className="coffee-card">
          <span className="coffee-number">01</span>
          <h2>Marketplace</h2>
          <p>Browse the existing Coffee Ethiopia marketplace for origins, products, supplier offers and trade inquiries.</p>
          <a href={COFFEE_APP} target="_blank" rel="noreferrer">Go to marketplace →</a>
        </article>
        <article className="coffee-card">
          <span className="coffee-number">02</span>
          <h2>Coffee Telegram</h2>
          <p>Use the dedicated coffee bot for coffee supplier registration, coffee offers and marketplace navigation only.</p>
          <a href={COFFEE_BOT} target="_blank" rel="noreferrer">Open @ethiocoffeemarketbot →</a>
        </article>
        <article className="coffee-card">
          <span className="coffee-number">03</span>
          <h2>Central AI coordination</h2>
          <p>Central AI provides the master entry point. Coffee-specific tasks remain within this specialist department and its existing services.</p>
          <a href={CENTRAL_AI_BOT} target="_blank" rel="noreferrer">Open Central AI →</a>
        </article>
      </section>

      <section className="coffee-boundary">
        <strong>Existing Coffee infrastructure preserved</strong>
        <p>
          The Coffee app, its Supabase database, Edge Functions, Telegram Gateway and
          existing workflows remain separate and authoritative. This department is a
          Central AI navigation and coordination layer; it does not copy data, change
          credentials, or move the Coffee bot into the general-purpose bot.
        </p>
      </section>
      <p className="coffee-note">
        Secure, authenticated Central AI-to-Coffee service calls require a separately
        configured service credential and end-to-end tests before they are enabled.
      </p>
    </main>
  );
}
