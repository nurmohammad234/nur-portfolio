import { DeleteButton } from "@/components/admin/delete-button";
import { type FieldDef, SimpleForm } from "@/components/admin/simple-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveSection } from "../../actions";

const kinds: [string, string][] = [["SERVICE", "Service"], ["STEP", "Process step"], ["TESTIMONIAL", "Client review"], ["FAQ", "Question"]];

const fields = (i?: { kind: string; title: string; body: string; order: number }): FieldDef[] => [
  { name: "kind", label: "Section", type: "select", value: i?.kind ?? "SERVICE", options: kinds },
  { name: "order", label: "Order", type: "number", value: i?.order ?? 10, hint: "Lower numbers come first.", required: true },
  { name: "title", label: "Title, question or client name", value: i?.title, required: true, wide: true },
  { name: "body", label: "Text", type: "textarea", value: i?.body, wide: true },
];

export default async function SectionsPage() {
  await requireAdmin();
  const items = await db.sectionItem.findMany({ orderBy: { order: "asc" } });
  return (
    <div className="max-w-3xl">
      <h1 className="mb-3 text-3xl">Sections</h1>
      <p className="mb-8 text-muted">A section with no items is hidden on the home page. Only add reviews that real clients gave you.</p>
      {kinds.map(([kind, label]) => (
        <section key={kind} className="mb-10">
          <h2 className="mb-3 text-xl">{label}s</h2>
          {!items.some((i) => i.kind === kind) && <p className="text-muted">None yet, so this section is hidden.</p>}
          {items.filter((i) => i.kind === kind).map((i) => (
            <details key={i.id} className="border-t border-line last-of-type:border-b">
              <summary className="min-h-11 py-3 font-bold">{i.title}</summary>
              <div className="pb-6 pt-2"><SimpleForm formKey={i.id} id={i.id} fields={fields(i)} submit="Save" action={saveSection} /><div className="mt-3"><DeleteButton kind="section" id={i.id} name={i.title} /></div></div>
            </details>
          ))}
        </section>
      ))}
      <h2 className="mb-5 mt-12 text-xl">Add an item</h2>
      <SimpleForm formKey="new" fields={fields()} submit="Add item" action={saveSection} resetOnSave />
    </div>
  );
}
