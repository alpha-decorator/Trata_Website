"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FIELDNOTES_URL, pages as allPages } from "@/data/site";
import ModeToggle from "./ModeToggle";
import { ScrollProgress } from "./fx";

// Discovery is reached from the roadmap and the footer, so the header stays short.
const pages = allPages.filter((p) => !("header" in p && p.header === false));

export default function Nav() {
  const path = usePathname();
  const norm = path.endsWith("/") ? path : `${path}/`;
  // The menu belongs to the page it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-fg/[0.08] text-fg backdrop-blur-xl backdrop-saturate-150 transition-colors ${open ? "bg-[var(--nav-solid)]" : "bg-[var(--nav)]"}`}>
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="TRATA home" className="shrink-0">
          <Image
            src="/brand/trata-logo.png"
            alt="TRATA"
            width={110}
            height={56}
            priority
            className="h-7 w-auto dark:brightness-0 dark:invert"
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {pages.map((p) => {
            const active = norm === p.href;
            return (
              <Link
                key={p.href}
                href={p.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  active ? "bg-brand-orange font-semibold text-black" : "text-fg/80 hover:bg-fg/[0.06] hover:text-fg"
                }`}
              >
                {p.label}
              </Link>
            );
          })}
          <a
            href={FIELDNOTES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 rounded-full bg-cta px-3 py-1 text-xs text-white transition-colors hover:bg-cta-hover"
          >
            Fieldnotes ↗
          </a>
          <ModeToggle className="ml-1" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <ModeToggle />
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full text-fg/80 transition-colors hover:text-fg"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenOn(open ? null : path)}
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="max-h-[calc(100dvh-3rem)] overflow-y-auto border-t border-fg/[0.08] px-5 pb-6 pt-2 lg:hidden">
          <ul className="mx-auto max-w-6xl">
            {pages.map((p, i) => {
              const active = norm === p.href;
              return (
                <li key={p.href} className="border-b border-fg/[0.07]">
                  <Link
                    href={p.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-4 py-3.5 ${active ? "-mx-3 rounded-2xl bg-brand-orange px-3 text-black" : ""}`}
                  >
                    <span className={`tabular w-6 text-xs font-medium ${active ? "text-black/60" : "text-fg/35"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 text-[1.35rem] font-semibold tracking-tight">{p.label}</span>
                    <span aria-hidden className={active ? "text-black/70" : "text-fg/30"}>
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <a
            href={FIELDNOTES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto mt-5 flex min-h-12 max-w-6xl items-center justify-center rounded-full bg-cta px-6 text-[17px] text-white"
          >
            Open Fieldnotes ↗
          </a>
        </nav>
      )}
      <ScrollProgress />
    </header>
  );
}
