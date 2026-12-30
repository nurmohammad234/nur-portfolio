import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const image = await db.image.findUnique({ where: { id: (await params).id } });
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(image.data, {
    headers: { "Content-Type": image.mime, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
