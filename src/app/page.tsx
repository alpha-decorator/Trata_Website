import Image from "next/image";
import Reveal from "@/components/Reveal";
import { team } from "@/data/team";

export default function ThankYouPage() {
  return (
    <>
      {/* FRONT: TRATA logo */}
      <section className="flex min-h-[88svh] flex-col items-center justify-center bg-paper px-5 pt-16 text-center">
        <Reveal>
          <Image src="/brand/trata-logo.png" alt="TRATA — From Impact to Aid" width={560} height={280} priority className="mx-auto h-auto w-72 md:w-[28rem]" />
        </Reveal>
        <Reveal delay={0.15}>
          <h1 className="headline mt-6 text-6xl md:text-8xl">
            Thank <span className="text-brand-orange">you.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-xl text-muted md:text-2xl">
            To the four people who built TRATA, one second at a time.
          </p>
        </Reveal>
      </section>

      {/* THE FOUR */}
      <section className="bg-mist px-5 py-28">
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2">
          {team.map((p, i) => (
            <Reveal key={p.name} delay={(i % 2) * 0.1}>
              <article className="flex h-full flex-col items-center rounded-[28px] bg-white p-9 text-center">
                <div className="relative h-36 w-36 overflow-hidden rounded-full ring-4 ring-brand-orange ring-offset-4 ring-offset-white">
                  <Image src={p.photo} alt={p.name} fill sizes="144px" className="object-cover" />
                </div>
                <h2 className="mt-6 text-2xl font-semibold tracking-tight">{p.name}</h2>
                <ul className="mt-3 flex flex-wrap justify-center gap-2">
                  {p.studies.map((s) => (
                    <li key={s} className="rounded-full bg-mist px-3 py-1 text-xs text-muted">{s}</li>
                  ))}
                </ul>
                <p className="mt-5 text-lg leading-relaxed text-ink/80">
                  <span className="font-semibold text-ink">Thank you, {p.first}.</span> {p.thanks}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* LAST WORD */}
      <section className="bg-black px-5 py-36 text-center text-white md:py-48">
        <Reveal>
          <p className="headline mx-auto max-w-4xl text-4xl md:text-7xl">
            Thank you, <span className="text-brand-orange">Ashutosh.</span>
            <br />
            Thank you for everything.
          </p>
        </Reveal>
      </section>
    </>
  );
}
