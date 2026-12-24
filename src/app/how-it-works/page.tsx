import Link from "next/link";
import { Tilt } from "@/components/fx";
import Faq from "@/components/Faq";
import ParticleImage from "@/components/ParticleImage";
import Reveal from "@/components/Reveal";
import { NextPanel, PageHero } from "@/components/ui";
import RoadStory from "@/components/RoadStory";

export const metadata = { title: "How it works" };

// How it works: a dispatch control room. Dark slate, one live map, the whole story in seven steps.
const chapters = [
  {
    n: "01",
    t: "Detect",
    d: "Sensors at the vehicle's pain points feel the impact. The box decides on the vehicle, offline, whether it was a serious crash.",
    href: "/detect/",
    cta: "Inside detection",
  },
  {
    n: "02",
    t: "Respond in parallel",
    d: "A live location link goes first to the ambulance, a family member and the nearest verified cab driver. Then the ambulance and the cab move in parallel.",
    href: "/respond/",
    cta: "Inside the response",
  },
  {
    n: "03",
    t: "Care until handover",
    d: "The cab can reach the victim first and hand over to the ambulance; its link then closes. The family follows until a safe handover at the hospital.",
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
        lede="Scroll through one crash, from the ride to the hospital. At any step, switch to Without TRATA to see the same moment as it goes today."
        aside={
          <ParticleImage
            src="/detect/sensor-car-clean.png"
            width={1220}
            height={690}
            alt="Concept render of a car with TRATA sensor points"
            // the six sensor boxes in the render, which light up when the car is hit
            hot="270,290;190,425;480,345;695,405;905,325;1080,150"
            hotRadius={34}
          />
        }
      />

      {/* pinned while the page scrolls: nothing above it may clip or transform it */}
      <RoadStory />

      <section className="border-t border-fg/[0.07] px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {chapters.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.08}>
              <Tilt className="h-full">
              <Link href={c.href} className="hairline group flex h-full flex-col rounded-3xl p-6">
                <h2 className="text-2xl font-semibold tracking-tight">{c.t}</h2>
                <p className="mt-3 flex-1 text-fg/60">{c.d}</p>
                <span className="mt-6 text-[17px] text-link">
                  {c.cta} <span className="inline-block transition-transform group-hover:translate-x-1">›</span>
                </span>
              </Link>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      <Faq />

      <NextPanel
        eyebrow="Go deeper"
        title="Start with the sensor."
        primary={{ href: "/detect/", label: "Inside detection" }}
        secondary={{ href: "/respond/", label: "Inside the response" }}
      />
    </div>
  );
}
