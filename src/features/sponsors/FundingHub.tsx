import { useMemo, useState } from "react";

type Provider = { name: string; type: string; focus: string; url: string; availability: string; };
const providers: Provider[] = [
  { name: "GoFundMe", type: "Crowdfunding", focus: "Personal, medical and community fundraising", url: "https://www.gofundme.com/", availability: "Country and withdrawal eligibility must be confirmed. Ethiopia-based organizers may need an eligible overseas organizer." },
  { name: "GlobalGiving", type: "Nonprofit grants & fundraising", focus: "Registered nonprofit and community development projects", url: "https://www.globalgiving.org/", availability: "Organization eligibility, due diligence and project approval required." },
  { name: "Givebutter", type: "Nonprofit fundraising", focus: "Campaigns, donor tools and events", url: "https://givebutter.com/", availability: "Organizer, organization and payout-country eligibility must be checked." },
  { name: "Donorbox", type: "Donation tools", focus: "One-time and recurring nonprofit donations", url: "https://donorbox.org/", availability: "Supported-country and payment processor availability must be checked." },
  { name: "Kiva", type: "Micro-lending", focus: "Entrepreneurs and community lending", url: "https://www.kiva.org/", availability: "Partner, borrower and country eligibility rules apply; this is lending, not a donation." },
];

const routes = [
  { title: "International crowdfunding", description: "Link to eligible external campaign platforms. MEA BOKO does not hold or transfer campaign funds." },
  { title: "Corporate sponsorship", description: "Connect businesses with reviewed project proposals and in-kind support requests." },
  { title: "Diaspora & community support", description: "Organize transparent community-led support with verified beneficiaries and reporting." },
  { title: "Development grants", description: "Discover grant opportunities from foundations, NGOs and development institutions." },
  { title: "Ethiopia payment options", description: "Plan approved bank transfer and local payment-provider integrations after merchant and regulatory checks." },
  { title: "Farmer & small-business support", description: "Match agricultural and small-business projects with training, equipment and eligible financing partners." },
];

export default function FundingHub() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const categories = ["All", ...Array.from(new Set(providers.map(p => p.type)))];
  const visible = useMemo(() => providers.filter(p =>
    (filter === "All" || p.type === filter) &&
    (p.name + p.focus + p.availability).toLowerCase().includes(search.toLowerCase())
  ), [filter, search]);

  return <main className="mx-auto w-full max-w-6xl space-y-7 p-4 text-slate-900">
    <header className="rounded-2xl bg-[#071b3a] p-7 text-white">
      <p className="text-xs font-semibold uppercase tracking-[.22em] text-amber-300">MEA BOKO · GLOBAL FUNDING</p>
      <h1 className="mt-2 text-3xl font-bold">Fundraising & Funding Hub</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Discover external fundraising platforms, corporate sponsors, grants and community support routes for eligible projects in Ethiopia and internationally.</p>
    </header>

    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {routes.map(route => <article key={route.title} className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold text-[#071b3a]">{route.title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{route.description}</p>
      </article>)}
    </section>

    <section className="space-y-4">
      <div><h2 className="text-2xl font-bold text-[#071b3a]">External funding providers</h2>
        <p className="mt-1 text-sm text-slate-600">These are independent services, not MEA BOKO partners or payment integrations. Confirm current country eligibility directly with each provider.</p></div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input aria-label="Search providers" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search platforms or funding types" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2" />
        <select aria-label="Filter providers" value={filter} onChange={e => setFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2">{categories.map(c => <option key={c}>{c}</option>)}</select>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map(p => <article key={p.name} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="text-lg font-bold text-[#071b3a]">{p.name}</h3><span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">{p.type}</span></div>
          <p className="mt-2 text-sm text-slate-700">{p.focus}</p>
          <p className="mt-3 text-xs leading-5 text-slate-500">{p.availability}</p>
          <a href={p.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-lg bg-[#071b3a] px-4 py-2 text-sm font-semibold text-white">Visit official platform</a>
        </article>)}
        {visible.length === 0 && <p className="text-sm text-slate-500">No providers match your search.</p>}
      </div>
    </section>

    <section className="rounded-xl border border-amber-300 bg-amber-50 p-5">
      <h2 className="font-bold text-[#071b3a]">Ethiopia availability and responsible fundraising</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
        <li>Platform availability, organizer eligibility, beneficiary eligibility and withdrawal country are different checks.</li>
        <li>Do not misstate a campaign organizer's country or use another person's identity or bank account without lawful authorization.</li>
        <li>Before collecting money, verify the beneficiary, obtain consent, publish a clear budget and reporting plan, and confirm applicable Ethiopian legal, tax, foreign-exchange and payment-provider requirements.</li>
        <li>MEA BOKO does not guarantee donations, grants, loans or investment returns. Kiva-style lending must be clearly distinguished from donations.</li>
        <li>Any future payment integration must use an approved provider and a secure server-side flow; never collect card details in this app.</li>
      </ul>
    </section>
  </main>;
}
