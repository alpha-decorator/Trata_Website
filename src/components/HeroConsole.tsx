"use client";

import { motion } from "framer-motion";

/*
  The hero's picture: an "incident record" that tells the TRATA story at a glance, set like a
  printed log (ink lines, small labels, numbered rows). No badges, glows or pulsing dots: the
  user found the earlier dashboard look machine-made. An illustration, not live data.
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

  const line = "color-mix(in srgb, var(--fg) 42%, transparent)";
  const label = { fill: "color-mix(in srgb, var(--fg) 58%, transparent)", fontSize: 10.5, fontWeight: 500 } as const;

  return (
    <div className="scene hairline relative overflow-hidden rounded-3xl">
      {/* title line: says plainly that this is an illustration */}
      <div className="flex items-baseline justify-between gap-4 border-b border-fg/[0.08] px-5 py-3.5">
        <span className="text-[13px] font-semibold tracking-tight text-fg/85">Incident record</span>
        <span className="font-mono text-[11px] text-fg/40">Illustration</span>
      </div>

      {/* map: drawn like a plan, in ink, with the crash as the only orange mark */}
      <div className="border-b border-fg/[0.08]">
        <svg viewBox="0 0 400 190" className="block h-auto w-full" role="img" aria-label="A map: the crash at the centre, with an ambulance, a cab and a family member each linked to it.">
          {/* streets */}
          <g stroke="color-mix(in srgb, var(--fg) 7%, transparent)" strokeWidth="7" strokeLinecap="round">
            <line x1="0" y1="96" x2="400" y2="96" />
            <line x1="70" y1="0" x2="70" y2="190" />
            <line x1="330" y1="0" x2="330" y2="190" />
            <line x1="0" y1="168" x2="400" y2="168" />
          </g>
          {/* hexagon search */}
          <g fill="none" stroke="var(--orange)" strokeOpacity="0.4" strokeWidth="0.9">
            <polygon points={hex(C.x, C.y, 26)} />
            {ring.map((h, i) => (
              <polygon key={i} points={hex(h.x, h.y, 26)} />
            ))}
          </g>
          {/* links */}
          <g fill="none" stroke={line} strokeWidth="1.2" strokeDasharray="3 5">
            <path d={`M${C.x} ${C.y} Q 290 60 330 40`} className="trace-flow" />
            <path d={`M${C.x} ${C.y} Q 130 150 70 150`} className="trace-flow" />
            <path d={`M${C.x} ${C.y} L 262 128`} className="trace-flow" />
          </g>
          {/* ambulance */}
          <g transform="translate(330 40)">
            <rect x="-12" y="-8.5" width="24" height="17" rx="3.5" fill="var(--surface)" stroke={line} />
            <path d="M-4 0h8M0 -4v8" stroke="#d93a2b" strokeWidth="2.2" strokeLinecap="round" />
            <text x="-18" y="3.5" textAnchor="end" {...label}>Ambulance</text>
          </g>
          {/* cab */}
          <g transform="translate(262 128)">
            <rect x="-11" y="-7" width="22" height="14" rx="3.5" fill="var(--surface)" stroke={line} />
            <rect x="-5" y="-3.5" width="10" height="7" rx="1.5" fill={line} />
            <text x="17" y="3.5" {...label}>Nearest cab</text>
          </g>
          {/* family */}
          <g transform="translate(70 150)">
            <circle r="7.5" fill="var(--surface)" stroke={line} />
            <circle cy="-1.8" r="2.2" fill={line} />
            <path d="M-3.8 4.6 a3.8 3.2 0 0 1 7.6 0 z" fill={line} />
            <text x="13" y="-6" {...label}>Family</text>
          </g>
          {/* crash */}
          <circle cx={C.x} cy={C.y} r="5.5" fill="var(--orange)" stroke="var(--page)" strokeWidth="2" />
          <circle cx={C.x} cy={C.y} r="7" fill="none" stroke="var(--orange)" strokeWidth="1.2" className="ping-loop" />
          <text x={C.x} y={C.y - 14} textAnchor="middle" {...label} fill="var(--fg)" fontWeight={600}>Crash</text>
        </svg>
      </div>

      {/* the sequence, set like a log: number, what happened, where it stands */}
      <ol className="divide-y divide-fg/[0.07] px-5">
        {ROWS.map((r, i) => (
          <motion.li
            key={r.t}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.22, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex items-baseline gap-4 py-3"
          >
            <span className={`tabular font-mono text-[11px] ${r.done ? "text-fg/35" : "text-accent"}`}>0{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium tracking-tight text-fg/90">{r.t}</span>
              <span className="mt-0.5 block text-xs text-fg/45">{r.d}</span>
            </span>
            <span className={`shrink-0 text-[11px] ${r.done ? "text-fg/40" : "font-medium text-accent"}`}>{r.done ? "Done" : "Under way"}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
