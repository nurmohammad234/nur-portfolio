import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/project-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const item = id === "new" ? undefined : await db.project.findUnique({ where: { id } });
  if (item === null) notFound();
  return (
    <>
      <h1 className="mb-6 text-3xl">{item ? "Edit project" : "Add project"}</h1>
      <ProjectForm project={item} />
    </>
  );
}
