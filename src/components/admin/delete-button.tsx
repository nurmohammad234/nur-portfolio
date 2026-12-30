"use client";
import { useState, useTransition } from "react";
import { remove } from "@/app/admin/actions";

export function DeleteButton({ kind, id, name }: { kind: Parameters<typeof remove>[0]; id: string; name: string }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const style = "min-h-11 px-3 text-sm font-semibold";
  if (!asking) return <button type="button" className={`${style} text-danger`} aria-label={`Delete ${name}`} onClick={() => setAsking(true)}>Delete</button>;
  return (
    <span className="inline-flex items-center">
      <button type="button" className={`${style} bg-danger text-paper`} disabled={pending} onClick={() => start(() => remove(kind, id))}>{pending ? "Deleting…" : "Delete for good"}</button>
      <button type="button" className={style} onClick={() => setAsking(false)}>Keep</button>
    </span>
  );
}
