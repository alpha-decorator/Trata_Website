import Reveal from "./Reveal";
import { recognition } from "@/data/site";

// Where TRATA stands with IIT Madras: pre-incubation and awards. The facts live in data/site.ts.
// `compact` is the slim band under the Home hero; the full version sits on the About page.
// Plain type and one orange rule: no icons, so it reads as a record, not as decoration.

export default function Recognition({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <ul className="mx-auto grid max-w-6xl gap-x-10 gap-y-6 sm:grid-cols-2">
        {recognition.map((r, i) => (
          <Reveal as="li" key={r.title} delay={i * 0.08} className="border-l-2 border-accent pl-5">
            <span className="block text-sm font-semibold text-accent">{r.tag}</span>
            <span className="mt-0.5 block text-xl font-semibold tracking-tight">{r.title}</span>
            <span className="block text-sm text-fg/55">{r.detail}</span>
          </Reveal>
        ))}
      </ul>
    );

  return (
    <ul className="grid max-w-4xl gap-4 md:grid-cols-2">
      {recognition.map((r, i) => (
        <Reveal as="li" key={r.title} delay={i * 0.08} className="hairline-light flex h-full flex-col rounded-2xl border-l-2 border-accent p-6">
          <p className="text-sm font-semibold text-accent">{r.tag}</p>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight">{r.title}</h3>
          <p className="text-sm text-fg/55">{r.detail}</p>
          {r.note && <p className="mt-3 text-[15px] leading-relaxed text-fg/65">{r.note}</p>}
        </Reveal>
      ))}
    </ul>
  );
}
