import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-5">
      <h1 className="text-4xl">This page doesn't exist</h1>
      <p className="text-muted">The link may be old, or the page was removed.</p>
      <Link href="/" className="btn">Go to the home page</Link>
    </main>
  );
}
