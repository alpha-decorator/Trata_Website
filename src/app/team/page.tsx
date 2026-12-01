import Image from "next/image";
import Reveal from "@/components/Reveal";
import { NextPanel, PageHero, SectionHeader } from "@/components/ui";
import { faculty, team } from "@/data/team";

export const metadata = { title: "Team" };

// Team: calm and professional. White, generous space, faculty first, then the founding team.
export default function TeamPage() {
  return (
    <div className="tone tone-team">
      <PageHero
        tag="Team"
        label="Guided by IIT Madras faculty"
        title="The people"
        accent="behind TRATA."
        lede="Three founders and a team member, guided by faculty at IIT Madras, building a system where every second after impact counts."
      />

      {/* FACULTY */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Faculty" title="Guided by." />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {faculty.map((f, i) => (
              <Reveal key={f.name} delay={i * 0.1}>
                <article className="hairline-light group flex h-full flex-col overflow-hidden rounded-[24px] sm:flex-row">
                  <div className="relative aspect-square w-full shrink-0 sm:w-56">
                    <Image src={f.photo} alt={f.name} fill sizes="(min-width: 640px) 224px, 100vw" className="object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight">{f.name}</h2>
                      <p className="mt-2 font-medium text-fg">{f.position}</p>
                      <p className="text-fg/55">{f.dept}</p>
                    </div>
                    <a
                      href={f.profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex w-fit items-center gap-1 text-sm font-medium text-accent hover:underline"
                    >
                      IIT Madras profile ↗
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDING TEAM */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Founders and team" title="Built by." />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.08}>
                <article className="hairline-light h-full overflow-hidden rounded-[24px]">
                  <div className="bg-gradient-to-b from-fg/[0.05] to-transparent p-8 pb-2">
                    <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-full ring-1 ring-fg/5">
                      <Image src={p.photo} alt={p.name} fill sizes="220px" className="object-cover" />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
                    <p className="mt-1 text-sm text-fg/55">{p.role}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {p.studies.map((s) => (
                        <li key={s} className="rounded-full bg-fg/[0.05] px-3 py-1 text-xs text-fg/70">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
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
