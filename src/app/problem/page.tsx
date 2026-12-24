import Reveal from "@/components/Reveal";
import { Flythrough, Roll3D, ScrollWords } from "@/components/fx";
import GapLine from "@/components/GapLine";
import DotPeople from "@/components/DotPeople";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { gaps, headlineStats } from "@/data/site";

export const metadata = { title: "The problem" };

// Problem: warm paper and an editorial calm, inside the shared TRATA frame.
export default function ProblemPage() {
  return (
    <div className="tone tone-problem">
      <PageHero
        tag="The problem"
        label="India · 2023 figures"
        title="A crash is not the same"
        accent="as a rescue."
        lede="Help still depends on someone noticing, calling and finding the spot."
      />

      {/* the numbers */}
      <section className="px-5">
        <div className="mx-auto max-w-6xl">
          <dl className="hairline-light grid overflow-hidden rounded-3xl md:grid-cols-3 md:divide-x md:divide-fg/[0.07]">
            {headlineStats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="min-w-0 border-b border-fg/[0.07] p-8 last:border-b-0 md:border-b-0 md:p-6 lg:p-10">
                <dd className="headline tabular text-5xl md:text-[clamp(2.1rem,4.6vw,3.75rem)]">
                  <Roll3D text={s.value} color={i === 2 ? "var(--accent)" : "var(--fg)"} />
                </dd>
                <dt className="mt-3 text-[15px] text-fg/60">{s.label}</dt>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* the 44.8% again: as people drawn in dots */}
      <section className="px-5 pt-24 md:pt-28">
        <Reveal className="mx-auto max-w-6xl">
          <h2 className="headline max-w-4xl text-[1.9rem] leading-[1.12] text-fg/45 sm:text-4xl md:text-5xl">
            Of every 100 lives lost on Indian roads, <span className="text-fg">almost 45 were two-wheeler riders.</span>
          </h2>
          <div className="mt-4 md:mt-2">
            <DotPeople
              share={44.8}
              name="Two-wheeler riders"
              rest="Everyone else"
              label="Twenty figures, each standing for five of every 100 lives lost on Indian roads in 2023: 44.8 percent, in orange, were two-wheeler riders"
            />
          </div>
        </Reveal>
      </section>

      {/* the way from crash to care: an Indian road with a kilometre stone for each gap */}
      <section className="px-5 pt-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            eyebrow="Crash to care"
            title="Seven possible gaps."
            lede="Between the crash and the hospital, help can stall at seven points."
          />
          <GapLine />
        </div>
      </section>

      {/* the gaps */}
      {/* wide screens: scrolling flies the camera through the seven gaps, one at a time */}
      <Flythrough
        items={gaps.map((g) => (
          // Set like a numbered plate in a printed report: the number stands large and solid behind
          // a sheet of frosted glass, which overlaps its lower half; the words sit on the glass, clear of it.
          <div key={g.n} className="relative pt-[4.2rem] sm:pt-[6.5rem]">
            <span aria-hidden className="headline tabular absolute left-5 top-0 select-none text-[5.75rem] leading-none text-accent sm:left-9 sm:text-[8.75rem]">
              {g.n}
            </span>
            <div className="gap-card relative rounded-[22px] px-7 pb-8 pt-[2.4rem] sm:rounded-[28px] sm:px-11 sm:pb-11 sm:pt-[3.2rem]">
              <span className="sr-only">Gap {g.n}. </span>
              <h3 className="headline text-[1.7rem] leading-[1.1] sm:text-[2.5rem]">{g.title}</h3>
              <p className="mt-4 max-w-[30rem] text-base leading-relaxed text-fg/65 sm:text-lg">{g.body}</p>
            </div>
          </div>
        ))}
      />
      <div className="pb-24" />

      <section className="sr-only">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gaps.map((g, i) => (
            <Reveal key={g.n} delay={(i % 3) * 0.06} className="hairline-light rounded-2xl p-5">
              <p className="text-xs font-semibold tracking-[0.12em] text-brand-red">GAP {g.n}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{g.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fg/65">{g.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* pull quote */}
      <section className="border-y border-fg/[0.07] px-5 py-24">
        <Reveal className="mx-auto max-w-4xl text-center">
          <span aria-hidden className="text-gradient-orange-deep text-7xl font-bold leading-none">“</span>
          <ScrollWords className="headline -mt-4 text-3xl md:text-5xl" text="The minutes between the crash and the first call are minutes nobody is counting." />
          <p className="eyebrow mt-8 text-fg/45">Why TRATA exists</p>
        </Reveal>
      </section>

      <div className="pt-20">
        <NextPanel
          eyebrow="Next · Detect"
          title="TRATA closes the gaps from the vehicle outward."
          lede="Detect the crash, raise help in parallel, care until handover."
          primary={{ href: "/detect/", label: "How detection works" }}
          secondary={{ href: "/how-it-works/", label: "See the whole system" }}
        />
      </div>
    </div>
  );
}
