import { PageHero } from "@/components/ui";
import { sources } from "@/data/site";

export const metadata = { title: "Sources" };

// Every figure on the site, with where it comes from. Linked from the footer only.
export default function SourcesPage() {
  return (
    <div className="tone tone-market">
      <PageHero tag="Sources" label="Figures and references" title="Where the numbers" accent="come from." />
      <div className="mx-auto max-w-3xl px-5 pb-28">
        <dl className="divide-y divide-fg/[0.08] border-y border-fg/[0.08]">
          {sources.map((s) => (
            <div key={s.topic} className="py-8">
              <dt className="text-xl font-semibold tracking-tight">{s.topic}</dt>
              <dd className="mt-3 space-y-3 text-[17px] leading-relaxed text-fg/70">
                {s.items.map((it) => (
                  <p key={it}>{it}</p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
