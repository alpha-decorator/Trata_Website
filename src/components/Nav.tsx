"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FIELDNOTES_URL, pages as allPages } from "@/data/site";
import ModeToggle from "./ModeToggle";

// Discovery is reached from the roadmap and the footer, so the header stays short.
const pages = allPages.filter((p) => !("header" in p && p.header === false));

export default function Nav() {
  const path = usePathname();
  const norm = path.endsWith("/") ? path : `${path}/`;
  // The menu belongs to the page it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-fg/10 bg-page/70 text-fg backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="TRATA home" className="shrink-0">
          <Image
            src="/brand/trata-logo.png"
            alt="TRATA"
            width={110}
            height={56}
            priority
            className="h-8 w-auto dark:brightness-0 dark:invert"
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
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? "bg-fg/[0.08] text-fg" : "text-fg/70 hover:text-fg"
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
            className="ml-2 rounded-full border border-fg/25 px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-fg hover:text-page"
          >
            Fieldnotes ↗
          </a>
          <ModeToggle className="ml-2" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <ModeToggle />
          <button
          type="button"
          className="lg:hidden rounded-full px-3 py-1.5 text-sm font-medium"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpenOn(open ? null : path)}
        >
          {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-current/10 px-5 pb-5 lg:hidden">
          <ul className="mx-auto max-w-6xl">
            {pages.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className={`block py-3 text-2xl font-semibold tracking-tight ${
                    norm === p.href ? "text-brand-orange" : ""
                  }`}
                >
                  {p.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={FIELDNOTES_URL} target="_blank" rel="noopener noreferrer" className="block py-3 text-2xl font-semibold tracking-tight">
                Fieldnotes ↗
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
