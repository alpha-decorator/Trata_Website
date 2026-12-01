import Reveal from "@/components/Reveal";
import { Flip3D } from "@/components/fx";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import ResponderMap from "@/components/ResponderMap";
import ParallelDemo from "@/components/ParallelDemo";
import { careFeatures } from "@/data/site";

export const metadata = { title: "Respond & care" };

// Respond & Care: warm and human. Cream paper, a living street map, people first.

export default function RespondPage() {
  return (
    <div className="tone tone-respond">
      <PageHero
        tag="Stage 2"
        label="Respond & Care"
        title="Help comes in parallel,"
        accent="not in a queue."
        lede="One live location link goes first to the ambulance, the nearest cab driver and the family. Then the ambulance and the cab move in parallel."
        aside={
          <div className="hairline-light relative overflow-hidden rounded-[32px]">
            <ResponderMap className="h-auto w-full" />
            <ul className="absolute bottom-4 left-4 flex flex-wrap gap-2 text-xs">
              <li className="rounded-full bg-brand-orange px-3 py-1 font-medium text-black">Crash</li>
              <li className="rounded-full bg-surface px-3 py-1 ring-1 ring-brand-red/50">Ambulance</li>
              <li className="rounded-full bg-fg px-3 py-1 text-page">Cab driver accepted</li>
            </ul>
          </div>
        }
      />

      {/* PARALLEL HELP, in three clicks */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="How it works" title="Link first. Then help, in parallel." lede="Click through the four steps." />
          <Reveal className="mt-10">
            <ParallelDemo />
          </Reveal>
          <p className="mt-6 text-sm text-fg/60">
            Concept, to be validated with emergency professionals and built with partners, opt-in consent and verified
            drivers. Not a 112 / 108 integration.
          </p>
        </div>
      </section>

      {/* CARE */}
      <section id="care" className="tone tone-care scroll-mt-20 px-5 py-24 md:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <SectionHeader eyebrow="Stage 3 · Care" title="Care continues until a safe handover." lede="One secure link keeps the right people on the same page." />
            <ul className="mt-12 space-y-6">
              {careFeatures.map((f, i) => (
                <Reveal as="li" key={f.t} delay={i * 0.06} className="flex gap-4 border-t border-fg/10 pt-5">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-orange" />
                    <span>
                      <span className="block text-lg font-semibold">{f.t}</span>
                      <span className="text-fg/65">{f.d}</span>
                    </span>
                </Reveal>
              ))}
            </ul>
            <p className="mt-10 text-sm text-fg/50">Future concept, not built: needs consent, privacy controls and partners.</p>
          </div>

          <Reveal delay={0.15}>
            <Flip3D amount={0.45}>
              <PhoneLink />
            </Flip3D>
          </Reveal>
        </div>
      </section>

      <div className="pt-24">
        <NextPanel
          eyebrow="Next · Market"
          title="Who pays for this, and how many vehicles?"
          primary={{ href: "/market/", label: "See the market" }}
          secondary={{ href: "/how-it-works/", label: "See the whole system" }}
        />
      </div>
    </div>
  );
}

// A phone showing the shared tracking link, as the family would see it.
function PhoneLink() {
  const people = [
    { who: "Ambulance", note: "victim on board", dot: "bg-brand-red" },
    { who: "Cab driver", note: "handed over · link closed", dot: "bg-[#2e8c5a]" },
    { who: "Family member", note: "following", dot: "bg-link" },
    { who: "Hospital", note: "record received", dot: "bg-brand-orange" },
  ];
  return (
    <div className="mx-auto w-full max-w-[330px] rounded-[44px] border-[10px] border-[#0b0b0c] bg-surface p-5 text-fg shadow-2xl">
      <div className="mx-auto h-5 w-24 rounded-full bg-black" />
      <p className="mt-5 text-center text-[11px] uppercase tracking-[0.2em] text-fg/50">Secure tracking link</p>
      <div className="mt-3 overflow-hidden rounded-2xl bg-page">
        <ResponderMap className="h-auto w-full" />
      </div>
      <ul className="mt-4 space-y-2.5">
        {people.map((p) => (
          <li key={p.who} className="flex items-center justify-between rounded-xl bg-surface px-3 py-2.5 text-sm">
            <span className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${p.dot}`} />
              {p.who}
            </span>
            <span className="text-xs text-fg/55">{p.note}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-[11px] text-fg/45">Illustration of a future concept</p>
    </div>
  );
}
