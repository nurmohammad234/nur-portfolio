import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { ProjectList } from "@/components/project-list";
import { Typing } from "@/components/typing";
import { Wireframe } from "@/components/wireframe";
import { db } from "@/lib/db";
import { getRepos } from "@/lib/github";
import { formatDate, readingTime } from "@/lib/utils";

const kinds = { EXPERIENCE: "Experience", EDUCATION: "Education", CERTIFICATION: "Certification" };

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="wrap pt-24">
      <h2 id={`${id}-title`} className="mb-8 text-3xl sm:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

async function Repos({ username }: { username: string }) {
  const repos = await getRepos(username);
  const profileLink = <a className="link" href={`https://github.com/${username}`}>github.com/{username}</a>;
  if (!repos?.length) {
    return <p className="text-muted">{repos ? "No public repositories yet." : "GitHub isn't responding right now."} See {profileLink}.</p>;
  }
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {repos.map((repo) => (
          <li key={repo.id} className="border border-line hover:border-ink">
            <a href={repo.html_url} className="group flex h-full flex-col p-5">
              <span className="font-bold group-hover:underline group-hover:underline-offset-4">{repo.name}</span>
              <span className="mt-1 text-sm text-muted">{repo.description ?? "No description"}</span>
              <span className="mt-auto pt-4 text-sm text-muted">
                {[repo.language, `${repo.stargazers_count} ${repo.stargazers_count === 1 ? "star" : "stars"}`, `updated ${formatDate(new Date(repo.pushed_at))}`].filter(Boolean).join(", ")}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">Live from {profileLink}</p>
    </>
  );
}

export default async function Home() {
  const [profile, timeline, projects, skills, posts, items] = await Promise.all([
    db.profile.findUnique({ where: { id: 1 } }),
    db.timelineEntry.findMany({ orderBy: { order: "desc" } }),
    db.project.findMany({
      where: { published: true }, orderBy: { createdAt: "desc" },
      select: { slug: true, title: true, summary: true, tags: true, imageUrl: true },
    }),
    db.skill.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] }),
    db.post.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    db.sectionItem.findMany({ orderBy: { order: "asc" } }),
  ]);
  if (!profile) notFound();
  const [services, steps, testimonials, faqs] = (["SERVICE", "STEP", "TESTIMONIAL", "FAQ"] as const).map((kind) => items.filter((i) => i.kind === kind));
  const categories = [...new Set(skills.map((s) => s.category))];

  return (
    <>
      <section className="wrap grid items-center gap-8 pt-12 md:grid-cols-[1.25fr_1fr] md:pt-16">
        <div className="min-w-0">
          {profile.photoUrl && <img src={profile.photoUrl} alt={profile.name} className="mb-6 size-28 border border-line object-cover" />}
          <h1 className="text-[clamp(2rem,11.5vw,3rem)] [font-stretch:125%] [overflow-wrap:normal] sm:text-6xl lg:text-7xl">{profile.name}</h1>
          <p className="mt-5 min-h-[1.5em] text-xl sm:text-2xl"><Typing words={profile.typingWords.length ? profile.typingWords : [profile.title]} /></p>
          <p className="mt-6 max-w-[58ch] whitespace-pre-line leading-relaxed text-muted">{profile.bio}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className="btn">Contact me</a>
            <Link href="/resume" className="btn-line">View and download resume</Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm md:max-w-none"><Wireframe /></div>
      </section>

      {services.length > 0 && (
        <Section id="services" title="What I can do for you">
          <ul className="grid border-t border-ink sm:grid-cols-2 sm:gap-x-12">
            {services.map((s) => (
              <li key={s.id} className="border-b border-line py-7">
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-3 max-w-[48ch] leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="projects" title="Projects"><ProjectList projects={projects} /></Section>

      {steps.length > 0 && (
        <section id="process" aria-labelledby="process-title" className="mt-24 bg-ink py-20 text-paper">
          <div className="wrap">
            <h2 id="process-title" className="max-w-[18ch] text-3xl sm:text-4xl">We agree first, then I design</h2>
            <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {steps.map((step, i) => (
                <li key={step.id}>
                  <span aria-hidden="true" className="text-5xl font-bold [font-stretch:125%]">{i + 1}</span>
                  <h3 className="mt-4 text-xl">{step.title}</h3>
                  <p className="mt-2 leading-relaxed opacity-80">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <Section id="timeline" title="Experience and education">
        <ol className="border-l border-ink">
          {timeline.map((entry) => (
            <li key={entry.id} className="relative pb-2 pl-6 sm:pl-10">
              <span aria-hidden="true" className="absolute top-6 -left-[5px] size-[9px] bg-ink" />
              <details className="group border-b border-line">
                <summary className="flex list-none items-start gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold">{entry.title}</span>
                    <span className="mt-0.5 block text-muted">{[entry.org, kinds[entry.kind], entry.period].filter(Boolean).join(", ")}</span>
                  </span>
                  <svg viewBox="0 0 20 20" className="mt-1 size-5 shrink-0 transition-transform group-open:rotate-45" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M10 3v14M3 10h14" /></svg>
                </summary>
                <p className="max-w-[65ch] whitespace-pre-line pb-5 leading-relaxed">{entry.details || "No further details yet."}</p>
              </details>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="skills" title="Skills">
        <div className="grid gap-10 md:grid-cols-2">
          {categories.map((category) => (
            <div key={category}>
              <h3 className="mb-5 text-lg">{category}</h3>
              <ul className="grid gap-5">
                {skills.filter((s) => s.category === category).map((skill) => (
                  <li key={skill.id}>
                    <div className="flex justify-between gap-4"><span>{skill.name}</span><span className="tabular-nums text-muted">{skill.level}%</span></div>
                    <div className="mt-2 h-1.5 bg-line"><div className="h-full bg-ink print:border-t-4" style={{ width: `${skill.level}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {testimonials.length > 0 && (
        <Section id="testimonials" title="What clients say">
          <ul className="grid gap-8 md:grid-cols-2">
            {testimonials.map((t) => (
              <li key={t.id}>
                <figure className="flex h-full flex-col border border-line p-6">
                  <blockquote className="whitespace-pre-line text-lg leading-relaxed">{t.body}</blockquote>
                  <figcaption className="mt-auto pt-5 font-bold">{t.title}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="github" title="GitHub repositories">
        <Suspense fallback={<p className="text-muted">Loading repositories…</p>}><Repos username={profile.github} /></Suspense>
      </Section>

      <Section id="writing" title="Latest articles">
        <ul className="border-t border-line">
          {posts.map((post) => (
            <li key={post.id} className="border-b border-line">
              <Link href={`/blog/${post.slug}`} className="group grid gap-1 py-5 md:grid-cols-[1fr_auto] md:gap-6">
                <span className="text-lg font-bold group-hover:underline group-hover:underline-offset-4">{post.title}</span>
                <span className="text-sm text-muted">{formatDate(post.createdAt)}, {readingTime(post.content)} min read</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" className="btn-line mt-6">All articles</Link>
      </Section>

      {faqs.length > 0 && (
        <Section id="faq" title="Common questions">
          <dl className="border-t border-line">
            {faqs.map((f) => (
              <div key={f.id} className="grid gap-2 border-b border-line py-6 md:grid-cols-2 md:gap-10">
                <dt className="text-lg font-bold">{f.title}</dt>
                <dd className="max-w-[60ch] whitespace-pre-line leading-relaxed text-muted">{f.body}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section id="contact" title="Contact">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="max-w-[40ch] text-muted">Tell me what you need designed and what you have in mind.</p>
            <ul className="mt-6 grid gap-3">
              <li><a className="link" href={`mailto:${profile.email}`}>{profile.email}</a></li>
              {profile.whatsapp && <li><a className="link" href={`https://wa.me/${profile.whatsapp}`}>WhatsApp</a></li>}
              <li><a className="link" href={profile.linkedin}>LinkedIn</a></li>
              <li><a className="link" href={`https://github.com/${profile.github}`}>GitHub</a></li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
