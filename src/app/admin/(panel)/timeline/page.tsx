import { DeleteButton } from "@/components/admin/delete-button";
import { type FieldDef, SimpleForm } from "@/components/admin/simple-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveTimeline } from "../../actions";

const fields = (e?: { kind: string; title: string; org: string; period: string; details: string; order: number }): FieldDef[] => [
  { name: "title", label: "Title", value: e?.title, required: true },
  { name: "org", label: "Institute or company", value: e?.org },
  { name: "kind", label: "Type", type: "select", value: e?.kind ?? "EXPERIENCE", options: [["EXPERIENCE", "Experience"], ["EDUCATION", "Education"], ["CERTIFICATION", "Certification"]] },
  { name: "period", label: "Period", value: e?.period, hint: "For example: 2021 to 2023" },
  { name: "details", label: "Details", type: "textarea", value: e?.details, wide: true },
  { name: "order", label: "Order", type: "number", value: e?.order ?? 50, hint: "Higher numbers come first, so give the newest entry the highest.", required: true },
];

export default async function TimelinePage() {
  await requireAdmin();
  const entries = await db.timelineEntry.findMany({ orderBy: { order: "desc" } });
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl">Timeline</h1>
      {entries.map((e) => (
        <details key={e.id} className="border-t border-line last-of-type:border-b">
          <summary className="min-h-11 py-3"><span className="font-bold">{e.title}</span> <span className="text-muted">{[e.org, e.period].filter(Boolean).join(", ")}</span></summary>
          <div className="pb-6 pt-2"><SimpleForm formKey={e.id} id={e.id} fields={fields(e)} submit="Save entry" action={saveTimeline} /><div className="mt-3"><DeleteButton kind="timeline" id={e.id} name={e.title} /></div></div>
        </details>
      ))}
      <h2 className="mb-5 mt-12 text-xl">Add an entry</h2>
      <SimpleForm formKey="new" fields={fields()} submit="Add entry" action={saveTimeline} resetOnSave />
    </div>
  );
}
