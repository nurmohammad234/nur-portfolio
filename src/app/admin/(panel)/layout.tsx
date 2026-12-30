import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const unread = await db.message.count({ where: { read: false } });
  return (
    <>
      <header className="border-b border-line">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 px-5 sm:px-8">
          <Link href="/" className="font-bold">View site</Link>
          <div className="flex items-center gap-2"><ThemeToggle /><form action={logout}><button className="btn-line">Sign out</button></form></div>
        </div>
      </header>
      <div className="grid gap-8 px-5 py-6 sm:px-8 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <AdminNav unread={unread} />
        <main className="min-w-0">{children}</main>
      </div>
    </>
  );
}
