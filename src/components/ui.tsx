import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "./Reveal";

/*
  The shared TRATA frame. Every page keeps its own tone (.tone-* in globals.css), but uses the
  same hero, section headers, buttons and closing panel, so the whole site reads as one company.
  Colours come from the mode tokens (page, fg, accent), so light and dark both work.
*/

// ---------- hero ----------

export function PageHero({
  tag,
  label,
  title,
  accent,
  lede,
  aside,
  children,
  glow = true,
}: {
  tag: string;
  label: string;
  title: ReactNode;
  accent?: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  glow?: boolean;
}) {
  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-32 md:pb-24 md:pt-40">
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 left-1/2 h-[34rem] w-[56rem] -translate-x-1/2 rounded-full bg-brand-orange/[0.10] blur-[120px] dark:bg-brand-orange/[0.12]"
        />
      )}
      <div className={`relative mx-auto grid max-w-6xl items-center gap-14 ${aside ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}>
        <Reveal>
          <Pill tag={tag} label={label} />
          <h1 className="headline mt-8 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">
            <span className="text-gradient">{title}</span>
            {accent && (
              <>
                {" "}
                <span className="text-gradient-orange">{accent}</span>
              </>
            )}
          </h1>
          {lede && <p className="mt-7 max-w-2xl text-lg leading-relaxed text-fg/65 md:text-xl">{lede}</p>}
          {children}
        </Reveal>
        {aside && <Reveal delay={0.12}>{aside}</Reveal>}
      </div>
    </section>
  );
}

export function Pill({ tag, label }: { tag: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-fg/[0.04] py-1 pl-1 pr-3 text-[13px] text-fg/75 backdrop-blur">
      <span className="rounded-full bg-brand-orange/15 px-2 py-0.5 text-[11px] font-semibold text-accent">{tag}</span>
      <span>{label}</span>
    </span>
  );
}

// ---------- section header ----------

export function SectionHeader({
  eyebrow,
  title,
  lede,
  center = false,
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <p className="eyebrow text-accent">{eyebrow}</p>
      <h2 className="headline mt-4 text-4xl md:text-5xl">
        <span className="text-gradient">{title}</span>
      </h2>
      {lede && <p className={`mt-5 max-w-2xl text-lg leading-relaxed text-fg/60 ${center ? "mx-auto" : ""}`}>{lede}</p>}
    </Reveal>
  );
}

// ---------- buttons ----------

type Btn = { href: string; label: string; external?: boolean };

export function Button({ href, label, external, variant = "primary" }: Btn & { variant?: "primary" | "secondary" }) {
  const cls =
    variant === "primary"
      ? "bg-fg text-page shadow-[var(--shadow-cta)] hover:opacity-90"
      : "border border-fg/15 bg-fg/[0.03] text-fg/85 hover:border-fg/30 hover:text-fg";
  const base = `inline-flex items-center rounded-full px-6 py-3 text-[15px] font-semibold transition ${cls}`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={base}>
      {label}
    </a>
  ) : (
    <Link href={href} className={base}>
      {label}
    </Link>
  );
}

// ---------- closing panel, the same on every page ----------

export function NextPanel({
  eyebrow = "Next",
  title,
  lede,
  primary,
  secondary,
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  primary: Btn;
  secondary?: Btn;
}) {
  return (
    <section className="px-5 pb-28 pt-8 md:pb-32">
      <Reveal className="hairline relative mx-auto max-w-6xl overflow-hidden rounded-[36px] px-8 py-16 text-center md:py-20">
        <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-orange/20 blur-[100px]" />
        <div className="relative">
          <p className="eyebrow text-accent">{eyebrow}</p>
          <h2 className="headline mx-auto mt-4 max-w-3xl text-3xl md:text-5xl">
            <span className="text-gradient">{title}</span>
          </h2>
          {lede && <p className="mx-auto mt-5 max-w-xl text-lg text-fg/60">{lede}</p>}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button {...primary} />
            {secondary && <Button variant="secondary" {...secondary} />}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
