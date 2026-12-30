"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Counts each page once per browser tab session. */
export function TrackView() {
  const path = usePathname();
  useEffect(() => {
    const key = `viewed:${path}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    fetch("/api/views", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path }) }).catch(() => {});
  }, [path]);
  return null;
}
