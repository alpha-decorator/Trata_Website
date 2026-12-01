import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Fraunces, Caveat } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { FluidCursor } from "@/components/fx";

// One family per page tone: Inter everywhere, mono for the engineering page,
// a serif for the editorial pages, a hand for the field notebook.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const serif = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });
const hand = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

export const metadata: Metadata = {
  // KEEP THIS until the provisional patent is filed: it asks search engines not to list the site.
  robots: { index: false, follow: false },
  title: { default: "TRATA — Every second after impact matters", template: "%s — TRATA" },
  description:
    "TRATA detects a serious crash, raises help in parallel and keeps everyone connected until the victim is handed over to a hospital.",
};

// Runs before the first paint: the visitor's saved choice, else light.
const MODE_SCRIPT = `try{var m=localStorage.getItem("trata-mode");document.documentElement.dataset.mode=m==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-mode="light"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${mono.variable} ${serif.variable} ${hand.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <Nav />
        <FluidCursor />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
