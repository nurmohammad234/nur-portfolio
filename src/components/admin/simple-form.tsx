"use client";
import { startTransition, useActionState, useRef } from "react";
import type { FormState } from "@/app/admin/actions";
import { ImageField } from "./image-field";

export type FieldDef = {
  name: string; label: string; value?: string | number; type?: "text" | "number" | "email" | "url" | "password" | "textarea" | "select" | "image";
  options?: [string, string][]; hint?: string; wide?: boolean; required?: boolean; min?: number; max?: number; autoComplete?: string;
};

type Props = {
  id?: string; formKey: string; fields: FieldDef[]; submit: string; resetOnSave?: boolean;
  action: (state: FormState, form: FormData) => Promise<FormState>;
};

export function SimpleForm({ id = "", formKey, fields, submit, resetOnSave, action }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, run, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const next = await action(prev, form);
    if (next.saved && resetOnSave) ref.current?.reset();
    return next;
  }, {});

  // Submitting by hand keeps what was typed when the server returns an error.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => run(form));
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={id} />
      {fields.map((f) => {
        if (f.type === "image") return <div key={f.name} className="sm:col-span-2"><ImageField name={f.name} label={f.label} value={String(f.value ?? "")} /></div>;
        const props = { id: `${formKey}-${f.name}`, name: f.name, className: "field", defaultValue: f.value ?? "", required: f.required };
        return (
          <div key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
            <label className="label" htmlFor={props.id}>{f.label}</label>
            {f.type === "textarea" ? <textarea {...props} rows={4} />
              : f.type === "select" ? <select {...props}>{f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              : <input {...props} type={f.type ?? "text"} min={f.min} max={f.max} autoComplete={f.autoComplete} />}
            {f.hint && <p className="mt-1 text-sm text-muted">{f.hint}</p>}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="btn" disabled={pending}>{pending ? "Saving…" : submit}</button>
        {state.error && <p role="alert" className="text-danger">{state.error}</p>}
        {state.saved && !pending && <p role="status">Saved</p>}
      </div>
    </form>
  );
}
