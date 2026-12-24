import FieldnotesShots from "@/components/FieldnotesShots";
import TakePart from "@/components/TakePart";
import Reveal from "@/components/Reveal";
import { NoteBoard, Tally, TickList, Underline } from "@/components/discovery-fx";
import { Jelly, ParticleText, ScrollWords } from "@/components/fx";
import { Button, NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { FIELDNOTES_URL, fieldnotesFeatures, interviewTargets, mustLearn, openQuestions } from "@/data/site";

export const metadata = { title: "Customer discovery" };

// Discovery: a field notebook in the TRATA frame. Pen strokes, tally marks and a pinboard of questions.

export default function DiscoveryPage() {
  return (
    <div className="tone tone-discovery">
      <PageHero
        tag="Now"
        label="Customer discovery"
        title="We listen"
        accent="before we build."
        lede="Every interview is logged and analysed in Fieldnotes, the website we built for our own discovery."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={FIELDNOTES_URL} label="Open Fieldnotes ↗" external />
          <Button href="#fieldnotes" label="See inside" variant="secondary" />
        </div>
      </PageHero>

      {/* interview targets */}
      <section className="px-5 pb-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr]">
          <SectionHeader
            eyebrow="Round one"
            title={<>Who we&apos;re <Underline>talking to.</Underline></>}
            lede="About 20–28 exploratory interviews in total."
          />
          <ul className="hairline-light divide-y divide-fg/[0.06] rounded-3xl">
            {interviewTargets.map((t, i) => (
              <Reveal as="li" key={t.who} delay={i * 0.08} className="grid items-center gap-3 p-6 sm:grid-cols-[7rem_1fr_auto]">
                <span className="headline tabular text-4xl">
                  <ParticleText text={t.range} color="var(--fx-ink)" />
                </span>
                <span className="text-[15px] text-fg/75">{t.who}</span>
                <Tally count={t.tally} delay={i * 0.25} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Fieldnotes */}
      <section id="fieldnotes" className="scroll-mt-24 px-5 pb-24">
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
                <span className="flex-1 truncate rounded-md bg-surface px-3 py-1 text-center text-[13px] text-fg/55 ring-1 ring-fg/[0.06]">
                  fieldnote-eosin-tau.vercel.app
                </span>
              </div>
              <FieldnotesShots />
              <div className="grid gap-10 p-8 md:p-12 lg:grid-cols-[1fr_1.3fr]">
                <div>
                  <ScrollWords
                    className="text-lg leading-relaxed text-fg/80"
                    text="Our interview-analysis website. Log a call or a written note, and it turns into sentiment, topics and a report per customer group."
                  />
                  <div className="mt-8">
                    <Button href={FIELDNOTES_URL} label="Open Fieldnotes ↗" external />
                  </div>
                  <p className="mt-4 text-sm text-fg/55">Sign-in required. The screens above show the tool with example customers, not findings.</p>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {fieldnotesFeatures.map((f) => (
                    <li key={f.t} className="rounded-2xl bg-page p-5">
                      <p className="font-semibold">{f.t}</p>
                      <p className="mt-1 text-[15px] text-fg/65">{f.d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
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
                <h2 className="headline mt-4 text-3xl md:text-4xl">What we <Underline>must learn.</Underline></h2>
                <p className="mt-4 text-lg text-fg/65">Segment, buyer, problem. Then we build.</p>
              </div>
              <TickList items={mustLearn} />
            </div>
          </div>
        </Reveal>
      </section>

      {/* open questions as sticky notes */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            eyebrow="Open questions"
            title={<>Questions <Underline>on the wall.</Underline></>}
            lede="What the engineering work can't answer on its own. Each one goes into the interviews."
          />
          <Jelly className="mt-12">
            <NoteBoard notes={openQuestions} />
          </Jelly>
        </div>
      </section>

      <TakePart />

      <NextPanel
        eyebrow="Next · Roadmap"
        title="Discovery decides what we build next."
        primary={{ href: "/roadmap/", label: "See the roadmap" }}
        secondary={{ href: "/team/", label: "Meet the team" }}
      />
    </div>
  );
}
