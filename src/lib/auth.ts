import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 7;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function createSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.session.create({
    data: { tokenHash: sha256(token), adminId, expiresAt: new Date(Date.now() + MAX_AGE * 1000) },
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function getAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { admin: { select: { id: true, email: true } } },
  });
  return session && session.expiresAt > new Date() ? session.admin : null;
}

/** Called by every admin page and every admin action, not only by the layout. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  store.delete(COOKIE);
}

/** Raw IP addresses are never stored. */
export async function getIpHash() {
  const h = await headers();
  return sha256(h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local");
}
