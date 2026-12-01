"use client";

import { useEffect, useState } from "react";

// An illustrative serial-monitor readout: a ride, a pothole that is ignored,
// then a crash that is detected and alerted. Not real device output.
const LINES: { t: string; tone?: "warn" | "hot" | "ok" }[] = [
  { t: "[boot]   TRATA box v1 · sensors online", tone: "ok" },
  { t: "[gnss]   location fix acquired" },
  { t: "[ride]   logging · 42 km/h" },
  { t: "[event]  bump → pothole · ignored, kept as training data", tone: "warn" },
  { t: "[ride]   logging · 47 km/h" },
  { t: "[event]  IMPACT · front pain point", tone: "hot" },
  { t: "[decide] serious crash · severity: high", tone: "hot" },
  { t: "[alert]  location locked · phone (BLE) → backend", tone: "ok" },
  { t: "[log]    record saved · survives power loss", tone: "ok" },
];

const color = { warn: "text-sub", hot: "text-accent", ok: "text-[#7ee2b8]" } as const;

export default function SerialMonitor() {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const t = setTimeout(() => setShown(LINES.length), 0);
      return () => clearTimeout(t);
    }
    const id = setInterval(() => setShown((n) => (n >= LINES.length + 4 ? 0 : n + 1)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <figure className="screen bp-card overflow-hidden rounded-xl font-mono text-[12.5px] leading-6 sm:text-sm">
      <div className="flex items-center justify-between border-b border-sub/22 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-sub">
        <span>serial monitor · 115200 baud</span>
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2 w-2 rounded-full bg-sub/40" />
          <i className="h-2 w-2 rounded-full bg-sub/40" />
          <i className="h-2 w-2 rounded-full bg-brand-orange" />
        </span>
      </div>
      <pre className="min-h-[15rem] overflow-x-auto whitespace-pre px-4 py-3" aria-live="off">
        {LINES.slice(0, Math.min(shown, LINES.length)).map((l) => (
          <div key={l.t} className={l.tone ? color[l.tone] : "text-fg/80"}>
            {l.t}
          </div>
        ))}
        <span className="caret text-accent">▌</span>
      </pre>
      <figcaption className="border-t border-sub/22 px-4 py-2 text-[11px] text-sub/70">
        Illustrative readout, not recorded device output.
      </figcaption>
    </figure>
  );
}
