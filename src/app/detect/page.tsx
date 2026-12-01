import type { ReactNode } from "react";
import { AgentBuild } from "@/components/fx";
import Image from "next/image";
import CircuitBoard from "@/components/CircuitBoard";
import SensorCar from "@/components/SensorCar";
import ExplodedBox from "@/components/ExplodedBox";
import IntelligenceCore from "@/components/IntelligenceCore";
import SerialMonitor from "@/components/SerialMonitor";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import {
  afterV1,
  alertPath,
  buildSteps,
  prototypeTests,
  sensing,
} from "@/data/site";

export const metadata = { title: "Detect" };

// from the deck's "different vehicle types" panel
const vehicleTypes = [
  { t: "Car", img: "/detect/type-car.png", d: "Distributed front, rear and side sensing" },
  { t: "Motorcycle", img: "/detect/type-motorcycle.png", d: "Compact nodes at the right points" },
  { t: "Scooter", img: "/detect/type-scooter.png", d: "Compact sensing adapted to its structure" },
];

// Detect: an engineering blueprint. Navy grid, monospace, and a transparent
// microcontroller board that stays behind the page as you scroll.
export default function DetectPage() {
  return (
    <div className="tone tone-detect blueprint relative">
      {/* the board: sticky behind all content */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="sticky top-0 flex h-screen items-center justify-center">
          <CircuitBoard className="w-[150vw] max-w-[1500px] rotate-[-8deg] opacity-[0.22] md:w-[110vw]" />
        </div>
      </div>

      <div className="relative z-10">
        <PageHero
          tag="Stage 1"
          label="Detect"
          title="Sensors where the vehicle"
          accent="gets hit."
          lede="Pain-point nodes plus the vehicle's own sensors, for cars and bikes. The box decides on the vehicle, offline, within seconds of an impact."
          aside={<SerialMonitor />}
        >
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-fg/10 bg-fg/[0.04] px-3 py-1.5 text-[13px] text-fg/70">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7ee2b8]" /> Next to build · working circuit simulation
          </p>
        </PageHero>

        <div className="mx-auto max-w-6xl px-5">
        {/* 01 SENSING */}
        <Section eyebrow="01 · Sensing" title="Where the sensing lives." lede="Distributed sensor nodes at the vehicle's pain points, all wired to one central control unit.">
          <AgentBuild>
            <SensorCar />
          </AgentBuild>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {sensing.map((s, i) => (
              <AgentBuild key={s.title} delay={i * 0.08} className="bp-card rounded-xl p-5">
                <p className="text-xs font-semibold tracking-[0.12em] text-sub">0{i + 1}</p>
                <h3 className="mt-3 text-xl font-semibold text-fg">{s.title}</h3>
                <p className="mt-2 text-fg/70">{s.body}</p>
              </AgentBuild>
            ))}
          </div>

          {/* vehicle-specific placement */}
          <AgentBuild className="mt-4">
            <div className="bp-card rounded-xl p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="eyebrow text-sub">Vehicle-specific sensor placement</p>
                <p className="text-xs text-sub/70">Modular architecture, calibrated per vehicle type</p>
              </div>
              <ul className="mt-6 grid grid-cols-3 gap-4">
                {vehicleTypes.map((v) => (
                  <li key={v.t} className="text-center">
                    <div className="relative mx-auto h-16 w-full max-w-[170px] sm:h-20">
                      <Image src={v.img} alt={`${v.t} with sensor points`} fill sizes="170px" className="ink-on-light object-contain" />
                    </div>
                    <p className="mt-3 font-semibold text-fg">{v.t}</p>
                    <p className="mt-1 text-xs text-fg/60">{v.d}</p>
                  </li>
                ))}
              </ul>
            </div>
          </AgentBuild>
        </Section>

        {/* 02 V1 ALERT PATH */}
        <Section eyebrow="02 · The V1 box" title="One box, phone-first alert." lede="Built in layers. Keeps logging even after power loss.">
          <AgentBuild className="mb-12">
            <ExplodedBox />
          </AgentBuild>
          <p className="mb-4 eyebrow text-sub">Alert path</p>
          <ol className="grid gap-3 md:grid-cols-5">
              {alertPath.map((a, i) => (
                <AgentBuild as="li" key={a.node} delay={i * 0.16} className="relative">
                  <div className={`bp-card h-full rounded-xl p-5 ${i === 0 ? "border-brand-orange/70" : ""}`}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sub">Hop {i + 1}</p>
                    <p className={`mt-2 font-semibold ${i === 0 ? "text-accent" : "text-fg"}`}>{a.node}</p>
                    <p className="mt-1 text-sm text-fg/65">{a.note}</p>
                  </div>
                  {i < alertPath.length - 1 && (
                    <svg aria-hidden className="absolute -right-3 top-1/2 hidden h-4 w-3 -translate-y-1/2 md:block" viewBox="0 0 12 16">
                      <path d="M0 8 H12" stroke="var(--orange)" strokeWidth="2" className="trace-flow" />
                    </svg>
                  )}
                </AgentBuild>
              ))}
            </ol>
          <div className="mt-6 grid gap-4 md:grid-cols-[2fr_1fr]">
            <AgentBuild className="bp-card rounded-xl p-5">
              <p className="eyebrow text-sub">Next, after V1</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {afterV1.map((x) => (
                  <li key={x} className="rounded-full border border-sub/30 px-3 py-1 text-[13px] text-fg">
                    {x}
                  </li>
                ))}
              </ul>
            </AgentBuild>
            <AgentBuild delay={0.1} className="rounded-xl border border-dashed border-sub/30 p-5">
              <p className="eyebrow text-sub">Satellite · future study</p>
              <p className="mt-2 text-sm text-fg/70">India availability, provider, antenna, cost. Not committed.</p>
            </AgentBuild>
          </div>
        </Section>

        {/* 03 TRATA INTELLIGENCE */}
        <Section eyebrow="03 · AI / ML" title="TRATA Intelligence." lede="Sensors, software and AI / machine learning, built as one system. Our core IP.">
          <AgentBuild>
            <IntelligenceCore />
          </AgentBuild>
        </Section>

        {/* 04 TESTS + BUILD ORDER */}
        <Section eyebrow="04 · Validation" title="How we will prove it.">
          <div className="grid gap-4 md:grid-cols-2">
            <AgentBuild className="bp-card rounded-xl p-5">
              <p className="eyebrow text-sub">Prototype tests</p>
              <ul className="mt-4 space-y-3 text-[15px]">
                {prototypeTests.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-fg">
                    <span className="h-4 w-4 shrink-0 rounded border border-sub/50" /> {t}
                  </li>
                ))}
              </ul>
            </AgentBuild>
            <AgentBuild delay={0.1} className="bp-card rounded-xl p-5">
              <p className="eyebrow text-sub">Build order</p>
              <ol className="mt-4 space-y-4">
                {buildSteps.map((b, i) => (
                  <li key={b} className="flex items-center gap-4">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold ${
                        i === 0 ? "bg-brand-orange text-black" : "border border-sub/40 text-sub"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-fg">{b}</span>
                  </li>
                ))}
              </ol>
            </AgentBuild>
          </div>
        </Section>

        </div>

        <div className="pt-24">
          <NextPanel
            eyebrow="Next · Respond"
            title="Crash detected. What happens next?"
            lede="A live location link goes out first, then help moves in parallel."
            primary={{ href: "/respond/", label: "Respond in parallel" }}
            secondary={{ href: "/how-it-works/", label: "See the whole system" }}
          />
        </div>
      </div>
    </div>
  );
}

function Section({ eyebrow, title, lede, children }: { eyebrow: string; title: string; lede?: string; children: ReactNode }) {
  return (
    <section className="pt-28">
      <SectionHeader eyebrow={eyebrow} title={title} lede={lede} />
      <div className="mt-12">{children}</div>
    </section>
  );
}
