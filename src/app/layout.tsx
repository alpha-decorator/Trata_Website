import type { Metadata } from "next";
import { Geist, Geist_Mono, Caveat } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { FluidCursor } from "@/components/fx";

// Geist: a clean, modern grotesque close in spirit to Apple's own, set large and tight for headings.
// Geist Mono for device output, and a hand for the notes on Discovery.
const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });
const hand = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

export const metadata: Metadata = {
  // KEEP THIS until the provisional patent is filed: it asks search engines not to list the site.
  robots: { index: false, follow: false },
  title: { default: "TRATA — Every second after impact matters", template: "%s — TRATA" },
  description:
    "TRATA detects a serious crash, raises help in parallel and keeps everyone connected until the victim is handed over to a hospital.",
};

// Runs before the first paint: the visitor's saved choice, else light.
const MODE_SCRIPT = `try{var m=localStorage.getItem("trata-mode");document.documentElement.dataset.mode=m==="dark"?"dark":"light"}catch(e){}` +
  // the Home opening plays once per visit, and only when the visit starts on Home
  `try{if(location.pathname!=="/"||sessionStorage.getItem("trata-intro")){document.documentElement.dataset.intro="done"}sessionStorage.setItem("trata-intro","1")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-mode="light"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${body.variable} ${mono.variable} ${hand.variable} antialiased`}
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
