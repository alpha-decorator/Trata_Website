import MarketStack from "@/components/MarketStack";
import Reveal from "@/components/Reveal";
import { Cylinder, ParticleText } from "@/components/fx";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { competitors, market, stillToProve, usp } from "@/data/site";

export const metadata = { title: "Market" };

// Market: analytical and clean. White paper, navy ink, numbers first, sources always shown.
const inr = (n: number) => n.toLocaleString("en-IN");

export default function MarketPage() {
  const tiers = [
    { key: "TAM", ...market.tam, display: "2.83 crore", unit: "vehicles a year" },
    { key: "SAM", ...market.sam, display: "2.63 crore", unit: "bikes and cars a year" },
    { key: "SOM", ...market.som, display: "To be set", unit: "≈ 26,349 vehicles at 0.1% of SAM" },
  ];
  const total = market.twoWheelers + market.cars;
  const bikeShare = (market.twoWheelers / total) * 100;

  return (
    <div className="tone tone-market">
      <PageHero
        tag="Market"
        label="Sizing · FY2025–26"
        title="Crores of new vehicles"
        accent="every year."
        lede="2.63 crore new bikes and cars were sold in India in FY2025–26. That is our serviceable market."
      />
      <div className="mx-auto max-w-6xl px-5">

        {/* TAM / SAM / SOM as proportional bars */}
        <section className="hairline-light rounded-3xl p-6 md:p-8">
          <h2 className="eyebrow text-accent">New vehicles sold per year, crore</h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px] lg:items-center">
          <ul className="order-2 space-y-10 lg:order-1">
            {tiers.map((t, i) => {
              const pct = (t.value / market.tam.value) * 100;
              return (
                <Reveal as="li" key={t.key} delay={i * 0.1}>
                  <div className="grid gap-4 md:grid-cols-[14rem_1fr] md:items-center">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.12em] text-fg/55">{t.key}</p>
                      <p className="headline tabular mt-1 text-4xl">
                        <ParticleText count text={t.display} color="var(--fx-ink)" />
                      </p>
                      <p className="text-sm text-fg/55">{t.unit}</p>
                    </div>
                    <div>
                      <div className="h-10 w-full rounded-md bg-fg/[0.05]" title={`${t.key}: ${t.display}`}>
                        <div
                          className={`h-full rounded-md ${t.key === "SOM" ? "bg-brand-orange" : "bg-fg"}`}
                          style={{ width: `max(${pct}%, 4px)`, opacity: t.key === "TAM" ? 0.55 : 1 }}
                        />
                      </div>
                      <p className="mt-2 text-sm">
                        <span className="font-semibold">{t.label}.</span>{" "}
                        <span className="text-fg/70">{t.body}</span>
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
          <div className="order-1 lg:order-2">
            <MarketStack
              plates={[
                { key: "TAM", value: market.tam.value, note: "every new vehicle" },
                { key: "SAM", value: market.sam.value, note: "bikes and cars" },
                { key: "SOM", value: market.som.value, note: "0.1% of SAM, to be set" },
              ]}
            />
          </div>
          </div>
          <p className="mt-8 text-xs text-fg/55">Source: {market.source}</p>
        </section>

        {/* BIKES FIRST */}
        <section className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-end">
          <Reveal>
            <p className="eyebrow text-accent">Why bikes first</p>
            <h2 className="headline mt-4 text-4xl md:text-6xl">
              <span className="tabular">
                <ParticleText text="4.7 : 1" color="var(--fx-ink)" />
              </span>
            </h2>
            <p className="mt-3 text-lg text-fg/70">two-wheelers to cars sold in FY2025–26.</p>
            <p className="mt-8 headline tabular text-4xl md:text-5xl"><ParticleText count text="44.8%" color="#f39200" className="text-gradient-orange-deep" /></p>
            <p className="mt-2 text-lg text-fg/70">of road deaths in 2023 were two-wheeler riders.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <figure>
              <div className="flex h-24 w-full gap-[2px] overflow-hidden rounded-xl" role="img" aria-label={`Two-wheelers ${inr(market.twoWheelers)}, cars ${inr(market.cars)}`}>
                <div className="flex items-end bg-fg p-3 text-page" style={{ width: `${bikeShare}%` }} title={`Two-wheelers: ${inr(market.twoWheelers)}`}>
                  <span className="hidden text-sm sm:block">
                    <span className="block font-semibold">Two-wheelers</span>
                    <span className="tabular">{inr(market.twoWheelers)}</span>
                  </span>
                </div>
                <div className="flex items-end bg-brand-orange p-3 text-black" style={{ width: `${100 - bikeShare}%` }} title={`Cars: ${inr(market.cars)}`}>
                  <span className="hidden text-sm sm:block">
                    <span className="block font-semibold">Cars</span>
                    <span className="tabular">{inr(market.cars)}</span>
                  </span>
                </div>
              </div>
              <ul aria-hidden className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm sm:hidden">
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-fg" /> Two-wheelers <span className="tabular text-fg/60">{inr(market.twoWheelers)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" /> Cars <span className="tabular text-fg/60">{inr(market.cars)}</span>
                </li>
              </ul>
              <figcaption className="mt-3 text-xs text-fg/55">
                SIAM FY2025–26 domestic sales: two-wheelers vs passenger vehicles (siam.in). 44.8%: MoRTH 2023, via PTI (theweek.in).
              </figcaption>
            </figure>
          </Reveal>
        </section>

        {/* COMPETITION */}
        <section className="mt-28">
          <SectionHeader
            eyebrow="Competitive landscape"
            title="Each covers part of the chain."
            lede="TRATA aims to connect detection, parallel response and handover."
          />
          <ul className="mt-10 space-y-3 md:hidden">
            {competitors.map((c) => (
              <li key={c.name} className="hairline-light rounded-2xl p-5">
                <p className="font-semibold">{c.name}</p>
                <p className="text-xs text-fg/55">{c.kind}</p>
                <p className="mt-3 text-sm text-fg/80">{c.does}</p>
                <p className="mt-1 text-[11px] text-fg/55">{c.ref}</p>
                <p className="mt-3 border-l-2 border-brand-orange pl-3 text-sm">{c.gap}</p>
              </li>
            ))}
          </ul>
          <div className="hairline-light mt-10 hidden overflow-x-auto rounded-[24px] md:block">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-fg/[0.03] text-xs uppercase tracking-[0.1em] text-fg/55">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Solution</th>
                  <th scope="col" className="px-5 py-4 font-semibold">What it does</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Gap TRATA targets</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((c) => (
                  <tr key={c.name} className="border-t border-fg/10 align-top hover:bg-fg/[0.03]">
                    <th scope="row" className="px-5 py-4 font-normal">
                      <span className="block font-semibold">{c.name}</span>
                      <span className="text-xs text-fg/55">{c.kind}</span>
                    </th>
                    <td className="px-5 py-4 text-fg/80">
                      {c.does}
                      <span className="mt-1 block text-[11px] text-fg/55">{c.ref}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-block border-l-2 border-brand-orange pl-3">{c.gap}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* USP */}
        <section className="mt-28">
          <SectionHeader
            eyebrow="Our USP"
            title="Why TRATA is different."
            lede="Bikes first. Sensors at the pain points. Help in parallel."
          />
          {/* wide screens: the five points ride a cylinder that can be dragged and thrown */}
          <Cylinder
            className="mt-10 sm:mt-12"
            items={usp.map((u, i) => (
              <div key={u.t} className="hairline-light flex h-full flex-col rounded-[24px] p-6 sm:rounded-3xl sm:p-8">
                <p className="text-xs font-semibold tracking-[0.12em] text-accent">0{i + 1}</p>
                <p className="mt-4 text-xl font-semibold leading-tight tracking-tight sm:text-2xl">{u.t}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-fg/70">{u.d}</p>
              </div>
            ))}
          />
          <p aria-hidden className="mt-4 text-center text-xs text-fg/40">Drag to spin</p>
          <ul className="sr-only">
            {usp.map((u, i) => (
              <Reveal as="li" key={u.t} delay={i * 0.06} className="hairline-light rounded-2xl p-6">
                <p className="text-xs font-semibold tracking-[0.12em] text-accent">0{i + 1}</p>
                <p className="mt-3 text-lg font-semibold leading-tight">{u.t}</p>
                <p className="mt-2 text-sm text-fg/70">{u.d}</p>
              </Reveal>
            ))}
          </ul>
          <Reveal>
            <div className="mt-6 rounded-2xl border border-dashed border-fg/30 p-6">
              <p className="eyebrow text-fg/55">Still to prove</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {stillToProve.map((s) => (
                  <li key={s} className="rounded-full bg-surface px-4 py-1.5 text-sm ring-1 ring-fg/10">{s}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-fg/55">Design intent, to be validated.</p>
            </div>
          </Reveal>
        </section>

      </div>

      <div className="pt-24">
        <NextPanel
          eyebrow="Next · Roadmap"
          title="How we get from here to sales."
          primary={{ href: "/roadmap/", label: "See the roadmap" }}
          secondary={{ href: "/problem/", label: "Revisit the problem" }}
        />
      </div>
    </div>
  );
}
