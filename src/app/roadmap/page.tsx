import Link from "next/link";
import Reveal from "@/components/Reveal";
import { Jelly, ParticleText, RoadCar } from "@/components/fx";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { expansion, interviewTargets, mustLearn, roadmap } from "@/data/site";

export const metadata = { title: "Roadmap" };

// Roadmap: a board-room plan. Deep navy, one horizontal phase rail, a clear "we are here",
// then the current-phase detail and the long-term direction.
const CURRENT = roadmap.findIndex((r) => r.status === "now"); // 0-based

// Stage 1 prototype workstreams (status from the Stage 1 handover, kept high level).
const workstreams = [
  { t: "Architecture", d: "Which sensors, where, how they connect", state: "done" as const, filled: 3, note: "v1 frozen" },
  { t: "Hardware", d: "Parts, wiring, first in simulation, then on a bench", state: "active" as const, filled: 2, note: "Circuit simulation working; bench build next" },
  { t: "Software", d: "From sensor data to a crash decision", state: "active" as const, filled: 1, note: "Plan agreed; first simple rules running in simulation" },
];

const icons = [
  // rural, security, fire, prevention, vehicles, safer roads
  "M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5",
  "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M9 12l2 2 4-4",
  "M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 0-3-1-5 1-8z",
  "M3 12h4l3-7 4 14 3-7h4",
  "M3 15V9h12l3 3h3v3M6 18a2 2 0 1 0 0-.1M17 18a2 2 0 1 0 0-.1",
  "M4 20L9 4M20 20L15 4M12 6v2M12 11v2M12 16v2",
];

export default function RoadmapPage() {
  return (
    <div className="tone tone-roadmap">
      <PageHero
        tag="Roadmap"
        label="The whole plan"
        title="From ideation to"
        accent="sales and scale."
        lede="Six phases, each one gated on evidence. We move on only when the evidence supports it."
        aside={
          <dl className="hairline grid grid-cols-2 overflow-hidden rounded-3xl text-sm">
            <div className="col-span-2 border-b border-fg/[0.08] p-6">
              <dt className="text-fg/50">Current phase</dt>
              <dd className="mt-1 flex items-baseline gap-3">
                <span className="tabular text-4xl font-semibold">
                  <ParticleText text={`0${CURRENT + 1}`} color="#f39200" className="text-gradient-orange" />
                  <span className="text-fg/25">/06</span>
                </span>
                <span className="text-lg font-semibold">{roadmap[CURRENT].name}</span>
              </dd>
            </div>
            <div className="border-r border-fg/[0.08] p-6">
              <dt className="text-fg/50">Next milestone</dt>
              <dd className="mt-1 font-semibold">Proof of concept</dd>
            </div>
            <div className="p-6">
              <dt className="text-fg/50">Approach</dt>
              <dd className="mt-1 font-semibold">Stage-gated</dd>
            </div>
          </dl>
        }
      />

      {/* PHASE RAIL */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-6xl">
          {/* track groups (desktop) */}
          <div className="hidden grid-cols-6 gap-4 lg:grid">
            <Bracket className="col-span-4" label="Build and validate" />
            <Bracket className="col-span-2" label="Go to market" muted />
          </div>

          <ol className="relative mt-6 grid gap-4 lg:grid-cols-6">
            {/* the rail */}
            <span aria-hidden className="absolute left-0 right-0 top-[22px] hidden h-[3px] rounded bg-fg/10 lg:block" />
            <span
              aria-hidden
              className="absolute left-0 top-[22px] hidden h-[3px] rounded bg-gradient-to-r from-white via-brand-amber to-brand-orange lg:block"
              style={{ width: `calc((100% + 1rem) * ${CURRENT} / ${roadmap.length} + 24px)` }}
            />
            {/* a small car drives the rail from the start and parks just before the current phase */}
            {/* the current node is centred at (100% + 1rem) * CURRENT / n + 22px; the road ends 62px before that */}
            <span aria-hidden className="absolute left-[50px] top-[5px] z-10 hidden h-[18px] lg:block" style={{ width: `calc((100% + 1rem) * ${CURRENT} / ${roadmap.length} - 90px)` }}>
              <RoadCar className="absolute inset-0" />
            </span>
            {roadmap.map((r, i) => (
              <Reveal as="li" key={r.n} delay={i * 0.06} className="relative">
                <Node status={r.status} n={r.n} />
                {/* on a phone the rail is a list, so the car is simply parked at the current phase */}
                {r.status === "now" && <RoadCar drive={false} className="absolute left-[58px] top-[14px] lg:hidden" />}
                <article
                  className={`relative mt-5 h-[calc(100%-4.25rem)] rounded-2xl border p-5 transition-colors ${"link" in r ? "hover:border-brand-amber/60" : ""} ${
                    r.status === "now"
                      ? "relative border-brand-orange/60 bg-brand-orange/[0.08]"
                      : r.status === "done"
                        ? "border-fg/15 bg-fg/[0.05]"
                        : "border-fg/10 bg-fg/[0.02]"
                  }`}
                >
                  {r.status === "now" && <span aria-hidden className="fx-beam" />}
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${
                      r.status === "now" ? "text-accent" : r.status === "done" ? "text-[#1f8a5c] dark:text-[#7ee2b8]" : "text-fg/40"
                    }`}
                  >
                    {r.status === "now" ? "We are here" : r.status === "done" ? "Done" : r.status === "next" ? "Build and validate" : "Go to market"}
                  </p>
                  <h2 className={`mt-2 text-xl font-semibold tracking-tight ${r.status === "later" ? "text-fg/80" : ""}`}>{r.name}</h2>
                  <ul className="mt-3 space-y-2 text-sm text-fg/65">
                    {r.items.map((it) => (
                      <li key={it} className="flex gap-2">
                        <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-fg/40" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  {"link" in r && (
                    <Link
                      href={r.link.href}
                      className="mt-4 inline-flex items-center gap-1 text-[15px] text-link after:absolute after:inset-0 after:content-[''] hover:underline"
                    >
                      {r.link.label} ›
                    </Link>
                  )}
                </article>
              </Reveal>
            ))}
          </ol>

          <p className="mt-8 text-sm text-fg/45">
            Stages 5–6 are hypotheses; dates are set after discovery.
          </p>
        </div>
      </section>

      {/* WHERE WE ARE NOW */}
      <section className="border-t border-fg/[0.07] px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Where we are now" title="Two tracks, running together." />

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* discovery track */}
            <Reveal className="hairline rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Customer discovery</h3>
                <span className="rounded-full bg-brand-orange px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-black">Now</span>
              </div>
              <p className="mt-2 text-sm text-fg/55">Round one interview targets</p>
              <dl className="mt-6 grid gap-2 sm:grid-cols-3 sm:gap-3">
                {interviewTargets.map((t) => (
                  <div key={t.who} className="flex items-baseline gap-4 rounded-2xl bg-fg/[0.04] p-4 sm:block">
                    <dd className="tabular w-16 shrink-0 text-2xl font-semibold sm:w-auto">
                      <ParticleText text={t.range} color="var(--fx-ink)" />
                    </dd>
                    <dt className="text-[13px] leading-snug text-fg/55 sm:mt-1 sm:text-xs">{t.who}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm text-fg/55">What we must learn</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {mustLearn.map((m) => (
                  <li key={m} className="rounded-full border border-fg/15 px-3 py-1.5 text-sm">{m}</li>
                ))}
              </ul>
              <Link href="/discovery/" className="mt-8 inline-block text-[17px] text-link hover:underline">
                How we run discovery ›
              </Link>
            </Reveal>

            {/* prototype track */}
            <Reveal delay={0.1} className="hairline rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Prototype groundwork · Detect</h3>
                <span className="rounded-full border border-fg/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg/70">In progress</span>
              </div>
              <p className="mt-2 text-sm text-fg/55">Cars first for the prototype; two-wheelers follow.</p>
              <ul className="mt-6 space-y-4">
                {workstreams.map((w) => (
                  <li key={w.t} className="rounded-2xl bg-fg/[0.04] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold">{w.t}</p>
                      <Segments state={w.state} filled={w.filled} />
                    </div>
                    <p className="mt-1 text-xs text-fg/50">{w.d}</p>
                    <p className={`mt-2 text-sm ${w.state === "done" ? "text-[#1f8a5c] dark:text-[#7ee2b8]" : "text-sub"}`}>{w.note}</p>
                  </li>
                ))}
              </ul>
              <Link href="/detect/" className="mt-8 inline-block text-[17px] text-link hover:underline">
                Inside detection ›
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* EXPANSION */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Future expansion · beyond the road" title="One core, many emergencies." />
          <Jelly className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Reveal className="flex flex-col justify-between rounded-3xl bg-brand-orange p-7 text-black md:row-span-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">TRATA core</p>
                <p className="mt-3 text-3xl font-bold leading-tight">Detect and respond</p>
              </div>
              <p className="mt-8 text-sm text-black/70">
                Detection and response today. Prevention, security and wider emergency response next.
              </p>
            </Reveal>
            {expansion.map((e, i) => (
              <Reveal key={e.t} delay={(i % 3) * 0.06} className="hairline rounded-3xl p-6">
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-sub" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={icons[i]} />
                </svg>
                <p className="mt-4 font-semibold">{e.t}</p>
                <p className="mt-1 text-sm text-fg/60">{e.d}</p>
              </Reveal>
            ))}
          </Jelly>
          <p className="mt-8 text-sm text-fg/45">Future directions from our expansion plan. Not current scope.</p>
        </div>
      </section>

      <NextPanel
        eyebrow="Next · Discovery"
        title="Phase 02 is happening now."
        lede="See how we run customer discovery, and the people behind it."
        primary={{ href: "/discovery/", label: "Open discovery" }}
        secondary={{ href: "/team/", label: "Meet the team" }}
      />
    </div>
  );
}

function Bracket({ label, className = "", muted = false }: { label: string; className?: string; muted?: boolean }) {
  return (
    <div className={className}>
      <p className={`text-center text-[11px] font-semibold uppercase tracking-[0.18em] ${muted ? "text-fg/40" : "text-fg/70"}`}>{label}</p>
      <div className={`mt-2 h-3 rounded-t-md border-x border-t ${muted ? "border-fg/15 border-dashed" : "border-fg/30"}`} />
    </div>
  );
}

function Node({ status, n }: { status: "done" | "now" | "next" | "later"; n: number }) {
  const cls =
    status === "done"
      ? "bg-fg text-page"
      : status === "now"
        ? "bg-brand-orange text-black"
        : status === "next"
          ? "border-2 border-fg/50 bg-page text-fg"
          : "border-2 border-dashed border-fg/25 bg-page text-fg/50";
  return (
    <span className={`relative z-10 grid h-12 w-12 place-items-center rounded-full text-sm font-semibold ${cls}`}>
      {status === "now" && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brand-orange/40" />}
      <span className="relative">{status === "done" ? "✓" : `0${n}`}</span>
    </span>
  );
}

function Segments({ state, filled }: { state: "done" | "active"; filled: number }) {
  return (
    <span className="flex gap-1" aria-label={state === "done" ? "Done" : "In progress"}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`h-1.5 w-6 rounded-full ${i < filled ? (state === "done" ? "bg-[#2ea876] dark:bg-[#7ee2b8]" : "bg-brand-amber") : "bg-fg/15"}`} />
      ))}
    </span>
  );
}
