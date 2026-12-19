import Image from "next/image";
import Link from "next/link";
import { FIELDNOTES_URL, pages } from "@/data/site";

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
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-0 text-sm sm:grid-cols-3">
            {pages.map((p) => (
              <Link key={p.href} href={p.href} className="tap press flex items-center py-1.5 text-fg/60 transition-colors hover:text-fg">
                {p.label}
              </Link>
            ))}
            <a href={FIELDNOTES_URL} target="_blank" rel="noopener noreferrer" className="tap press flex items-center py-1.5 text-fg/60 transition-colors hover:text-fg">
              Fieldnotes ↗
            </a>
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
