import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024;

/** Trust the file's first bytes, not its name or declared type. */
function detectMime(b: Uint8Array) {
  const text = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && text(1, 4) === "PNG") return "image/png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return Response.json({ error: "Not allowed." }, { status: 403 });
  if (!(await getAdmin())) return Response.json({ error: "Sign in again." }, { status: 401 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "The image is larger than 4 MB." }, { status: 413 });
  const data = new Uint8Array(await file.arrayBuffer());
  const mime = detectMime(data);
  if (!mime) return Response.json({ error: "Use a JPG, PNG or WebP image." }, { status: 415 });

  const image = await db.image.create({ data: { mime, data }, select: { id: true } });
  return Response.json({ url: `/api/images/${image.id}` });
}
