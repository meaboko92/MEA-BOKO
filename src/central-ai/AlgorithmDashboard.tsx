import React, { useMemo, useState } from "react";
import { getRecommendations, type RecommendationCandidate } from "./algorithm-service";

const sampleCandidates: RecommendationCandidate[] = [
  { id: "demo-1", module: "marketplace", title: "Buyer and seller matching", tags: ["matching"], signals: [{ key: "category-fit", value: .95, weight: 3 }, { key: "location-fit", value: .8, weight: 1 }] },
  { id: "demo-2", module: "social", title: "Social content recommendations", tags: ["recommendation"], signals: [{ key: "topic-relevance", value: .9, weight: 2 }, { key: "freshness", value: .85, weight: 1 }] },
  { id: "demo-3", module: "ride", title: "Ride service discovery", tags: ["discovery"], signals: [{ key: "service-fit", value: .82, weight: 2 }, { key: "availability", value: .7, weight: 1 }] },
];

const modules = ["All modules", "marketplace", "ride", "mining", "social", "events", "sponsors", "information"] as const;

/** Presentational demo dashboard. Replace sample records with authorized API data before production. */
export default function AlgorithmDashboard() {
  const [module, setModule] = useState<string>("All modules");
  const [query, setQuery] = useState("");
  const recommendations = useMemo(() => getRecommendations(
    sampleCandidates.filter((item) => module === "All modules" || item.module === module)
      .filter((item) => !query || item.title.toLowerCase().includes(query.toLowerCase())),
    10,
  ), [module, query]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 text-slate-900">
      <header className="rounded-2xl bg-[#102846] p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#e5c36a]">MEA BOKO • Central Intelligence</p>
        <h1 className="mt-2 text-2xl font-bold">Algorithm Control Centre</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">Shared recommendation, matching, search and forecasting services across authorized modules.</p>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        {[["7","Module boundaries"],["5","Algorithm capabilities"],["Human review","Risk decisions"]].map(([value,label]) =>
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xl font-bold text-[#102846]">{value}</p><p className="text-sm text-slate-600">{label}</p>
          </div>
        )}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex-1 text-sm font-medium">Search demo recommendations
            <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 p-2" placeholder="Search algorithms or services" />
          </label>
          <label className="text-sm font-medium">Module
            <select value={module} onChange={(e) => setModule(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 p-2">
              {modules.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Recommendation preview</h2>
        {recommendations.length ? recommendations.map((item) =>
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><h3 className="font-semibold">{item.title}</h3><p className="text-xs capitalize text-slate-500">{item.module}</p></div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold">{Math.round(item.score * 100)} / 100</span>
            </div>
            <p className="mt-2 text-xs text-slate-600">Explanation signals: {item.explanation.join(", ") || "No positive signals"}</p>
          </article>
        ) : <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No matching demo recommendations.</p>}
      </section>
      <p className="text-xs text-slate-500">Demo data only. Not connected to customer records, external AI providers, or production systems. Scores are advisory and must not be used as sole grounds for consequential decisions.</p>
    </main>
  );
}
