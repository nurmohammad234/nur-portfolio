import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Markdown } from "@/components/markdown";
import { db } from "@/lib/db";
import { formatDate, readingTime } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

const getPost = cache(async (params: Props["params"]) =>
  db.post.findFirst({ where: { slug: decodeURIComponent((await params).slug), published: true } }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params);
  return { title: post?.title, description: post?.excerpt };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost(params);
  if (!post) notFound();
  return (
    <article className="mx-auto w-full max-w-3xl px-5 pt-10 sm:px-8">
      <Link href="/blog" className="link inline-block py-2 text-sm">Back to blog</Link>
      <h1 className="mt-6 text-4xl sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-sm text-muted">{formatDate(post.createdAt)}, {readingTime(post.content)} min read, {post.views} {post.views === 1 ? "view" : "views"}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {post.tags.map((t) => <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}`} className="tag hover:border-ink">{t}</Link>)}
      </div>
      <div className="mt-10"><Markdown>{post.content}</Markdown></div>
    </article>
  );
}
