import Reveal from "./Reveal";
import { recognition } from "@/data/site";

// Where TRATA stands with IIT Madras: pre-incubation and awards. The facts live in data/site.ts.
// `compact` is the slim band under the Home hero; the full version sits on the Team page.

const ICONS = {
  incubator: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="M7 10.5V15c0 1.4 2.2 2.8 5 2.8s5-1.4 5-2.8v-4.5" />
      <path d="M21 8v5" />
    </svg>
  ),
  award: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.9 3.4M17 6h2.5a2.5 2.5 0 0 1-2.9 3.4" />
      <path d="M12 13v4M8.5 20h7M10 17h4" />
    </svg>
  ),
};

export default function Recognition({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <ul className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2">
        {recognition.map((r, i) => (
          <Reveal as="li" key={r.title} delay={i * 0.08} className="hairline flex items-center gap-4 rounded-2xl p-4 sm:p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-orange/10 text-accent ring-1 ring-brand-orange/20">{ICONS[r.icon]}</span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">{r.tag}</span>
              <span className="block text-[17px] font-semibold tracking-tight">{r.title}</span>
              <span className="block text-sm text-fg/55">{r.detail}</span>
            </span>
          </Reveal>
        ))}
      </ul>
    );

  return (
    <ul className="grid max-w-4xl gap-4 md:grid-cols-2">
      {recognition.map((r, i) => (
        <Reveal as="li" key={r.title} delay={i * 0.08} className="hairline-light flex h-full flex-col rounded-[20px] p-6">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-orange/10 text-accent ring-1 ring-brand-orange/20">{ICONS[r.icon]}</span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">{r.tag}</p>
          <h3 className="mt-1 text-xl font-semibold tracking-tight">{r.title}</h3>
          <p className="text-sm text-fg/55">{r.detail}</p>
          {r.note && <p className="mt-3 text-[15px] leading-relaxed text-fg/65">{r.note}</p>}
        </Reveal>
      ))}
    </ul>
  );
}
