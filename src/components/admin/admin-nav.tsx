"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["Overview", "/admin"], ["Projects", "/admin/projects"], ["Posts", "/admin/posts"], ["Skills", "/admin/skills"], ["Timeline", "/admin/timeline"], ["Sections", "/admin/sections"], ["Inbox", "/admin/messages"], ["Settings", "/admin/settings"]];

export function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-wrap gap-1 lg:flex-col">
        {links.map(([label, href]) => {
          const current = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={current ? "page" : undefined} className="flex min-h-11 items-center justify-between gap-2 px-3 text-sm hover:bg-panel aria-[current=page]:bg-ink aria-[current=page]:text-paper">
                {label}{label === "Inbox" && unread > 0 && <span className="tabular-nums" aria-label={`${unread} unread`}>{unread}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
