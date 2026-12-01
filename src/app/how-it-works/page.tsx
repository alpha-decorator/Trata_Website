import Link from "next/link";
import Reveal from "@/components/Reveal";
import { NextPanel, PageHero } from "@/components/ui";
import HowItWorks from "@/components/HowItWorks";

export const metadata = { title: "How it works" };

// How it works: a dispatch control room. Dark slate, one live map, the whole story in seven steps.
const chapters = [
  {
    n: "01",
    t: "Detect",
    d: "Sensors at the vehicle's pain points feel the impact. The box decides on the vehicle, offline, whether it was a serious crash, how serious, where it was hit and the rider's probable state.",
    href: "/detect/",
    cta: "Inside detection",
  },
  {
    n: "02",
    t: "Respond in parallel",
    d: "The alert travels phone → cell tower → TRATA. A live location link goes first to the ambulance, a family member and the nearest verified cab driver, found ring by ring. Then the ambulance and the cab move in parallel.",
    href: "/respond/",
    cta: "Inside the response",
  },
  {
    n: "03",
    t: "Care until handover",
    d: "The cab can reach the victim first and hand over to the ambulance; the cab's link then closes. The ambulance and the family keep the location until a safe handover at the hospital.",
    href: "/respond/#care",
    cta: "Inside care",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="tone tone-walk">
      <PageHero
        tag="Walkthrough"
        label="Concept, end to end"
        title="From impact to aid,"
        accent="in seven steps."
        lede="Watch a crash being detected, the location link going out first, help moving in parallel and the cab handing over to the ambulance. Pause it, step through it, or change the vehicle and where it gets hit."
      />

      <section className="px-3 pb-20 sm:px-5">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <HowItWorks />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-fg/[0.07] px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {chapters.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.08}>
              <Link href={c.href} className="hairline group flex h-full flex-col rounded-3xl p-8 transition-all hover:-translate-y-0.5">
                <span className="text-xs font-semibold tracking-[0.12em] text-accent">{c.n}</span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight">{c.t}</h2>
                <p className="mt-3 flex-1 text-fg/60">{c.d}</p>
                <span className="mt-6 text-sm font-medium text-sub">
                  {c.cta} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <NextPanel
        eyebrow="Go deeper"
        title="Start with the sensor."
        primary={{ href: "/detect/", label: "Inside detection" }}
        secondary={{ href: "/respond/", label: "Inside the response" }}
      />
    </div>
  );
}
