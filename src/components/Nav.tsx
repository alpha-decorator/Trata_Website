import Image from "next/image";
import Link from "next/link";

// A thin bar with just the logo: this is a one-page site now.
export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-center px-5">
        <Link href="/" aria-label="TRATA">
          <Image src="/brand/trata-logo.png" alt="TRATA" width={110} height={56} className="h-8 w-auto" priority />
        </Link>
      </div>
    </header>
  );
}
