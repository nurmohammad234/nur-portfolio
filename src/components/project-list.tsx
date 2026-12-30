"use client";
import Link from "next/link";
import { useState } from "react";

type Item = { slug: string; title: string; summary: string; tags: string[]; imageUrl: string };

export function ProjectList({ projects }: { projects: Item[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string[]>([]);
  const tags = [...new Set(projects.flatMap((p) => p.tags))].sort();
  const q = query.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      active.every((t) => p.tags.includes(t)) &&
      (!q || [p.title, p.summary, ...p.tags].join(" ").toLowerCase().includes(q)),
  );
  const toggle = (tag: string) =>
    setActive((now) => (now.includes(tag) ? now.filter((t) => t !== tag) : [...now, tag]));

  if (!projects.length) return <p className="text-muted">Projects will appear here soon.</p>;

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="md:w-72 md:shrink-0">
          <label htmlFor="project-search" className="sr-only">Search projects</label>
          <input id="project-search" type="search" placeholder="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} className="field" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
          {tags.map((tag) => (
            <button key={tag} type="button" aria-pressed={active.includes(tag)} onClick={() => toggle(tag)}
              className="min-h-11 border border-line px-3 text-sm hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              {tag}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">{shown.length} of {projects.length} {projects.length === 1 ? "project" : "projects"}</p>

      {shown.length ? (
        <ul className="mt-6 grid gap-8 sm:grid-cols-2">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="group block h-full border border-line hover:border-ink">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt="" loading="lazy" className="aspect-video w-full border-b border-line object-cover" />
                ) : (
                  <div aria-hidden="true" className="grid aspect-video place-items-center border-b border-line bg-panel text-6xl font-bold [font-stretch:125%]">
                    {p.title.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-xl group-hover:underline group-hover:underline-offset-4">{p.title}</h3>
                  <p className="mt-2 text-muted">{p.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 border border-line p-6">
          <p>No project matches this search.</p>
          <button type="button" className="btn-line mt-4" onClick={() => { setQuery(""); setActive([]); }}>Clear filters</button>
        </div>
      )}
    </>
  );
}
