import Image from "next/image";
import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_HREF, FIELDNOTES_URL, pages } from "@/data/site";

// The pages in three short groups, so the list can be read at a glance.
const GROUPS = [
  { t: "The system", hrefs: ["/how-it-works/", "/detect/", "/respond/"] },
  { t: "The case", hrefs: ["/problem/", "/market/", "/roadmap/"] },
  { t: "TRATA", hrefs: ["/team/", "/discovery/"] },
];
const link = "tap press flex items-center py-1.5 text-[15px] text-fg/75 transition-colors hover:text-fg";

export default function Footer() {
  return (
    <footer className="border-t border-fg/[0.08] bg-page text-fg">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div>
            {/* the logo leads home, as people expect */}
            <Link href="/" aria-label="TRATA home" className="press inline-block">
              <Image src="/brand/trata-logo.png" alt="TRATA" width={140} height={70} className="h-10 w-auto dark:brightness-0 dark:invert" />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-fg/55">
              Every second after impact matters. Detect. Respond in parallel. Care until handover.
            </p>
            <a href={CONTACT_HREF} className="tap press mt-4 inline-flex items-center text-[15px] font-medium text-link hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-9 sm:grid-cols-3">
            {GROUPS.map((g) => (
              <div key={g.t}>
                <p className="mb-1.5 text-sm text-fg/45">{g.t}</p>
                {pages
                  .filter((p) => g.hrefs.includes(p.href))
                  .map((p) => (
                    <Link key={p.href} href={p.href} className={link}>
                      {p.label}
                    </Link>
                  ))}
                {g.t === "TRATA" && (
                  <a href={FIELDNOTES_URL} target="_blank" rel="noopener noreferrer" className={link}>
                    Fieldnotes ↗
                  </a>
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-fg/[0.08] pt-6 text-sm text-fg/45 md:flex-row">
          <p>© {new Date().getFullYear()} TRATA · Stage 1: customer discovery in progress</p>
          <Link href="/sources/" className="tap press inline-flex items-center transition-colors hover:text-fg">
            Sources
          </Link>
        </div>
      </div>
    </footer>
  );
}
