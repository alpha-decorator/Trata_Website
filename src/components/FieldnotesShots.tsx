"use client";

import Image from "next/image";
import { useState } from "react";

// Real screens of Fieldnotes, taken from the app with its built-in example customers (no real interviewees).
const SHOTS = [
  { id: "dashboard", tab: "Dashboard", note: "Overall sentiment, the expert delta and where customers are, on one screen." },
  { id: "customers", tab: "Customers", note: "Every interview in one list, with its tier, score and main point." },
  { id: "reports", tab: "Reports", note: "A report per customer group, each one downloadable as a PDF." },
  { id: "upload", tab: "Add notes", note: "Log a customer by typing notes, pasting a transcript or adding photos of notes." },
];

export default function FieldnotesShots() {
  const [on, setOn] = useState(0);
  return (
    <div data-no-fluid>
      <div role="tablist" aria-label="Fieldnotes screens" className="flex gap-1.5 overflow-x-auto px-4 pt-4 [scrollbar-width:none] md:px-6 md:pt-6">
        {SHOTS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === on}
            onClick={() => setOn(i)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              i === on ? "bg-brand-orange text-white" : "bg-fg/[0.05] text-fg/65 hover:bg-fg/[0.09] hover:text-fg"
            }`}
          >
            {s.tab}
          </button>
        ))}
      </div>
      <div className="px-4 pt-4 md:px-6">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl ring-1 ring-fg/[0.08]">
          {SHOTS.map((s, i) =>
            // one picture per mode: the light screen on the light site, the dark screen in dark mode
            ["", "-dark"].map((mode) => (
              <Image
                key={s.id + mode}
                src={`/fieldnotes/${s.id}${mode}.webp`}
                alt={`Fieldnotes, ${s.tab} screen, shown with example customers`}
                width={1600}
                height={1000}
                unoptimized
                loading={i === 0 ? "eager" : "lazy"}
                className={`absolute inset-0 h-full w-full object-cover object-left-top transition-[opacity,transform] duration-500 ${
                  mode ? "hidden dark:block" : "dark:hidden"
                } ${i === on ? "opacity-100" : "pointer-events-none scale-[1.015] opacity-0"}`}
              />
            )),
          )}
        </div>
        <p className="mt-3 min-h-[2.5rem] text-sm text-fg/60" aria-live="polite">
          {SHOTS[on].note}
        </p>
      </div>
    </div>
  );
}
