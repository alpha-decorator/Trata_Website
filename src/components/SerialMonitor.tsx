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

const color = { warn: "text-sub", hot: "text-accent", ok: "text-[var(--ok)]" } as const;

/*
  The "agentic build": instead of one typewriter, three cursors build the readout together.
  Each takes every third line, flies to it and types it, so the log fills in from several
  places at once. A cursor is labelled with the tag of the line it is writing.
  Everything is a pure function of one tick counter.
*/
const AGENTS = ["#f39200", "#2bb88a", "#5b8def"];
const TICK_MS = 34;
const TRAVEL = 12; // ticks a cursor takes to fly to its next line
const STAGGER = 9; // ticks between the cursors starting
const HOLD = 130; // ticks the finished log stays before it rebuilds

// for every line: who writes it, and the tick on which typing starts
const PLAN = (() => {
  const free = AGENTS.map((_, a) => a * STAGGER);
  return LINES.map((l, i) => {
    const agent = i % AGENTS.length;
    const start = free[agent] + TRAVEL;
    free[agent] = start + l.t.length;
    return { agent, start, end: free[agent] };
  });
})();
const TOTAL = Math.max(...PLAN.map((q) => q.end));
const tagOf = (t: string) => t.slice(1, t.indexOf("]"));

/*
  Under the log, the same ride as a trace drawn in plain characters, scrolling right to left in
  step with the lines above: road noise, a small bump at the pothole, one tall spike at the
  impact, then stillness. Illustrative, like the log: a shape, with no scale or values.
*/
const COLS = 46;
const ROWS = 5;
const PER_COL = 4; // ticks per character column
const IMPACT = PLAN[5].start;
// the three cursors type the pothole and impact lines almost together, so on the trace the
// pothole is simply placed a little earlier in the ride, where it can be told apart
const POTHOLE = IMPACT - PER_COL * 15;
// the trace stops a little after the impact, with the spike still in view, until the log rebuilds
const TRACE_STOP = IMPACT + PER_COL * 12;
function motionAt(tk: number) {
  if (tk < 0) return 0.05;
  if (tk >= IMPACT) {
    const d = tk - IMPACT;
    return Math.max(0.03, Math.exp(-d / 6) * (0.55 + 0.45 * Math.abs(Math.cos(d * 0.55))));
  }
  const noise = 0.5 + 0.5 * Math.sin(tk * 12.9898) * Math.sin(tk * 4.1414 + 1.3);
  return Math.min(1, 0.04 + 0.1 * noise + 0.42 * Math.exp(-(((tk - POTHOLE) / 5) ** 2)));
}
function trace(now: number) {
  const base = Math.floor(now / PER_COL) * PER_COL;
  const levels = Array.from({ length: COLS }, (_, j) => Math.round(motionAt(base - (COLS - 1 - j) * PER_COL) * ROWS * 2));
  const rows: string[] = [];
  for (let r = ROWS - 1; r >= 0; r--) {
    rows.push(levels.map((lv) => (lv >= 2 * r + 2 ? "|" : lv === 2 * r + 1 ? "." : r === 0 ? "_" : " ")).join(""));
  }
  return rows.join("\n");
}

export default function SerialMonitor() {
  const [tick, setTick] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setStill(true), 0);
      return () => clearTimeout(t);
    }
    const id = setInterval(() => setTick((n) => (n >= TOTAL + HOLD ? 0 : n + 1)), TICK_MS);
    return () => clearInterval(id);
  }, []);

  const typed = (i: number) => (still ? LINES[i].t.length : Math.max(0, Math.min(LINES[i].t.length, tick - PLAN[i].start)));
  const building = !still && tick < TOTAL;

  // where each cursor is now: on the line it is typing, or flying to its next one
  const cursors = AGENTS.map((c, a) => {
    const mine = PLAN.map((q, i) => ({ ...q, i })).filter((q) => q.agent === a);
    const k = mine.findIndex((q) => tick < q.end);
    if (k < 0) return null;
    const cur = mine[k];
    const prev = mine[k - 1];
    const col = Math.max(0, tick - cur.start);
    if (tick >= cur.start) return { c, line: cur.i, col, label: tagOf(LINES[cur.i].t) };
    // in flight from the end of the previous line (or from below the log) to the start of this one
    const f = 1 - (cur.start - tick) / TRAVEL;
    const e = f <= 0 ? 0 : f * f * (3 - 2 * f);
    const from = prev ? { line: prev.i, col: LINES[prev.i].t.length } : { line: LINES.length + 1, col: 18 + a * 12 };
    return { c, line: from.line + (cur.i - from.line) * e, col: from.col * (1 - e), label: tagOf(LINES[cur.i].t) };
  });

  return (
    <figure className="bp-card overflow-hidden rounded-xl font-mono text-[13px] leading-6 sm:text-sm">
      <div className="flex items-center justify-between border-b border-sub/22 px-4 py-2 text-[13px] text-sub">
        <span>serial monitor · 115200 baud</span>
        <span className="flex items-center gap-1.5" aria-hidden>
          {AGENTS.map((c, a) => (
            <i key={c} className="h-2 w-2 rounded-full transition-opacity" style={{ background: c, opacity: building && cursors[a] ? 1 : 0.35 }} />
          ))}
        </span>
      </div>
      <div className="relative">
        <pre className="min-h-[15rem] overflow-x-auto whitespace-pre-wrap break-words px-4 py-3 sm:whitespace-pre" aria-live="off">
          {LINES.map((l, i) => (
            <div key={l.t} className={`min-h-6 ${l.tone ? color[l.tone] : "text-fg/80"}`}>
              {l.t.slice(0, typed(i))}
            </div>
          ))}
          {/* always in the layout, so the box keeps its height while the log rebuilds */}
          <span className={`caret text-accent ${building ? "invisible" : ""}`}>▌</span>
        </pre>
        {/* the cursors (wide screens only: on a phone the lines wrap, so there the text simply types) */}
        {building &&
          cursors.map(
            (q, a) =>
              q && (
                <span
                  key={a}
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-0 hidden sm:block"
                  style={{ transform: `translate(calc(1rem + ${q.col.toFixed(2)}ch), calc(0.75rem + ${(q.line * 1.5).toFixed(3)}rem))` }}
                >
                  <span className="block h-6 w-[2px]" style={{ background: q.c }} />
                  <span className="absolute left-1 top-5 whitespace-nowrap rounded-full px-2 text-[10px] font-semibold leading-4 text-black" style={{ background: q.c }}>
                    {q.label}
                  </span>
                </span>
              ),
          )}
      </div>
      <div aria-hidden className="flex items-end gap-3 border-t border-sub/22 px-4 py-2.5 text-sub">
        <span className="shrink-0">motion</span>
        {/* anchored to the right, so a narrow phone simply shows the most recent part */}
        <div className="flex min-w-0 flex-1 justify-end overflow-hidden">
          <pre className="shrink-0 leading-[1.1] text-fg/70">{trace(still ? TRACE_STOP : Math.min(tick, TRACE_STOP))}</pre>
        </div>
      </div>
      <figcaption className="border-t border-sub/22 px-4 py-2.5 font-sans text-sm text-sub/80">
        Illustrative readout, not recorded device output.
      </figcaption>
    </figure>
  );
}
