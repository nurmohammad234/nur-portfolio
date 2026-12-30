import Link from "next/link";
import { DeleteButton } from "@/components/admin/delete-button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function PostsPage() {
  await requireAdmin();
  const items = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, slug: true, published: true, views: true },
  });
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Posts</h1>
        <Link href="/admin/posts/new" className="btn">Add post</Link>
      </div>
      {items.length === 0 && <p className="text-muted">Nothing here yet. Add your first post.</p>}
      <ul className="border-t border-line">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line py-3">
            <div className="min-w-0">
              <p className="font-bold">{item.title}</p>
              <p className="text-sm text-muted">{item.published ? "Public" : "Hidden"}, {item.views} {item.views === 1 ? "view" : "views"}</p>
            </div>
            <div className="flex flex-wrap items-center">
              {item.published && <Link href={`/blog/${item.slug}`} className="inline-flex min-h-11 items-center px-3 text-sm font-semibold">View</Link>}
              <Link href={`/admin/posts/${item.id}`} className="inline-flex min-h-11 items-center px-3 text-sm font-semibold">Edit</Link>
              <DeleteButton kind="post" id={item.id} name={item.title} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
