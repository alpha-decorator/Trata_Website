"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pages } from "@/data/site";

// The reading order of the site: Home first, then the pages in `site.ts`.
const ORDER = [{ href: "/", label: "Home" }, ...pages];

// Back and forward links at the foot of a page, following that order.
export default function PageTrail() {
  const path = usePathname() || "/";
  const here = path.endsWith("/") ? path : path + "/";
  const i = ORDER.findIndex((p) => p.href === here);
  if (i < 0) return null;
  const prev = ORDER[i - 1];
  const next = ORDER[i + 1] ?? ORDER[0]; // after the last page, forward leads back to the start
  if (!prev && !next) return null;
  return (
    <nav aria-label="Previous and next page" className="mt-10 flex items-stretch justify-between gap-3 border-t border-fg/[0.08] pt-6 text-left">
      {prev ? (
        <Link href={prev.href} className="press group flex min-w-0 flex-col">
          <span className="text-sm text-fg/50">Previous</span>
          <span className="mt-1 truncate text-[15px] font-medium text-link group-hover:underline sm:text-[17px]">‹ {prev.label}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} className="press group flex min-w-0 flex-col items-end text-right">
          <span className="text-sm text-fg/50">Next</span>
          <span className="mt-1 truncate text-[15px] font-medium text-link group-hover:underline sm:text-[17px]">{next.label} ›</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
