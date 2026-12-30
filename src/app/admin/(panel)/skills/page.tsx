import { DeleteButton } from "@/components/admin/delete-button";
import { type FieldDef, SimpleForm } from "@/components/admin/simple-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveSkill } from "../../actions";

const fields = (s?: { name: string; category: string; level: number; order: number }): FieldDef[] => [
  { name: "name", label: "Skill", value: s?.name, required: true },
  { name: "category", label: "Category", value: s?.category, required: true },
  { name: "level", label: "Proficiency, 0 to 100", type: "number", min: 0, max: 100, value: s?.level ?? 50, required: true },
  { name: "order", label: "Order", type: "number", value: s?.order ?? 0, hint: "Lower numbers come first.", required: true },
];

export default async function SkillsPage() {
  await requireAdmin();
  const skills = await db.skill.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] });
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl">Skills</h1>
      {skills.map((s) => (
        <details key={s.id} className="border-t border-line last-of-type:border-b">
          <summary className="min-h-11 py-3"><span className="font-bold">{s.name}</span> <span className="text-muted">{s.category}, {s.level}%</span></summary>
          <div className="pb-6 pt-2"><SimpleForm formKey={s.id} id={s.id} fields={fields(s)} submit="Save skill" action={saveSkill} /><div className="mt-3"><DeleteButton kind="skill" id={s.id} name={s.name} /></div></div>
        </details>
      ))}
      <h2 className="mb-5 mt-12 text-xl">Add a skill</h2>
      <SimpleForm formKey="new" fields={fields()} submit="Add skill" action={saveSkill} resetOnSave />
    </div>
  );
}
