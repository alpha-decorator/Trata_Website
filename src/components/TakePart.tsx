import { CONTACT_EMAIL, takePart } from "@/data/site";
import Reveal from "./Reveal";
import { SectionHeader } from "./ui";

// Discovery: two ways in, side by side, each opening an email that already says what it is about.
export default function TakePart() {
  return (
    <section className="px-5 pb-24 pt-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeader eyebrow="Take part" title="Help us get this right." />
        <Reveal className="mt-12 grid gap-14 md:grid-cols-2 md:gap-16">
          {takePart.map((t, i) => (
            <div key={t.title} className="flex flex-col items-start border-t border-fg/15 pt-7">
              <h3 className="headline text-[1.6rem] leading-[1.15] sm:text-3xl">
                {t.title} <span className="block text-fg/45">{t.line}</span>
              </h3>
              <p className="mt-4 mb-8 text-[17px] leading-relaxed text-fg/65">{t.body}</p>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.subject)}`}
                className={`press mt-auto inline-flex min-h-11 items-center rounded-full px-[22px] py-2 text-[17px] ${i === 0 ? "bg-cta text-cta-ink hover:bg-cta-hover" : "glass-pill text-fg"}`}
              >
                {t.cta}
              </a>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
