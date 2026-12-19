"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { FIELDNOTES_URL, pages as allPages } from "@/data/site";
import ModeToggle from "./ModeToggle";
import { ScrollProgress } from "./fx";

// the header's moving parts share one soft spring, like the glass controls on the walkthrough
const GLIDE = { type: "spring", stiffness: 190, damping: 28, mass: 1 } as const;
// where the menu button sits in the phone menu's box: the menu opens out of that point
const ORIGIN = "calc(100% - 2rem) 0%";

// Discovery is reached from the roadmap and the footer, so the header stays short.
const pages = allPages.filter((p) => !("header" in p && p.header === false));

export default function Nav() {
  const path = usePathname();
  const norm = path.endsWith("/") ? path : `${path}/`;
  // The menu belongs to the page it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const reduce = useReducedMotion();

  // Escape closes the phone menu, like any menu
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOn(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-2.5 text-fg sm:px-5">
      {/* While the phone menu is open the page behind is dimmed, so there is one place to look;
          a tap on the dimmed page closes the menu. It fades in with the menu and out faster.
          No blur here (phones). The shade is .menu-scrim: deeper in dark mode. */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            aria-hidden
            className="menu-scrim pointer-events-auto fixed inset-0 -z-10 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
            onClick={() => setOpenOn(null)}
          />
        )}
      </AnimatePresence>
      {/* a bar of glass that floats over the page, as on apple.com; it opens into the phone menu */}
      <div className={`glass-bar pointer-events-auto mx-auto max-w-6xl overflow-hidden transition-[border-radius] duration-300 ${open ? "glass-bar-open rounded-3xl" : "rounded-[26px]"}`}>
      <div className="flex h-12 items-center justify-between pl-5 pr-3">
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

        {/* layoutRoot: the header is fixed, so the pill is measured against it, not the scrolled page */}
        <motion.nav layoutRoot className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {pages.map((p) => {
            const active = norm === p.href;
            return (
              <Link
                key={p.href}
                href={p.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-3 py-1.5 text-xs transition-colors duration-300 ${
                  active ? "font-semibold text-black" : "text-fg/80 hover:bg-fg/[0.06] hover:text-fg active:bg-fg/[0.12]"
                }`}
              >
                {/* one orange pill for the whole header: it glides to the page being opened */}
                {active && (
                  <motion.span
                    layoutId={reduce ? undefined : "nav-pill"}
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-brand-orange"
                    transition={GLIDE}
                  />
                )}
                <span className="relative">{p.label}</span>
              </Link>
            );
          })}
          <a
            href={FIELDNOTES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 rounded-full bg-cta px-3 py-1 text-xs text-cta-ink transition-colors hover:bg-cta-hover"
          >
            Fieldnotes ↗
          </a>
          <ModeToggle className="ml-1" />
        </motion.nav>

        <div className="flex items-center gap-1 lg:hidden">
          <ModeToggle />
          <button
            type="button"
            className="press grid h-11 w-11 place-items-center rounded-full text-fg/80 transition-colors hover:text-fg"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenOn(open ? null : path)}
          >
            <svg viewBox="0 0 24 24" className={`h-[18px] w-[18px] ${open ? "menu-open" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              <path className="menu-line" d="M4 8h16" />
              <path className="menu-line" d="M4 16h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* The phone menu opens out of the button that was pressed: the bar grows downward while
          the list is uncovered in a circle spreading from the menu button, and it closes back
          into it. Nothing here is watched for visibility, so the clip cannot hide it for good. */}
      <AnimatePresence initial={false}>
      {open && (
        <motion.nav
          id="mobile-nav"
          key="mobile-nav"
          aria-label="Main"
          className="overflow-hidden lg:hidden"
          initial={reduce ? false : { height: 0 }}
          animate={{ height: "auto" }}
          exit={reduce ? { opacity: 0 } : { height: 0 }}
          transition={GLIDE}
        >
        <motion.div
          className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-fg/[0.08] px-5 pb-6 pt-2"
          initial={reduce ? false : { clipPath: `circle(0% at ${ORIGIN})`, opacity: 0.3 }}
          animate={{ clipPath: `circle(160% at ${ORIGIN})`, opacity: 1 }}
          exit={reduce ? undefined : { clipPath: `circle(0% at ${ORIGIN})`, opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <ul className="mx-auto max-w-6xl">
            {pages.map((p) => {
              const active = norm === p.href;
              return (
                <li key={p.href} className="border-b border-fg/[0.07]">
                  <Link
                    href={p.href}
                    aria-current={active ? "page" : undefined}
                    className={`press flex items-center gap-4 py-3.5 ${active ? "-mx-3 rounded-2xl bg-brand-orange px-3 text-black" : ""}`}
                  >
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
            className="mx-auto mt-5 flex min-h-12 max-w-6xl items-center justify-center rounded-full bg-cta px-6 text-[17px] text-cta-ink"
          >
            Open Fieldnotes ↗
          </a>
        </motion.div>
        </motion.nav>
      )}
      </AnimatePresence>
      </div>
      <ScrollProgress />
    </header>
  );
}
