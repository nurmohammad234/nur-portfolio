"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, getIpHash, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseTags, slugify } from "@/lib/utils";

export type FormState = { error?: string; saved?: number };

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (name: string, max: number) => text(max).min(1, `${name} is required.`);
const webUrl = text(500).refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "Links must start with http:// or https://");
const imageUrl = text(500).refine((v) => !v || /^(https?:\/\/\S+|\/api\/images\/\w+|\/portfolio-cover\.webp)$/i.test(v), "Upload an image or use a full link.");
const wholeNumber = z.coerce.number({ message: "Enter a number." }).int();

const read = (form: FormData) => Object.fromEntries([...form].filter(([key]) => !key.startsWith("$")));

async function save(work: () => Promise<unknown>): Promise<FormState> {
  try {
    await work();
  } catch (error) {
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    if ((error as { code?: string }).code === "P2002") return { error: "Another item already uses this slug. Choose a different one." };
    if ((error as { code?: string }).code === "P2025") return { error: "This item no longer exists." };
    throw error;
  }
  revalidatePath("/", "layout");
  return { saved: Date.now() };
}

// ---- Sign in

const DUMMY_HASH = "$2b$12$XZfuLaCRzkStulLJS0VgAOkrayHJO6dgY9D6LofX.2rEQpR/nJ2OS";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const ipHash = await getIpHash();
  const since = new Date(Date.now() - 15 * 60_000);
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: since } } });
  if ((await db.loginAttempt.count({ where: { ipHash } })) >= 5) return { error: "Too many attempts. Try again in 15 minutes." };

  const admin = await db.admin.findUnique({ where: { email: String(form.get("email") ?? "").trim().toLowerCase() } });
  const valid = await bcrypt.compare(String(form.get("password") ?? ""), admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !valid) {
    await db.loginAttempt.create({ data: { ipHash } });
    return { error: "The email or password is wrong." };
  }
  await db.loginAttempt.deleteMany({ where: { ipHash } });
  await createSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const { id } = await requireAdmin();
  const next = String(form.get("next") ?? "");
  if (next.length < 10) return { error: "Use at least 10 characters." };
  const admin = await db.admin.findUniqueOrThrow({ where: { id } });
  if (!(await bcrypt.compare(String(form.get("current") ?? ""), admin.passwordHash))) return { error: "The current password is wrong." };
  await db.admin.update({ where: { id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  await db.session.deleteMany({ where: { adminId: id } }); // signs out every other device
  await createSession(id);
  return { saved: Date.now() };
}

// ---- Content

const projectSchema = z.object({
  id: z.string(), title: required("Title", 150), slug: text(80), summary: required("Summary", 300),
  description: text(20000), architecture: text(20000), challenges: text(20000), tags: text(500),
  imageUrl, liveUrl: webUrl, repoUrl: webUrl, published: z.literal("on").optional(),
});

export async function saveProject(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const result = await save(async () => {
    const { id, ...d } = projectSchema.parse(read(form));
    const slug = slugify(d.slug || d.title);
    if (!slug) throw new z.ZodError([{ code: "custom", path: ["slug"], message: "Enter a slug with letters or numbers.", input: d.slug }]);
    const data = { ...d, slug, tags: parseTags(d.tags), published: !!d.published };
    await (id ? db.project.update({ where: { id }, data }) : db.project.create({ data }));
  });
  if (result.error) return result;
  redirect("/admin/projects");
}

const postSchema = z.object({
  id: z.string(), title: required("Title", 150), slug: text(80), excerpt: required("Excerpt", 300),
  content: required("Content", 100000), tags: text(500), published: z.literal("on").optional(),
});

export async function savePost(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const result = await save(async () => {
    const { id, ...d } = postSchema.parse(read(form));
    const slug = slugify(d.slug || d.title);
    if (!slug) throw new z.ZodError([{ code: "custom", path: ["slug"], message: "Enter a slug with letters or numbers.", input: d.slug }]);
    const data = { ...d, slug, tags: parseTags(d.tags), published: !!d.published };
    await (id ? db.post.update({ where: { id }, data }) : db.post.create({ data }));
  });
  if (result.error) return result;
  redirect("/admin/posts");
}

const skillSchema = z.object({
  id: z.string(), name: required("Name", 80), category: required("Category", 80),
  level: wholeNumber.min(0).max(100, "Level goes from 0 to 100."), order: wholeNumber,
});

export async function saveSkill(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return save(async () => {
    const { id, ...data } = skillSchema.parse(read(form));
    await (id ? db.skill.update({ where: { id }, data }) : db.skill.create({ data }));
  });
}

const timelineSchema = z.object({
  id: z.string(), kind: z.enum(["EXPERIENCE", "EDUCATION", "CERTIFICATION"]), title: required("Title", 150),
  org: text(150), period: text(80), details: text(3000), order: wholeNumber,
});

export async function saveTimeline(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return save(async () => {
    const { id, ...data } = timelineSchema.parse(read(form));
    await (id ? db.timelineEntry.update({ where: { id }, data }) : db.timelineEntry.create({ data }));
  });
}

const profileSchema = z.object({
  name: required("Name", 100), title: required("Title", 100), typingWords: text(300), bio: required("Bio", 3000),
  email: z.string().trim().email("Enter a valid email address."), location: text(100),
  photoUrl: imageUrl,
  whatsapp: text(20).transform((v) => v.replace(/[\s()+-]/g, "")).refine((v) => /^(\d{8,15})?$/.test(v), "Enter the WhatsApp number with country code, digits only."),
  github: text(39).regex(/^[a-z\d-]*$/i, "Enter only the GitHub username."), linkedin: webUrl,
});

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return save(async () => {
    const d = profileSchema.parse(read(form));
    await db.profile.update({ where: { id: 1 }, data: { ...d, typingWords: parseTags(d.typingWords) } });
  });
}

const sectionSchema = z.object({
  id: z.string(), kind: z.enum(["SERVICE", "STEP", "TESTIMONIAL", "FAQ"]),
  title: required("Title", 150), body: text(1500), order: wholeNumber,
});

export async function saveSection(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  return save(async () => {
    const { id, ...data } = sectionSchema.parse(read(form));
    await (id ? db.sectionItem.update({ where: { id }, data }) : db.sectionItem.create({ data }));
  });
}

// ---- Delete and inbox

export async function remove(kind: "project" | "post" | "skill" | "timeline" | "section" | "message", id: string) {
  await requireAdmin();
  const where = { id: String(id) };
  switch (kind) {
    case "project": await db.project.deleteMany({ where }); break;
    case "post": await db.post.deleteMany({ where }); break;
    case "skill": await db.skill.deleteMany({ where }); break;
    case "timeline": await db.timelineEntry.deleteMany({ where }); break;
    case "section": await db.sectionItem.deleteMany({ where }); break;
    case "message": await db.message.deleteMany({ where }); break;
  }
  revalidatePath("/", "layout");
}

export async function setRead(id: string, isRead: boolean) {
  await requireAdmin();
  await db.message.updateMany({ where: { id: String(id) }, data: { read: !!isRead } });
  revalidatePath("/admin", "layout");
}
