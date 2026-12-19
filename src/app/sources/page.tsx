import Reveal from "@/components/Reveal";
import { PageHero } from "@/components/ui";
import { sources } from "@/data/site";

export const metadata = { title: "Sources" };

// Every figure on the site, with where it comes from. Linked from the footer only.
// Set like the reference page of a printed report: the subject on the left, and each
// reference on the right as one large link that opens the source itself.
export default function SourcesPage() {
  return (
    <div className="tone tone-market">
      <PageHero tag="Sources" label="Figures and references" title="Where the numbers" accent="come from." />
      <div className="mx-auto max-w-6xl px-5 pb-28">
        {sources.map((s, i) => (
          <Reveal
            key={s.topic}
            delay={i * 0.06}
            className="grid gap-x-12 gap-y-5 border-t border-fg/[0.1] py-10 md:grid-cols-[15rem_1fr] md:py-12"
          >
            {/* beside a long list the subject stays in view under the header (wide screens) */}
            <h2 className="headline text-2xl md:sticky md:top-24 md:self-start md:text-[1.75rem]">{s.topic}</h2>
            <div>
              <ul className="-mt-4 divide-y divide-fg/[0.08]">
                {s.items.map((it) => (
                  <li key={it.title}>
                    {it.href ? (
                      <a href={it.href} target="_blank" rel="noopener noreferrer" className="press group flex items-start justify-between gap-6 py-4">
                        <span>
                          <span className="block text-[19px] font-medium leading-snug tracking-tight underline-offset-4 group-hover:underline">{it.title}</span>
                          <span className="mt-1.5 block text-[15px] leading-relaxed text-fg/60">{it.by}</span>
                        </span>
                        <span aria-hidden className="mt-0.5 text-xl text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <div className="py-4">
                        <p className="text-[19px] font-medium leading-snug tracking-tight">{it.title}</p>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-fg/60">{it.by}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {s.note && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-fg/60">{s.note}</p>}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
