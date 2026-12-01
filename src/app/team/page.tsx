import Image from "next/image";
import Recognition from "@/components/Recognition";
import { ClipReveal } from "@/components/fx";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { faculty, team } from "@/data/team";

export const metadata = { title: "About and recognition" };

// Team: calm and professional. White, generous space, faculty first, then the founding team.
export default function TeamPage() {
  return (
    <div className="tone tone-team">
      <PageHero
        tag="About"
        label="Team and recognition"
        title="The people"
        accent="behind TRATA."
        lede="Three founders and a team member, guided by IIT Madras faculty and pre-incubated at Nirmaan, building a system where every second after impact counts."
      />

      {/* RECOGNITION */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Recognition" title="Backed and recognised at IIT Madras." />
          <div className="mt-10">
            <Recognition />
          </div>
        </div>
      </section>

      {/* FACULTY */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Faculty" title="Guided by." />
          <div className="mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
            {faculty.map((f, i) => (
              <ClipReveal key={f.name} delay={i * 0.12} className="h-full">
                <article className="hairline-light group flex h-full overflow-hidden rounded-[20px]">
                  <div className="relative aspect-square w-28 shrink-0 self-stretch sm:w-36">
                    <Image src={f.photo} alt={f.name} fill sizes="144px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{f.name}</h2>
                      <p className="mt-1 text-sm font-medium text-fg">{f.position}</p>
                      <p className="text-sm text-fg/55">{f.dept}</p>
                    </div>
                    <a
                      href={f.profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex w-fit items-center gap-1 text-sm text-link hover:underline"
                    >
                      IIT Madras profile ↗
                    </a>
                  </div>
                </article>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDING TEAM */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Founders and team" title="Built by." />
          <div className="mt-10 grid max-w-4xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {team.map((p, i) => (
              <ClipReveal key={p.name} delay={i * 0.1} className="h-full">
                <article className="hairline-light group h-full overflow-hidden rounded-[20px]">
                  <div className="bg-gradient-to-b from-fg/[0.05] to-transparent p-5 pb-1">
                    <div className="relative mx-auto aspect-square w-full max-w-[112px] overflow-hidden rounded-full ring-1 ring-fg/5">
                      <Image src={p.photo} alt={p.name} fill sizes="112px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                    </div>
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="text-base font-semibold tracking-tight">{p.name}</h3>
                    <p className="mt-0.5 text-[13px] text-fg/55">{p.role}</p>
                    <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {p.studies.map((s) => (
                        <li key={s} className="rounded-full bg-fg/[0.05] px-2.5 py-0.5 text-[11px] text-fg/70">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      <NextPanel
        eyebrow="TRATA"
        title="Every second after impact matters."
        primary={{ href: "/how-it-works/", label: "See how TRATA works" }}
        secondary={{ href: "/roadmap/", label: "Our roadmap" }}
      />
    </div>
  );
}
