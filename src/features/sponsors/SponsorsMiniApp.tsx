import { useMemo, useState } from "react";

type Project = {
  id: string;
  title: string;
  category: string;
  location: string;
  summary: string;
  support: string[];
};

const demoProjects: Project[] = [
  { id: "gebere", title: "Community Farmer Support", category: "Agriculture", location: "Oromia, Ethiopia", summary: "Connect smallholder farmers with training, equipment, market access and responsible community sponsors.", support: ["Equipment", "Training", "Mentorship"] },
  { id: "skills", title: "Youth Skills & Digital Training", category: "Education", location: "Addis Ababa, Ethiopia", summary: "Support practical digital skills training through equipment, learning materials and volunteer mentors.", support: ["Learning materials", "Equipment", "Mentorship"] },
  { id: "community", title: "Community Development Initiative", category: "Community", location: "Guji, Ethiopia", summary: "Work with local organizations on transparent, community-led development priorities.", support: ["In-kind support", "Volunteers", "Technical expertise"] },
];

const categories = ["All", "Agriculture", "Education", "Community", "Health", "Environment"];

export default function SponsorsMiniApp() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);
  const [notice, setNotice] = useState("");
  const projects = useMemo(() => demoProjects.filter((project) =>
    (category === "All" || project.category === category) &&
    (project.title + project.summary + project.location).toLowerCase().includes(query.toLowerCase())
  ), [category, query]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 p-4 text-slate-900">
      <header className="rounded-2xl bg-[#071b3a] p-7 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-[.22em] text-amber-300">MEA BOKO · SUPER APP</p>
        <h1 className="mt-2 text-3xl font-bold">Sponsors & Partnerships</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Connect verified organizations and community projects with responsible sponsors, practical resources and expertise.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href="#projects" className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-[#071b3a]">Explore projects</a>
          <a href="#register" className="rounded-lg border border-white/40 px-4 py-2 text-sm font-semibold text-white">Register interest</a>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {[["Find projects", "Browse opportunities seeking practical support."], ["Offer support", "Provide equipment, skills, training or approved funding."], ["Track progress", "Follow project milestones and published reports."]].map(([title, body]) =>
          <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#071b3a]">{title}</h2><p className="mt-2 text-sm text-slate-600">{body}</p>
          </article>
        )}
      </section>

      <section id="projects" className="space-y-4">
        <div><h2 className="text-2xl font-bold text-[#071b3a]">Projects seeking sponsors</h2><p className="mt-1 text-sm text-slate-600">Illustrative starter listings. Live listings must be reviewed and approved before publication.</p></div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input aria-label="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects or locations" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2" />
          <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2">{categories.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {projects.map((project) => <article key={project.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">{project.category}</span>
            <h3 className="mt-2 text-lg font-bold text-[#071b3a]">{project.title}</h3>
            <p className="mt-1 text-xs text-slate-500">{project.location}</p>
            <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{project.summary}</p>
            <p className="mt-3 text-xs text-slate-500">Support needed: {project.support.join(" · ")}</p>
            <button onClick={() => { setSelected(project); setNotice(""); }} className="mt-4 rounded-lg bg-[#071b3a] px-4 py-2 text-sm font-semibold text-white">View project</button>
          </article>)}
          {projects.length === 0 && <p className="text-sm text-slate-500">No projects match this search.</p>}
        </div>
      </section>

      {selected && <section className="rounded-xl border border-amber-300 bg-amber-50 p-5" aria-live="polite">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase text-amber-800">Selected project</p><h2 className="mt-1 text-xl font-bold text-[#071b3a]">{selected.title}</h2></div><button onClick={() => setSelected(null)} className="text-sm underline">Close</button></div>
        <p className="mt-2 text-sm text-slate-700">{selected.summary}</p>
        <p className="mt-2 text-sm text-slate-700">Support options: {selected.support.join(", ")}</p>
        <p className="mt-3 text-sm text-slate-600">To express interest, use the registration section below. Contact details and any support agreement must be handled through a verified organization and an authorized adult representative.</p>
      </section>}

      <section id="register" className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-2xl font-bold text-[#071b3a]">Register your interest</h2>
        <p className="mt-2 text-sm text-slate-600">The live submission form will be enabled after Supabase authentication, verification and administrator review are connected.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {["Sponsor / organization", "Project owner", "Community organization", "Volunteer / technical partner"].map((role) => <div key={role} className="rounded-lg border border-slate-200 p-3 text-sm">{role}</div>)}
        </div>
        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">Safety and trust: this module does not process payments, promise returns, offer securities or verify organizations automatically. Identity checks, safeguarding, adult authorization, legal review and payment-provider approval are required before real-world sponsorship agreements or money transfers.</p>
        {notice && <p role="status" className="mt-3 text-sm text-amber-800">{notice}</p>}
      </section>
    </main>
  );
}
