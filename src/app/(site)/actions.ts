"use server";
import { z } from "zod";
import { getIpHash } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  subject: z.string().trim().min(1, "Enter a subject.").max(150),
  body: z.string().trim().min(10, "Write at least 10 characters.").max(5000),
});

type State = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function sendMessage(_: State, form: FormData): Promise<State> {
  if (form.get("website")) return { ok: true }; // honeypot: only bots fill this in
  const values = Object.fromEntries(["name", "email", "subject", "body"].map((k) => [k, String(form.get(k) ?? "")]));
  const parsed = schema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };

  const ipHash = await getIpHash();
  const recent = await db.message.count({ where: { ipHash, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
  if (recent >= 5) return { error: "You've sent several messages already. Try again in an hour.", values };

  await db.message.create({ data: { ...parsed.data, ipHash } });
  return { ok: true };
}
