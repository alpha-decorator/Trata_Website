import Image from "next/image";
import { team } from "@/data/team";

export default function Footer() {
  return (
    <footer className="bg-paper text-center">
      <div className="mx-auto max-w-5xl px-5 py-14">
        <Image src="/brand/trata-logo.png" alt="TRATA" width={140} height={70} className="mx-auto h-14 w-auto" />

        {/* the four people, in the middle of the footer */}
        <ul className="mt-8 flex items-start justify-center gap-5 sm:gap-8">
          {team.map((p) => (
            <li key={p.name} className="flex w-20 flex-col items-center sm:w-24">
              <span className="relative block h-16 w-16 overflow-hidden rounded-full ring-2 ring-brand-orange ring-offset-2 ring-offset-paper sm:h-20 sm:w-20">
                <Image src={p.photo} alt={p.name} fill sizes="80px" className="object-cover" />
              </span>
              <span className="mt-3 text-xs font-medium text-ink">{p.first}</span>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-muted">TRATA · From Impact to Aid</p>
        <p className="mt-1 text-xs text-muted">© {new Date().getFullYear()} TRATA</p>
      </div>
    </footer>
  );
}
