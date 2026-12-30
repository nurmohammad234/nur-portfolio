"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="grid gap-5">
      <div><label className="label" htmlFor="email">Email</label><input className="field" id="email" name="email" type="email" required autoComplete="username" /></div>
      <div><label className="label" htmlFor="password">Password</label><input className="field" id="password" name="password" type="password" required autoComplete="current-password" /></div>
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
