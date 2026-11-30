import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  // KEEP THIS until the provisional patent is filed: it asks search engines not to list the site.
  robots: { index: false, follow: false },
  title: "Thank you — TRATA",
  description:
    "A thank-you to the four people who built TRATA: Ashutosh, Faizal, Aryan and Paridhi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
