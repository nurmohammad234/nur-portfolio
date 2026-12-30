import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const item = id === "new" ? undefined : await db.post.findUnique({ where: { id } });
  if (item === null) notFound();
  return (
    <>
      <h1 className="mb-6 text-3xl">{item ? "Edit post" : "Add post"}</h1>
      <PostForm post={item} />
    </>
  );
}
