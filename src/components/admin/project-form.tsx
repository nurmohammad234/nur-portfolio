"use client";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { saveProject } from "@/app/admin/actions";
import { ImageField } from "./image-field";

export type ProjectValues = {
  id: string; title: string; slug: string; summary: string; description: string; architecture: string;
  challenges: string; tags: string[]; imageUrl: string; liveUrl: string; repoUrl: string; published: boolean;
};

export function ProjectForm({ project: p }: { project?: ProjectValues }) {
  const [state, run, pending] = useActionState(saveProject, {});
  return (
    <form className="grid max-w-3xl gap-5" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => run(f)); }}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div><label className="label" htmlFor="title">Title</label><input className="field" id="title" name="title" required maxLength={150} defaultValue={p?.title} /></div>
      <div><label className="label" htmlFor="summary">Summary</label><textarea className="field" id="summary" name="summary" rows={2} required maxLength={300} defaultValue={p?.summary} /></div>
      <ImageField value={p?.imageUrl ?? ""} />
      <div><label className="label" htmlFor="tags">Tags, separated by commas</label><input className="field" id="tags" name="tags" placeholder="Logo, Branding, 3D" defaultValue={p?.tags.join(", ")} /></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="liveUrl">Live demo link</label><input className="field" id="liveUrl" name="liveUrl" type="url" defaultValue={p?.liveUrl} /></div>
        <div><label className="label" htmlFor="repoUrl">GitHub link</label><input className="field" id="repoUrl" name="repoUrl" type="url" defaultValue={p?.repoUrl} /></div>
      </div>
      {([["description", "Overview"], ["architecture", "Architecture notes"], ["challenges", "Challenges faced"]] as const).map(([name, label]) => (
        <div key={name}><label className="label" htmlFor={name}>{label} (Markdown)</label><textarea className="field" id={name} name={name} rows={6} defaultValue={p?.[name]} /></div>
      ))}
      <div><label className="label" htmlFor="slug">Slug</label><input className="field" id="slug" name="slug" maxLength={80} defaultValue={p?.slug} /><p className="mt-1 text-sm text-muted">Leave empty to make one from the title.</p></div>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="published" className="size-5 accent-ink" defaultChecked={p?.published ?? true} />Show on the public site</label>
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      <div className="flex gap-3"><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save project"}</button><Link href="/admin/projects" className="btn-line">Cancel</Link></div>
    </form>
  );
}
