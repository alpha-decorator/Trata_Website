"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

// Real screens of Fieldnotes, taken from the app with its built-in example customers (no real interviewees).
const SHOTS = [
  { id: "dashboard", tab: "Dashboard", note: "Overall sentiment, the expert delta and where customers are, on one screen." },
  { id: "customers", tab: "Customers", note: "Every interview in one list, with its tier, score and main point." },
  { id: "reports", tab: "Reports", note: "A report per customer group, each one downloadable as a PDF." },
  { id: "upload", tab: "Add notes", note: "Log a customer by typing notes, pasting a transcript or adding photos of notes." },
];

const EASE = [0.2, 0.8, 0.2, 1] as const;

// The screen always stays flat and fully readable: nothing tilts, bends or follows the pointer
// (the user found a 3D tilt annoying because the whole screen could not be read, and before that
// asked for the dissolve into pieces to go, Dec 2026). The motion is small and calm:
// - the screen is uncovered once, from the top down, when it scrolls into view;
// - changing tab slides the new screen in from the side the tab is on while the old one fades,
//   one band of light crosses the glass, and the orange tab marker glides across.
// Transforms, clip and opacity only, so it stays smooth on phones.
export default function FieldnotesShots() {
  const [on, setOn] = useState(0);
  const [from, setFrom] = useState(0);
  const reduce = useReducedMotion();
  // +1 when moving to a tab on the right, -1 to the left: the new screen arrives from that side
  const dir = on >= from ? 1 : -1;
  const pick = (i: number) => {
    if (i === on) return;
    setFrom(on);
    setOn(i);
  };

  return (
    <div data-no-fluid>
      <div role="tablist" aria-label="Fieldnotes screens" className="flex gap-1.5 overflow-x-auto px-4 pt-4 [scrollbar-width:none] md:px-6 md:pt-6">
        {SHOTS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === on}
            onClick={() => pick(i)}
            className={`tap relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${
              i === on ? "text-white" : "bg-fg/[0.05] text-fg/65 hover:bg-fg/[0.09] hover:text-fg"
            }`}
          >
            {/* the orange marker glides from tab to tab */}
            {i === on &&
              (reduce ? (
                <span className="absolute inset-0 rounded-full bg-brand-orange" />
              ) : (
                <motion.span layoutId="fn-tab" className="absolute inset-0 rounded-full bg-brand-orange" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
              ))}
            <span className="relative">{s.tab}</span>
          </button>
        ))}
      </div>

      <div className="px-4 pt-5 md:px-6 md:pt-6">
        {/* The outer box is what gets watched for coming into view. It must not be the clipped box:
            a box that is fully clipped away counts as not visible, so it would never be uncovered. */}
        <motion.div className="relative" initial={reduce ? false : "covered"} whileInView="shown" viewport={{ once: true, margin: "-60px" }}>
          <motion.div
            className="relative aspect-[16/10]"
            variants={{
              covered: { clipPath: "inset(0% 0% 100% 0% round 12px)", opacity: 0.4, y: 18 },
              shown: { clipPath: "inset(-10% -10% -20% -10% round 12px)", opacity: 1, y: 0 },
            }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <div className="absolute inset-0 overflow-hidden rounded-xl bg-surface shadow-[0_1px_0_var(--glass-hi)_inset,0_30px_60px_-30px_rgba(0,0,0,0.35)] ring-1 ring-fg/[0.1]">
              {SHOTS.map((s, i) => {
                const active = i === on;
                return (
                  // each screen has its own layer: the one on show slides in over the one that is fading
                  <motion.div
                    key={s.id}
                    className="absolute inset-0"
                    style={{ zIndex: active ? 2 : 1, pointerEvents: active ? "auto" : "none" }}
                    initial={false}
                    animate={reduce ? { opacity: active ? 1 : 0 } : { opacity: active ? 1 : 0, x: active ? ["" + dir * 5 + "%", "0%"] : "0%" }}
                    transition={active ? { duration: 0.7, ease: EASE } : { duration: 0.5, ease: "easeOut" }}
                  >
                    {/* one picture per mode: the light screen on the light site, the dark screen in dark mode */}
                    {["", "-dark"].map((mode) => (
                      <Image
                        key={mode}
                        src={`/fieldnotes/${s.id}${mode}.webp`}
                        alt={`Fieldnotes, ${s.tab} screen, shown with example customers`}
                        width={1600}
                        height={1000}
                        unoptimized
                        loading={i === 0 ? "eager" : "lazy"}
                        className={`absolute inset-0 h-full w-full object-cover object-left-top ${mode ? "hidden dark:block" : "dark:hidden"}`}
                      />
                    ))}
                  </motion.div>
                );
              })}
              {/* one band of light crosses the glass each time the screen changes */}
              {!reduce && (
                <motion.span
                  key={on}
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[45%]"
                  style={{ background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.22) 45%, rgba(255,255,255,0.34) 50%, rgba(255,255,255,0.22) 55%, transparent 100%)" }}
                  initial={{ x: "-110%", opacity: 0 }}
                  animate={{ x: "330%", opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.15, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
        <p className="mt-3 min-h-[2.5rem] text-sm text-fg/60" aria-live="polite">
          {SHOTS[on].note}
        </p>
      </div>
    </div>
  );
}
