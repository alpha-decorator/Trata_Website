import Image from "next/image";
import { FIELDNOTES_URL } from "@/data/site";
import Reveal from "./Reveal";
import { Button } from "./ui";

// Roadmap: Fieldnotes in full view, beside a real screen of it. The screen lies flat and readable
// (never tilt it) and follows the site's mode. The note about example customers has to stay with it.
export default function FieldnotesBand() {
  return (
    <Reveal className="hairline mt-5 overflow-hidden rounded-3xl">
      <div className="grid lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col items-start justify-center p-7 md:p-11">
          <h3 className="headline text-[1.75rem] leading-[1.12] md:text-4xl">
            Fieldnotes. <span className="text-fg/45">Where every interview is logged and analysed.</span>
          </h3>
          <p className="mt-4 text-[17px] leading-relaxed text-fg/65">The website we built for our own discovery: a call or a note becomes sentiment, topics and a report.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href={FIELDNOTES_URL} label="Open Fieldnotes ↗" external />
            <Button href="/discovery/#fieldnotes" label="See inside" variant="secondary" />
          </div>
          <p className="mt-5 text-sm text-fg/55">Sign-in required. Shown with example customers.</p>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden border-t border-fg/10 lg:ml-2 lg:mt-11 lg:aspect-auto lg:min-h-[24rem] lg:rounded-tl-2xl lg:border-l">
          {["", "-dark"].map((mode) => (
            <Image
              key={mode}
              src={`/fieldnotes/dashboard${mode}.webp`}
              alt="Fieldnotes, Dashboard screen, shown with example customers"
              width={1600}
              height={1000}
              unoptimized
              className={`absolute inset-0 h-full w-full object-cover object-left-top ${mode ? "hidden dark:block" : "dark:hidden"}`}
            />
          ))}
        </div>
      </div>
    </Reveal>
  );
}
