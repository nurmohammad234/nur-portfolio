import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { TrackView } from "@/components/track-view";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await db.profile.findUnique({ where: { id: 1 } });
  return (
    <>
      <a href="#main" className="no-print sr-only z-50 bg-ink p-3 text-paper focus:not-sr-only focus:fixed">Skip to content</a>
      <SiteNav name={profile?.name ?? "Portfolio"} />
      <main id="main">{children}</main>
      <footer className="no-print mt-24 border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-8 text-sm text-muted">
          <p>© {new Date().getFullYear()} {profile?.name}</p>
          <Link href="/admin" className="py-2 hover:text-ink">Admin</Link>
        </div>
      </footer>
      <TrackView />
    </>
  );
}
