"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function MobileMenu({
  links,
  extraLinks,
  extras,
}: {
  links: { href: string; label: string }[];
  extraLinks?: React.ReactNode;
  extras: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="rounded-full p-2 hover:bg-white/15"
      >
        <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full border-t border-white/15 bg-brand shadow-lg">
          <nav
            className="mx-auto flex max-w-6xl flex-col px-4 py-2"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-3 text-base font-medium hover:bg-white/15"
              >
                {l.label}
              </Link>
            ))}
            {extraLinks}
            <div className="mt-1 flex items-center gap-2 border-t border-white/15 px-1 pt-2">{extras}</div>
          </nav>
        </div>
      )}
    </div>
  );
}
