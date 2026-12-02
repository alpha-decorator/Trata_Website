import Reveal from "@/components/Reveal";
import { Flythrough, Roll3D, ScrollWords } from "@/components/fx";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { gaps, headlineStats, statsSource } from "@/data/site";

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
          <p className="mt-4 text-xs text-fg/50">Source: {statsSource}</p>
        </div>
      </section>

      {/* the road from crash to care */}
      <section className="px-5 pt-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            eyebrow="Crash to care"
            title="Seven possible gaps."
            lede="Between the crash and the hospital, help can stall at seven points. Each is a hypothesis we are testing in interviews."
          />
          <RoadDiagram />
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
      <p className="mx-auto max-w-6xl px-5 pb-24 text-[15px] text-fg/55">
        The seven gaps come from our discovery plan. Each is still to be validated in interviews.
      </p>

      <section className="sr-only">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gaps.map((g, i) => (
            <Reveal key={g.n} delay={(i % 3) * 0.06} className="hairline-light rounded-2xl p-5">
              <p className="text-xs font-semibold tracking-[0.12em] text-brand-red">GAP {g.n}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{g.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fg/65">{g.body}</p>
            </Reveal>
          ))}
          <Reveal className="flex items-center rounded-2xl border border-dashed border-fg/15 p-6 text-[15px] text-fg/55">
            The seven gaps come from our discovery plan. Each is still to be validated in interviews.
          </Reveal>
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

// A road from the crash to the hospital, with the seven gaps as kilometre stones.
function RoadDiagram() {
  const x0 = 90;
  const x1 = 1010;
  const step = (x1 - x0) / (gaps.length + 1);
  return (
    <div className="mt-12 overflow-x-auto">
      <svg viewBox="0 0 1100 230" className="min-w-[720px]" role="img" aria-label="A road from the crash to care, with seven gaps along it">
        {/* road */}
        <rect x="40" y="110" width="1020" height="46" rx="23" fill="var(--fg)" />
        <line x1="70" y1="133" x2="1030" y2="133" stroke="var(--page)" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="18 14" />

        {/* crash */}
        <g transform="translate(70 133)">
          <circle r="30" fill="var(--red)" />
          <path d="M-10 -14 L2 -2 L-6 0 L10 14" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <text x="70" y="200" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="2" fill="var(--fg)">
          CRASH
        </text>

        {/* care */}
        <g transform="translate(1030 133)">
          <rect x="-30" y="-30" width="60" height="60" rx="14" fill="#f39200" />
          <path d="M-10 0h20M0 -10v20" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </g>
        <text x="1030" y="200" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="2" fill="var(--fg)">
          CARE
        </text>

        {/* gaps */}
        {gaps.map((g, i) => {
          const x = x0 + step * (i + 1);
          const up = i % 2 === 0;
          return (
            <g key={g.n}>
              <line x1={x} y1={up ? 104 : 162} x2={x} y2={up ? 72 : 172} stroke="var(--fg)" strokeOpacity="0.3" strokeWidth="1" />
              <circle cx={x} cy={133} r="8" fill="var(--page)" stroke="#e5412d" strokeWidth="2.5" />
              <text x={x} y={up ? 42 : 202} textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill="var(--red)">
                {g.n}
              </text>
              <text x={x} y={up ? 62 : 222} textAnchor="middle" fontSize="13.5" fontWeight="500" fill="var(--fg)">
                {g.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
