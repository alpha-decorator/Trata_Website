import Link from "next/link";
import Reveal from "@/components/Reveal";
import HowItWorks from "@/components/HowItWorks";
import HeroConsole from "@/components/HeroConsole";
import { FIELDNOTES_URL, headlineStats, stages, statsSource } from "@/data/site";

// Home: formal and calm. Near-black, one warm accent, a product-style console in the hero.

const PILLAR_ICONS = [
  // detect: a sensor pulse
  <svg key="d" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 12h4l2-5 4 10 2-5h6" />
  </svg>,
  // respond: branching paths
  <svg key="r" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="5" cy="12" r="2" />
    <path d="M7 12h4m0 0c3 0 4-5 7-5m-7 5c3 0 4 5 7 5" />
    <circle cx="19" cy="7" r="1.6" />
    <circle cx="19" cy="17" r="1.6" />
  </svg>,
  // care: a shield with a heart line
  <svg key="c" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
    <path d="M8.5 12.5h2l1-2 1.5 4 1-2h1.5" />
  </svg>,
];

export default function Home() {
  return (
    <div className="tone tone-home">
      {/* HERO */}
      <section className="relative overflow-hidden px-5 pb-24 pt-32 md:pb-32 md:pt-40">
        <div aria-hidden className="grid-fade pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-brand-orange/[0.12] blur-[120px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <Link
              href="/discovery/"
              className="group inline-flex items-center gap-2 rounded-full border border-fg/10 bg-fg/[0.04] py-1 pl-1 pr-3 text-[13px] text-fg/70 transition-colors hover:border-fg/20 hover:text-fg"
            >
              <span className="rounded-full bg-brand-orange/15 px-2 py-0.5 text-[11px] font-semibold text-accent">Stage 1</span>
              Customer discovery in progress
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>

            <h1 className="headline mt-8 text-5xl sm:text-6xl lg:text-7xl">
              <span className="text-gradient">Every second after impact</span> <span className="text-gradient-orange">matters.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-fg/60 md:text-xl">
              TRATA detects a vehicle crash on its own and starts help at once: a live location link to the ambulance,
              the nearest cab driver and family, then help moving in parallel.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/how-it-works/"
                className="rounded-full bg-fg px-6 py-3 text-[15px] font-semibold text-page shadow-[var(--shadow-cta)] transition-colors hover:opacity-90"
              >
                See how it works
              </Link>
              <Link href="/problem/" className="rounded-full px-5 py-3 text-[15px] font-medium text-fg/75 transition-colors hover:text-fg">
                Why it matters →
              </Link>
            </div>

            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-fg/10 pt-6">
              {[
                ["Detect", "on the vehicle"],
                ["Respond", "in parallel"],
                ["Care", "until handover"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm font-semibold text-fg">{k}</dt>
                  <dd className="mt-1 text-[13px] text-fg/45">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.15}>
            <HeroConsole />
          </Reveal>
        </div>
      </section>

      {/* NUMBERS */}
      <section className="border-t border-fg/[0.07] px-5 py-24 md:py-32">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="eyebrow text-accent">The problem · India, 2023</p>
            <h2 className="headline mt-4 text-4xl md:text-5xl">
              <span className="text-gradient">A crash is not the same as a rescue.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-fg/55">
              Help still depends on someone noticing, calling and finding the spot.
            </p>
            <Link href="/problem/" className="mt-8 inline-block text-sm font-medium text-fg/80 hover:text-fg">
              Read the problem →
            </Link>
          </Reveal>

          <div>
            <dl className="divide-y divide-fg/[0.07] border-y border-fg/[0.07]">
              {headlineStats.map((s, i) => (
                <Reveal key={s.label} delay={i * 0.08} className="grid items-baseline gap-2 py-7 sm:grid-cols-[1fr_1.2fr] sm:gap-8">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="headline tabular text-5xl md:text-6xl">
                    <span className={i === 2 ? "text-gradient-orange" : "text-gradient"}>{s.value}</span>
                  </dd>
                  <dd className="text-fg/55">{s.label}</dd>
                </Reveal>
              ))}
            </dl>
            <p className="mt-4 text-xs text-fg/35">Source: {statsSource}</p>
          </div>
        </div>
      </section>

      {/* THE SYSTEM */}
      <section className="border-t border-fg/[0.07] px-5 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-accent">The system</p>
            <h2 className="headline mt-4 text-4xl md:text-5xl">
              <span className="text-gradient">One system, three stages.</span>
            </h2>
            <p className="mt-5 text-lg text-fg/55">Watch it end to end. Pause at any step.</p>
          </Reveal>

          <Reveal className="mt-14">
            <HowItWorks />
          </Reveal>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {stages.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <Link
                  href={s.href}
                  className="hairline group flex h-full flex-col rounded-3xl p-7 transition-all hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(243,146,0,0.45)]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-orange/10 text-accent ring-1 ring-brand-orange/20">
                    {PILLAR_ICONS[i]}
                  </span>
                  <h3 className="mt-6 text-xl font-semibold tracking-tight">{s.name}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fg/55">{s.line}</p>
                  <span className="mt-6 flex items-center justify-between border-t border-fg/[0.07] pt-4 text-xs text-fg/40">
                    {s.status}
                    <span className="text-fg/60 transition-transform group-hover:translate-x-1 group-hover:text-accent">→</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="px-5 pb-28 pt-8 md:pb-36">
        <Reveal className="hairline relative mx-auto max-w-6xl overflow-hidden rounded-[36px] px-8 py-20 text-center md:py-24">
          <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-brand-orange/20 blur-[100px]" />
          <div aria-hidden className="grid-fade pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <p className="eyebrow text-accent">Where we are now</p>
            <h2 className="headline mx-auto mt-4 max-w-3xl text-4xl md:text-5xl">
              <span className="text-gradient">We listen before we build.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-fg/55">
              Every customer interview goes into Fieldnotes, the analysis site we built for our own discovery.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <a
                href={FIELDNOTES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-fg px-6 py-3 text-[15px] font-semibold text-page transition-colors hover:opacity-90"
              >
                Open Fieldnotes ↗
              </a>
              <Link
                href="/roadmap/"
                className="rounded-full border border-fg/15 px-6 py-3 text-[15px] font-medium text-fg/80 transition-colors hover:border-fg/30 hover:text-fg"
              >
                See the roadmap
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
