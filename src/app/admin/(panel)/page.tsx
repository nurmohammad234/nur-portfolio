import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function Overview() {
  await requireAdmin();
  const today = new Date(new Date().toISOString().slice(0, 10));
  const days = Array.from({ length: 14 }, (_, i) => new Date(today.getTime() - (13 - i) * 86400_000));
  const [total, daily, topPages, topProject, unread, projects, posts] = await Promise.all([
    db.pageView.aggregate({ _sum: { count: true } }),
    db.pageView.groupBy({ by: ["day"], where: { day: { gte: days[0] } }, _sum: { count: true } }),
    db.pageView.groupBy({ by: ["path"], _sum: { count: true }, orderBy: { _sum: { count: "desc" } }, take: 5 }),
    db.project.findFirst({ where: { views: { gt: 0 } }, orderBy: { views: "desc" } }),
    db.message.count({ where: { read: false } }),
    db.project.count(),
    db.post.count(),
  ]);
  const series = days.map((day) => ({ day, count: daily.find((d) => d.day.getTime() === day.getTime())?._sum.count ?? 0 }));
  const max = Math.max(1, ...series.map((s) => s.count));
  const label = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const stats = [
    ["Total page views", total._sum.count ?? 0, null],
    ["Unread messages", unread, "/admin/messages"],
    ["Projects", projects, "/admin/projects"],
    ["Posts", posts, "/admin/posts"],
  ] as const;

  return (
    <>
      <h1 className="mb-6 text-3xl">Overview</h1>
      <dl className="grid grid-cols-2 gap-px border border-line bg-line xl:grid-cols-4">
        {stats.map(([name, value, href]) => (
          <div key={name} className="bg-paper p-5">
            <dt className="text-sm text-muted">{href ? <Link href={href} className="link">{name}</Link> : name}</dt>
            <dd className="mt-2 text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 border border-line p-5">
        <span className="block text-sm text-muted">Most viewed project</span>
        <span className="mt-1 block text-lg font-bold">{topProject ? `${topProject.title} (${topProject.views} ${topProject.views === 1 ? "view" : "views"})` : "No project views yet"}</span>
      </p>
      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <section>
          <h2 className="mb-5 text-xl">Page views, last 14 days</h2>
          <div className="flex h-44 items-end gap-0.5 border-b border-ink sm:gap-1" role="img" aria-label={series.map((s) => `${label(s.day)}: ${s.count}`).join(", ")}>
            {series.map((s) => (
              <div key={s.day.toISOString()} title={`${label(s.day)}: ${s.count}`} className="flex h-full flex-1 flex-col justify-end text-center text-xs text-muted">
                {s.count > 0 && <span>{s.count}</span>}
                <div className="bg-ink" style={{ height: `${(s.count / max) * 85}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted"><span>{label(days[0])}</span><span>{label(days[13])}</span></div>
        </section>
        <section>
          <h2 className="mb-5 text-xl">Top pages</h2>
          {topPages.length === 0 && <p className="text-muted">Views appear here after the first visit.</p>}
          <ol className="border-t border-line">
            {topPages.map((p) => <li key={p.path} className="flex justify-between gap-4 border-b border-line py-3"><span className="min-w-0">{p.path === "/" ? "Home" : p.path}</span><span className="tabular-nums">{p._sum.count}</span></li>)}
          </ol>
        </section>
      </div>
    </>
  );
}
