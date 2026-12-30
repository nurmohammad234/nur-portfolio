import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Markdown } from "@/components/markdown";
import { db } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

const getProject = cache(async (params: Props["params"]) =>
  db.project.findFirst({ where: { slug: decodeURIComponent((await params).slug), published: true } }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject(params);
  return { title: project?.title, description: project?.summary };
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject(params);
  if (!project) notFound();
  const sections = [
    ["Overview", project.description], ["Architecture", project.architecture], ["Challenges", project.challenges],
  ].filter(([, body]) => body);

  return (
    <article className="wrap pt-10">
      <Link href="/#projects" className="link inline-block py-2 text-sm">Back to projects</Link>
      <h1 className="mt-6 max-w-[20ch] text-4xl sm:text-5xl">{project.title}</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-muted">{project.summary}</p>
      <div className="mt-5 flex flex-wrap gap-1.5">{project.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
      {(project.liveUrl || project.repoUrl) && (
        <div className="mt-7 flex flex-wrap gap-3">
          {project.liveUrl && <a className="btn" href={project.liveUrl}>Live demo</a>}
          {project.repoUrl && <a className="btn-line" href={project.repoUrl}>GitHub repository</a>}
        </div>
      )}
      {project.imageUrl && <img src={project.imageUrl} alt={`Preview of ${project.title}`} className="mt-10 w-full border border-line" />}
      {sections.map(([title, body]) => (
        <section key={title} className="mt-12 grid gap-4 border-t border-line pt-6 md:grid-cols-[14rem_1fr]">
          <h2 className="text-xl">{title}</h2>
          <div className="min-w-0 max-w-[68ch]"><Markdown>{body}</Markdown></div>
        </section>
      ))}
    </article>
  );
}
