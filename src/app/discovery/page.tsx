import FieldnotesShots from "@/components/FieldnotesShots";
import Reveal from "@/components/Reveal";
import { Jelly, ParticleText, Tilt } from "@/components/fx";
import { Button, NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { FIELDNOTES_URL, fieldnotesFeatures, interviewTargets, mustLearn, openQuestions } from "@/data/site";

export const metadata = { title: "Customer discovery" };

// Discovery: a field notebook in the TRATA frame. Warm paper, tally marks, sticky questions.
const tilts = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];
const stickies = ["bg-[#fff3a8]", "bg-[#ffd9c2]", "bg-[#d6f0ff]", "bg-[#e2f7d4]", "bg-[#fff3a8]"];

export default function DiscoveryPage() {
  return (
    <div className="tone tone-discovery">
      <PageHero
        tag="Now"
        label="Customer discovery"
        title="We listen"
        accent="before we build."
        lede="TRATA is in customer discovery. Every interview is logged and analysed in Fieldnotes, the website we built for our own discovery."
      />

      {/* interview targets */}
      <section className="px-5 pb-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr]">
          <SectionHeader
            eyebrow="Round one"
            title="Who we're talking to."
            lede="About 20–28 exploratory interviews in total, from the TRATA discovery plan."
          />
          <ul className="hairline-light divide-y divide-fg/[0.06] rounded-3xl">
            {interviewTargets.map((t, i) => (
              <Reveal as="li" key={t.who} delay={i * 0.08} className="grid items-center gap-3 p-6 sm:grid-cols-[7rem_1fr_auto]">
                <span className="headline tabular text-4xl">
                  <ParticleText text={t.range} color="var(--fx-ink)" />
                </span>
                <span className="text-[15px] text-fg/75">{t.who}</span>
                <Tally count={t.tally} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* what we must learn */}
      <section className="px-5 pb-24">
        <Reveal className="relative mx-auto max-w-6xl">
          <div className="hairline-light relative rounded-3xl p-8 md:p-12">
            <span className="tape -top-3 left-10 -rotate-3" />
            <span className="tape -top-3 right-10 rotate-3" />
            <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
              <div>
                <p className="eyebrow text-accent">The goal of discovery</p>
                <h2 className="headline mt-4 text-3xl md:text-4xl">What we must learn.</h2>
                <p className="mt-4 text-lg text-fg/65">Segment, buyer, problem. Then we build.</p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {mustLearn.map((m) => (
                  <li key={m} className="flex items-center gap-3 rounded-2xl bg-page p-4 text-[15px] font-medium">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-orange/15">
                      <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
                        <path d="M2.5 6.2 L5 8.5 L9.5 3.5" fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      {/* open questions as sticky notes */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            eyebrow="Open questions"
            title="Questions on the wall."
            lede="What the engineering work can't answer on its own. Each one goes into the interviews."
          />
          <Jelly>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {openQuestions.map((q, i) => (
              <Reveal
                as="li"
                key={q}
                delay={(i % 3) * 0.08}
              >
                {/* a sticky note you can nudge: it leans to the cursor and wobbles when pressed */}
                <Tilt className={`${stickies[i]} ${tilts[i]} h-full cursor-pointer rounded-sm p-6 text-[#1f2733] shadow-[0_14px_28px_-14px_rgba(0,0,0,0.35)]`}>
                  <span className="text-xs font-semibold tracking-[0.12em] opacity-50">Q{i + 1}</span>
                  <p className="mt-2 font-hand text-[1.7rem] leading-8">{q}</p>
                </Tilt>
              </Reveal>
            ))}
          </ul>
          </Jelly>
        </div>
      </section>

      {/* Fieldnotes */}
      <section className="px-5 pb-12">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Our tool for this" title="Fieldnotes." />
          <Reveal className="mt-10">
            <div className="hairline-light overflow-hidden rounded-3xl">
              <div className="flex items-center gap-3 border-b border-fg/[0.06] bg-fg/[0.03] px-4 py-3">
                <span className="flex gap-1.5" aria-hidden>
                  <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <i className="h-3 w-3 rounded-full bg-[#28c840]" />
                </span>
                <span className="flex-1 truncate rounded-md bg-surface px-3 py-1 text-center text-xs text-fg/50 ring-1 ring-fg/[0.06]">
                  fieldnote-eosin-tau.vercel.app
                </span>
              </div>
              <FieldnotesShots />
              <div className="grid gap-10 p-8 md:p-12 lg:grid-cols-[1fr_1.3fr]">
                <div>
                  <p className="text-lg leading-relaxed text-fg/70">
                    Our interview-analysis website. Log a call or a written note, and it turns into sentiment, topics and a
                    report per customer group.
                  </p>
                  <div className="mt-8">
                    <Button href={FIELDNOTES_URL} label="Open Fieldnotes ↗" external />
                  </div>
                  <p className="mt-4 text-xs text-fg/50">Sign-in required. The screens above show the tool with example customers, not findings.</p>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {fieldnotesFeatures.map((f) => (
                    <li key={f.t} className="rounded-2xl bg-page p-5">
                      <p className="font-semibold">{f.t}</p>
                      <p className="mt-1 text-sm text-fg/65">{f.d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <NextPanel
        eyebrow="Next · Roadmap"
        title="Discovery decides what we build next."
        primary={{ href: "/roadmap/", label: "See the roadmap" }}
        secondary={{ href: "/team/", label: "Meet the team" }}
      />
    </div>
  );
}

// Hand-drawn tally marks: groups of four strokes crossed by a fifth.
function Tally({ count }: { count: number }) {
  const groups = Math.ceil(count / 5);
  return (
    <svg viewBox={`0 0 ${groups * 46} 40`} className="h-8" style={{ width: groups * 46 }} aria-label={`up to ${count}`} role="img">
      {Array.from({ length: groups }, (_, g) => {
        const n = Math.min(5, count - g * 5);
        const ox = g * 46 + 4;
        return (
          <g key={g} stroke="var(--fg)" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round">
            {Array.from({ length: Math.min(n, 4) }, (_, k) => (
              <line key={k} x1={ox + k * 8} y1={6 + (k % 2)} x2={ox + k * 8 + 1} y2={34 - (k % 2)} />
            ))}
            {n === 5 && <line x1={ox - 4} y1="28" x2={ox + 30} y2="10" stroke="var(--orange)" strokeOpacity="1" />}
          </g>
        );
      })}
    </svg>
  );
}
