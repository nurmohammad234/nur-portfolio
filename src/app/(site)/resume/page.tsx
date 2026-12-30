import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Resume" };

const groups = [["EXPERIENCE", "Experience"], ["EDUCATION", "Education"], ["CERTIFICATION", "Certifications"]] as const;

export default async function Resume() {
  const [profile, timeline, skills, projects] = await Promise.all([
    db.profile.findUnique({ where: { id: 1 } }),
    db.timelineEntry.findMany({ orderBy: { order: "desc" } }),
    db.skill.findMany({ orderBy: { order: "asc" } }),
    db.project.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  if (!profile) notFound();
  const heading = "mb-3 border-b border-ink pb-1 text-lg";

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-10 sm:px-8 print:max-w-none print:p-0">
      <PrintButton />
      <header className="mt-10 print:mt-0">
        <h1 className="text-4xl">{profile.name}</h1>
        <p className="mt-1 text-lg">{profile.title}</p>
        <p className="mt-3 text-sm text-muted">
          {[profile.location, profile.email, `github.com/${profile.github}`, profile.linkedin.replace(/^https?:\/\/(www\.)?|\/$/g, "")].filter(Boolean).join(" | ")}
        </p>
      </header>
      <p className="mt-6 whitespace-pre-line leading-relaxed">{profile.bio}</p>
      {groups.map(([kind, title]) => {
        const entries = timeline.filter((e) => e.kind === kind);
        return entries.length > 0 && (
          <section key={kind} className="mt-8">
            <h2 className={heading}>{title}</h2>
            {entries.map((e) => (
              <div key={e.id} className="mb-4 break-inside-avoid">
                <div className="flex flex-wrap justify-between gap-x-4"><h3 className="text-base">{e.title}</h3><span className="text-sm text-muted">{e.period}</span></div>
                <p className="text-sm text-muted">{e.org}</p>
                <p className="mt-1 text-sm">{e.details}</p>
              </div>
            ))}
          </section>
        );
      })}
      <section className="mt-8"><h2 className={heading}>Skills</h2><p>{skills.map((s) => s.name).join(", ")}</p></section>
      <section className="mt-8">
        <h2 className={heading}>Projects</h2>
        {projects.map((p) => <div key={p.id} className="mb-3 break-inside-avoid"><h3 className="text-base">{p.title}</h3><p className="mt-1 text-sm">{p.summary}</p></div>)}
      </section>
    </div>
  );
}
