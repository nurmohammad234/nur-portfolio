"use client";
import { useActionState } from "react";
import { sendMessage } from "@/app/(site)/actions";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, {});
  if (state.ok) return <p role="status" className="border border-ink p-6 text-lg">Thanks. Your message has been sent.</p>;
  const v = state.values;

  return (
    <form action={action} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Name</label><input className="field" id="name" name="name" required maxLength={100} autoComplete="name" defaultValue={v?.name} /></div>
        <div><label className="label" htmlFor="email">Email</label><input className="field" id="email" name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v?.email} /></div>
      </div>
      <div><label className="label" htmlFor="subject">Subject</label><input className="field" id="subject" name="subject" required maxLength={150} defaultValue={v?.subject} /></div>
      <div><label className="label" htmlFor="body">Message</label><textarea className="field" id="body" name="body" rows={6} required minLength={10} maxLength={5000} defaultValue={v?.body} /></div>
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      <button className="btn justify-self-start" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
