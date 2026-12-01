import Link from "next/link";
import PageTrail from "@/components/PageTrail";
import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { BlurWords, Genie } from "./fx";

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
    <section className="relative overflow-hidden px-5 pb-16 pt-28 md:pb-24 md:pt-40">
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 left-1/2 h-[34rem] w-[56rem] -translate-x-1/2 rounded-full bg-brand-orange/[0.10] blur-[120px] hidden dark:block dark:bg-brand-orange/[0.06]"
        />
      )}
      <div className={`relative mx-auto grid max-w-6xl items-center gap-12 [&>*]:min-w-0 lg:gap-14 ${aside ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}>
        <Reveal>
          <Pill tag={tag} label={label} />
          <h1 className="headline mt-7 max-w-4xl text-[2.7rem] sm:mt-8 sm:text-6xl lg:text-7xl">
            {typeof title === "string" ? <BlurWords text={title} wordClass="text-gradient" /> : <span className="text-gradient">{title}</span>}
            {accent && (
              <>
                {" "}
                {typeof accent === "string" ? (
                  <BlurWords split={false} text={accent} wordClass="text-gradient-orange" delay={typeof title === "string" ? title.split(" ").length * 0.07 : 0.2} />
                ) : (
                  <span className="text-gradient-orange">{accent}</span>
                )}
              </>
            )}
          </h1>
          {lede && <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-fg/65 sm:mt-7 sm:text-lg md:text-xl">{lede}</p>}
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
      <h2 className="headline mt-4 text-[2rem] sm:text-4xl md:text-5xl">
        <span className="text-gradient">{title}</span>
      </h2>
      {lede && <p className={`mt-5 max-w-2xl text-lg leading-relaxed text-fg/60 ${center ? "mx-auto" : ""}`}>{lede}</p>}
    </Reveal>
  );
}

// ---------- buttons ----------

type Btn = { href: string; label: string; external?: boolean };

export function Button({ href, label, external, variant = "primary" }: Btn & { variant?: "primary" | "secondary" }) {
  // Apple's two buttons: a filled blue pill, and an outlined blue pill that fills on hover.
  const base =
    variant === "primary"
      ? "inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-[22px] py-2 text-[17px] text-white transition-colors hover:bg-cta-hover active:scale-[0.98]"
      : "inline-flex min-h-11 items-center justify-center rounded-full border border-link px-[22px] py-2 text-[17px] text-link transition-colors hover:border-cta hover:bg-cta hover:text-white active:scale-[0.98]";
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
    <section className="px-5 pb-20 pt-8 md:pb-32">
      <Genie className="hairline relative mx-auto max-w-6xl overflow-hidden rounded-[28px] px-6 py-11 text-center sm:rounded-[32px] sm:px-8 sm:py-12 md:py-14">
        <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 hidden h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-orange/[0.08] blur-[100px] dark:block" />
        <div className="relative">
          <p className="eyebrow text-accent">{eyebrow}</p>
          <h2 className="headline mx-auto mt-4 max-w-3xl text-3xl md:text-[2.6rem]">
            <span className="text-gradient">{title}</span>
          </h2>
          {lede && <p className="mx-auto mt-5 max-w-xl text-lg text-fg/65">{lede}</p>}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button {...primary} />
            {secondary && <Button variant="secondary" {...secondary} />}
          </div>
          <PageTrail />
        </div>
      </Genie>
    </section>
  );
}
