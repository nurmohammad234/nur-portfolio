"use client";
import Link from "next/link";
import { startTransition, useActionState, useDeferredValue, useState } from "react";
import { savePost } from "@/app/admin/actions";
import { Markdown } from "@/components/markdown";
import { readingTime } from "@/lib/utils";

export type PostValues = { id: string; title: string; slug: string; excerpt: string; content: string; tags: string[]; published: boolean };

export function PostForm({ post: p }: { post?: PostValues }) {
  const [state, run, pending] = useActionState(savePost, {});
  const [content, setContent] = useState(p?.content ?? "");
  const preview = useDeferredValue(content);
  return (
    <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => run(f)); }}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="title">Title</label><input className="field" id="title" name="title" required maxLength={150} defaultValue={p?.title} /></div>
        <div><label className="label" htmlFor="tags">Category tags, separated by commas</label><input className="field" id="tags" name="tags" defaultValue={p?.tags.join(", ")} /></div>
      </div>
      <div><label className="label" htmlFor="excerpt">Excerpt</label><textarea className="field" id="excerpt" name="excerpt" rows={2} required maxLength={300} defaultValue={p?.excerpt} /></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="min-w-0"><label className="label" htmlFor="content">Content (Markdown)</label><textarea className="field h-[32rem] font-mono text-sm" id="content" name="content" required value={content} onChange={(e) => setContent(e.target.value)} /></div>
        <div className="min-w-0"><p className="label">Live preview, {readingTime(preview)} min read</p><div className="h-[32rem] overflow-y-auto border border-line p-5"><Markdown>{preview}</Markdown></div></div>
      </div>
      <div className="max-w-xl"><label className="label" htmlFor="slug">Slug</label><input className="field" id="slug" name="slug" maxLength={80} defaultValue={p?.slug} /><p className="mt-1 text-sm text-muted">Leave empty to make one from the title.</p></div>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="published" className="size-5 accent-ink" defaultChecked={p?.published ?? true} />Show on the public site</label>
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      <div className="flex gap-3"><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save post"}</button><Link href="/admin/posts" className="btn-line">Cancel</Link></div>
    </form>
  );
}
