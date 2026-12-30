"use client";
import Link from "next/link";
import { useRef } from "react";
import { ThemeToggle } from "./theme-toggle";

const links = [
  ["Services", "/#services"], ["Projects", "/#projects"], ["Timeline", "/#timeline"], ["Skills", "/#skills"],
  ["Blog", "/blog"], ["Resume", "/resume"], ["Contact", "/#contact"],
];

export function SiteNav({ name }: { name: string }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-paper">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="truncate font-bold">{name}</Link>
        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-6 pr-3 text-sm">
              {links.map(([label, href]) => (
                <li key={href}><Link href={href} className="py-3 hover:underline hover:underline-offset-4">{label}</Link></li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
          <button type="button" className="-mr-2.5 grid size-11 place-items-center md:hidden" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 6h16M2 14h16" /></svg>
          </button>
        </div>
      </div>

      {/* A native modal dialog traps focus and closes on Escape. */}
      <dialog ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] border-l border-line bg-paper text-ink backdrop:bg-black/50">
        <div className="flex h-full flex-col p-5">
          <button type="button" onClick={close} className="btn-line self-end">Close</button>
          <nav aria-label="Mobile" className="mt-6">
            <ul>
              {links.map(([label, href]) => (
                <li key={href} className="border-b border-line">
                  <Link href={href} onClick={close} className="block py-4 text-lg font-semibold">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
