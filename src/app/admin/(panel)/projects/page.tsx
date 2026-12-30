import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ProjectsPage() {
  await requireAdmin();
  const items = await db.project.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, slug: true, published: true, views: true },
  });
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Projects</h1>
        <Link href="/admin/projects/new" className="btn">Add project</Link>
      </div>
      {items.length === 0 && <p className="text-muted">Nothing here yet. Add your first project.</p>}
      <ul className="border-t border-line">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line py-3">
            <div className="min-w-0">
              <p className="font-bold">{item.title}</p>
              <p className="text-sm text-muted">{item.published ? "Public" : "Hidden"}, {item.views} {item.views === 1 ? "view" : "views"}</p>
            </div>
            <div className="flex flex-wrap items-center">
              {item.published && <Link href={`/projects/${item.slug}`} className="inline-flex min-h-11 items-center px-3 text-sm font-semibold">View</Link>}
              <Link href={`/admin/projects/${item.id}`} className="inline-flex min-h-11 items-center px-3 text-sm font-semibold">Edit</Link>
              <DeleteButton kind="project" id={item.id} name={item.title} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
