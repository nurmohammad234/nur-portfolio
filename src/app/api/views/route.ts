import { db } from "@/lib/db";

const BOT = /bot|crawl|spider|slurp|preview|headlesschrome\/.*lighthouse/i;

export async function POST(request: Request) {
  if (BOT.test(request.headers.get("user-agent") ?? "bot")) return new Response(null, { status: 204 });
  const body = await request.json().catch(() => null);
  if (typeof body?.path !== "string") return new Response(null, { status: 400 });

  // Only real, published pages are counted, so the table can't be filled with made-up paths.
  let path: string;
  try { path = decodeURIComponent(body.path); } catch { return new Response(null, { status: 400 }); }
  const [, section, slug, extra] = path.split("/");
  let known = ["/", "/blog", "/resume"].includes(path);
  if (!known && slug && extra === undefined) {
    const args = { where: { slug, published: true }, data: { views: { increment: 1 } } };
    if (section === "projects") known = (await db.project.updateMany(args)).count > 0;
    if (section === "blog") known = (await db.post.updateMany(args)).count > 0;
  }
  if (!known) return new Response(null, { status: 404 });

  const day = new Date(new Date().toISOString().slice(0, 10));
  await db.pageView.upsert({
    where: { path_day: { path, day } },
    create: { path, day, count: 1 },
    update: { count: { increment: 1 } },
  });
  return new Response(null, { status: 204 });
}
