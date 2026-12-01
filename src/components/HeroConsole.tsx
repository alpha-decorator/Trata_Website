"use client";

import { motion } from "framer-motion";

/*
  The hero's product shot: a calm "incident console" that tells the TRATA story at a
  glance. Concept illustration, not live data.
*/

const ROWS = [
  { t: "Crash detected", d: "On the vehicle, offline", done: true },
  { t: "Alert sent", d: "Phone → cell tower → TRATA", done: true },
  { t: "Location link shared", d: "Ambulance · cab driver · family", done: true },
  { t: "Help moving in parallel", d: "Ambulance and nearest cab, together", done: false },
];

// flat-top hexagon around (cx, cy)
const hex = (cx: number, cy: number, s: number) =>
  Array.from({ length: 6 }, (_, i) => `${(cx + s * Math.cos((Math.PI / 3) * i)).toFixed(1)},${(cy + s * Math.sin((Math.PI / 3) * i)).toFixed(1)}`).join(" ");

export default function HeroConsole() {
  const C = { x: 200, y: 96 };
  const ring = Array.from({ length: 6 }, (_, i) => ({
    x: C.x + Math.sqrt(3) * 26 * Math.cos((Math.PI / 3) * i + Math.PI / 6),
    y: C.y + Math.sqrt(3) * 26 * Math.sin((Math.PI / 3) * i + Math.PI / 6),
  }));

  return (
    <div className="relative">
      {/* glow behind the card */}
      <div aria-hidden className="absolute -inset-8 hidden rounded-[48px] bg-brand-orange/[0.07] blur-3xl dark:block" />
      <div className="scene relative overflow-hidden rounded-[28px] dark:ring-1 dark:ring-fg/10">
        {/* window bar */}
        <div className="flex items-center justify-between border-b border-fg/[0.07] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-orange opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-orange" />
            </span>
            <span className="text-[13px] font-medium text-fg/85">Incident</span>
            <span className="rounded-full bg-fg/[0.06] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-fg/45">Concept</span>
          </div>
          <svg viewBox="0 0 120 24" className="h-5 w-24" aria-hidden>
            <path className="draw" pathLength={1} d="M0 14 H46 L52 14 L56 6 L61 22 L67 1 L73 18 L78 14 H120" fill="none" stroke="var(--orange)" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </div>

        {/* mini map */}
        <div className="relative border-b border-fg/[0.07]">
          <svg viewBox="0 0 400 190" className="block h-auto w-full" aria-hidden>
            <defs>
              <radialGradient id="hc-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f39200" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#f39200" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* streets */}
            <g stroke="color-mix(in srgb, var(--fg) 6%, transparent)" strokeWidth="8" strokeLinecap="round">
              <line x1="0" y1="96" x2="400" y2="96" />
              <line x1="70" y1="0" x2="70" y2="190" />
              <line x1="330" y1="0" x2="330" y2="190" />
              <line x1="0" y1="168" x2="400" y2="168" />
            </g>
            {/* hexagon search */}
            <g fill="rgba(243,146,0,0.05)" stroke="#f39200" strokeOpacity="0.35" strokeWidth="1">
              <polygon points={hex(C.x, C.y, 26)} />
              {ring.map((h, i) => (
                <polygon key={i} points={hex(h.x, h.y, 26)} />
              ))}
            </g>
            <circle cx={C.x} cy={C.y} r="60" fill="url(#hc-glow)" />
            {/* links */}
            <g fill="none" stroke="var(--ok)" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.8">
              <path d={`M${C.x} ${C.y} Q 290 60 330 40`} className="trace-flow" />
              <path d={`M${C.x} ${C.y} Q 130 150 70 150`} className="trace-flow" />
              <path d={`M${C.x} ${C.y} L 262 128`} className="trace-flow" />
            </g>
            {/* ambulance */}
            <g transform="translate(330 40)">
              <rect x="-13" y="-9" width="26" height="18" rx="4" fill="#fff" stroke="color-mix(in srgb, var(--fg) 22%, transparent)" />
              <path d="M-4 0h8M0 -4v8" stroke="#e5412d" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            {/* cab */}
            <g transform="translate(262 128)">
              <rect x="-11" y="-7" width="22" height="14" rx="3.5" fill="#ffc861" />
              <rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="#0b0d12" opacity="0.55" />
            </g>
            {/* family */}
            <g transform="translate(70 150)" fill="var(--ok)">
              <circle cy="-4" r="4" />
              <path d="M-7 8 a7 6 0 0 1 14 0 z" />
            </g>
            {/* crash */}
            <circle cx={C.x} cy={C.y} r="7" fill="#f39200" stroke="#0b0d12" strokeWidth="2" />
            <circle cx={C.x} cy={C.y} r="7" fill="none" stroke="#f39200" strokeWidth="1.5" className="ping-loop" />
          </svg>
        </div>

        {/* timeline */}
        <ol className="space-y-1 p-3">
          {ROWS.map((r, i) => (
            <motion.li
              key={r.t}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.25, duration: 0.5, ease: "easeOut" }}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${r.done ? "" : "bg-fg/[0.04]"}`}
            >
              {r.done ? (
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--ok)]/15">
                  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
                    <path d="M2.5 6.2 L5 8.5 L9.5 3.5" fill="none" stroke="var(--ok)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              ) : (
                <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                  <span className="absolute h-5 w-5 animate-ping rounded-full bg-brand-orange/40" />
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium text-fg/90">{r.t}</span>
                <span className="block truncate text-xs text-fg/45">{r.d}</span>
              </span>
              <span className={`text-[11px] font-medium ${r.done ? "text-fg/35" : "text-brand-orange"}`}>{r.done ? "Done" : "Live"}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
