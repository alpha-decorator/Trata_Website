import Link from "next/link";
import Reveal from "@/components/Reveal";
import HeroConsole from "@/components/HeroConsole";
import Intro from "@/components/Intro";
import Recognition from "@/components/Recognition";
import { Hyperspace, Roll3D, Tilt } from "@/components/fx";
import { RiseWords, Stage3D } from "@/components/motion-extras";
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
      <Intro />
      {/* HERO */}
      <section className="relative overflow-hidden px-5 pb-24 pt-32 md:pb-32 md:pt-40">
        <div aria-hidden className="grid-fade pointer-events-none absolute inset-0 hidden dark:block" />
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 hidden rounded-full bg-brand-orange/[0.06] blur-[120px] dark:block" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <Link
              href="/discovery/"
              className="group inline-flex items-center gap-2.5 text-sm text-fg/60 transition-colors hover:text-fg"
            >
              <span className="font-semibold text-accent">Stage 1</span>
              <span aria-hidden className="h-3.5 w-px bg-fg/20" />
              Customer discovery in progress
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>

            <h1 className="headline mt-8 text-5xl sm:text-6xl lg:text-7xl">
              <RiseWords text="Every second after impact" /> <RiseWords text="matters." className="text-gradient-orange" delay={0.24} />
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-fg/60 md:text-xl">
              TRATA detects a vehicle crash on its own and starts help at once: a live location link to the ambulance,
              the nearest cab driver and family, then help moving in parallel.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/how-it-works/"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-[22px] py-2 text-[17px] text-cta-ink transition-colors hover:bg-cta-hover active:scale-[0.98]"
              >
                See how it works
              </Link>
              <Link href="/problem/" className="px-3 py-2 text-[17px] text-link hover:underline">
                Why it matters ›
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
                  <dd className="mt-1 text-sm text-fg/50">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Stage3D>
            <HeroConsole />
          </Stage3D>
        </div>
      </section>

      {/* RECOGNITION: who stands behind the project, right after the hero */}
      <section className="px-5 pb-16">
        <p className="eyebrow mx-auto mb-4 max-w-6xl text-fg/45">Backed and recognised at IIT Madras</p>
        <Recognition compact />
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
            <Link href="/problem/" className="mt-8 inline-block text-[17px] text-link hover:underline">
              Read the problem ›
            </Link>
          </Reveal>

          <div>
            <dl className="divide-y divide-fg/[0.07] border-y border-fg/[0.07]">
              {headlineStats.map((s, i) => (
                <Reveal key={s.label} delay={i * 0.08} className="grid items-baseline gap-2 py-7 sm:grid-cols-[1fr_1.2fr] sm:gap-8">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="headline tabular text-5xl md:text-6xl">
                    <Roll3D text={s.value} color={i === 2 ? "var(--accent)" : "var(--fg)"} />
                  </dd>
                  <dd className="text-fg/55">{s.label}</dd>
                </Reveal>
              ))}
            </dl>
            <p className="mt-4 text-sm text-fg/45">Source: {statsSource}</p>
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
            <p className="mt-5 text-lg text-fg/55">From impact to handover, in seven steps.</p>
            {/* the full walkthrough lives on /how-it-works/ only; Home points to it */}
            <div className="mt-8 flex justify-center">
              {/* still one button, only larger: an orange play mark, and a band of light crossing it */}
              <Link
                href="/how-it-works/"
                className="walk-btn group relative inline-flex min-h-[60px] items-center gap-3.5 overflow-hidden rounded-full bg-cta py-2 pl-2.5 pr-8 text-[19px] font-medium text-cta-ink hover:bg-cta-hover md:min-h-[68px] md:pl-3 md:pr-10 md:text-[21px]"
              >
                <span aria-hidden className="walk-btn-mark grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-cta md:h-[50px] md:w-[50px]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-px md:h-6 md:w-6" fill="currentColor">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" />
                  </svg>
                </span>
                <span className="relative">Watch the walkthrough</span>
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {stages.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <Tilt className="h-full">
                <Link
                  href={s.href}
                  className="hairline group flex h-full flex-col rounded-3xl p-6"
                >
                  <span className="text-accent [&>svg]:h-7 [&>svg]:w-7">
                    {PILLAR_ICONS[i]}
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">{s.name}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fg/55">{s.line}</p>
                  <span className="mt-6 flex items-center justify-between border-t border-fg/[0.07] pt-4 text-sm text-fg/50">
                    {s.status}
                    <span className="text-base text-link transition-transform group-hover:translate-x-1">›</span>
                  </span>
                </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="px-5 pb-28 pt-8 md:pb-36">
        <Reveal className="hairline relative mx-auto max-w-6xl overflow-hidden rounded-3xl px-6 py-14 text-center md:py-16">
          <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 hidden rounded-full bg-brand-orange/[0.08] blur-[100px] dark:block" />
          <div aria-hidden className="grid-fade pointer-events-none absolute inset-0 hidden opacity-60 dark:block" />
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
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-[22px] py-2 text-[17px] text-cta-ink transition-colors hover:bg-cta-hover active:scale-[0.98]"
              >
                Open Fieldnotes ↗
              </a>
              <Link
                href="/how-it-works/"
                className="glass-pill inline-flex min-h-11 items-center justify-center rounded-full px-[22px] py-2 text-[17px] text-fg transition-colors active:scale-[0.98]"
              >
                See how it works
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
      {/* the tagline, once: a small glass tile where light rushes outward, faster as you scroll */}
      <section className="px-5 pb-20">
        <div className="relative mx-auto grid h-28 max-w-2xl place-items-center overflow-hidden rounded-[22px] border border-fg/10 bg-fg/[0.04] backdrop-blur-md md:h-32">
          <Hyperspace className="absolute inset-0 h-full w-full text-fg" />
          <p className="headline relative text-center text-xl text-fg md:text-2xl">
            From impact <span className="text-gradient-orange">to aid.</span>
          </p>
        </div>
      </section>
    </div>
  );
}
