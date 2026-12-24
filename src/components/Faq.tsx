import { faq } from "@/data/site";
import { SectionHeader } from "./ui";

// Questions and short answers, heading on the left and the list on the right. Plain <details>, so it
// works without scripts and with a keyboard; one stays open at a time (they share a name).
export default function Faq() {
  return (
    <section className="border-t border-fg/[0.07] px-5 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr]">
        <SectionHeader eyebrow="Questions" title="Short answers." />
        <div className="border-t border-fg/10">
          {faq.map((f, i) => (
            <details key={f.q} name="faq" open={i === 0} className="faq group border-b border-fg/10">
              <summary className="press flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold tracking-tight sm:text-xl">
                {f.q}
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-fg/45 transition-transform duration-500 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M6 9.5l6 6 6-6" />
                </svg>
              </summary>
              <p className="max-w-2xl pb-6 pr-10 text-[17px] leading-relaxed text-fg/65">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
