import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, readingTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Blog" };

export default async function Blog({ searchParams }: { searchParams: Promise<{ tag?: string | string[] }> }) {
  const raw = (await searchParams).tag;
  const tag = Array.isArray(raw) ? raw[0] : raw;
  const all = await db.post.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } });
  const tags = [...new Set(all.flatMap((p) => p.tags))].sort();
  const posts = tag ? all.filter((p) => p.tags.includes(tag)) : all;
  const chip = "inline-flex min-h-11 items-center border border-line px-3 text-sm hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper";

  return (
    <div className="wrap pt-14">
      <h1 className="text-4xl sm:text-5xl">Blog</h1>
      <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
        <Link href="/blog" className={chip} aria-current={tag ? undefined : "page"}>All</Link>
        {tags.map((t) => <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}`} className={chip} aria-current={t === tag ? "page" : undefined}>{t}</Link>)}
      </nav>
      {posts.length === 0 && <p className="mt-10 text-muted">No articles here yet.</p>}
      <ul className="mt-10 border-t border-line">
        {posts.map((post) => (
          <li key={post.id} className="border-b border-line">
            <Link href={`/blog/${post.slug}`} className="group block py-7">
              <h2 className="text-2xl group-hover:underline group-hover:underline-offset-4">{post.title}</h2>
              <p className="mt-2 max-w-[65ch] text-muted">{post.excerpt}</p>
              <p className="mt-3 text-sm text-muted">{formatDate(post.createdAt)}, {readingTime(post.content)} min read, {post.views} {post.views === 1 ? "view" : "views"}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
