"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { Tilt } from "./fx";

// Small hand-made touches for the Discovery page: pen strokes that draw themselves, and a pinboard.

const VIEW = { once: true, margin: "-60px" } as const;

// A pen underline that draws itself under a word or two when it scrolls into view.
export function Underline({ children, delay = 0.35 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.16em] left-0 h-[0.22em] w-full overflow-visible">
        <motion.path
          d="M3 9 C 40 3, 78 12, 112 7 S 172 4, 197 8"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={VIEW}
          transition={{ duration: 0.9, delay, ease: [0.3, 0, 0.2, 1] }}
        />
      </svg>
    </span>
  );
}

// Tally marks drawn stroke by stroke: groups of four, crossed by a fifth.
export function Tally({ count, delay = 0 }: { count: number; delay?: number }) {
  const reduce = useReducedMotion();
  const groups = Math.ceil(count / 5);
  let order = 0;
  const stroke = (key: string, x1: number, y1: number, x2: number, y2: number, cross: boolean) => {
    const at = delay + 0.25 + order++ * 0.09;
    return (
      <motion.line
        key={key}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={cross ? "var(--accent)" : "var(--fg)"}
        strokeOpacity={cross ? 1 : 0.7}
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={VIEW}
        transition={{ duration: cross ? 0.28 : 0.2, delay: at, ease: "easeOut" }}
      />
    );
  };
  return (
    <svg viewBox={`0 0 ${groups * 46} 40`} className="h-8" style={{ width: groups * 46 }} aria-label={`up to ${count}`} role="img" strokeWidth="2.5" strokeLinecap="round">
      {Array.from({ length: groups }, (_, g) => {
        const n = Math.min(5, count - g * 5);
        const ox = g * 46 + 4;
        return (
          <g key={g}>
            {Array.from({ length: Math.min(n, 4) }, (_, k) => stroke(`${g}-${k}`, ox + k * 8, 6 + (k % 2), ox + k * 8 + 1, 34 - (k % 2), false))}
            {n === 5 && stroke(`${g}-x`, ox - 4, 28, ox + 30, 10, true)}
          </g>
        );
      })}
    </svg>
  );
}

// A checklist that ticks itself off, one line after the other.
export function TickList({ items }: { items: readonly string[] }) {
  const reduce = useReducedMotion();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((m, i) => (
        <motion.li
          key={m}
          className="flex items-center gap-3 rounded-2xl bg-page p-4 text-[15px] font-medium"
          initial={reduce ? false : { opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VIEW}
          transition={{ duration: 0.5, delay: 0.15 + i * 0.16, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <motion.span
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-orange/15"
            initial={reduce ? false : { scale: 0.4 }}
            whileInView={{ scale: 1 }}
            viewport={VIEW}
            transition={{ type: "spring", stiffness: 420, damping: 14, delay: 0.3 + i * 0.16 }}
          >
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
              <motion.path
                d="M2.5 6.2 L5 8.5 L9.5 3.5"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduce ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={VIEW}
                transition={{ duration: 0.35, delay: 0.45 + i * 0.16 }}
              />
            </svg>
          </motion.span>
          {m}
        </motion.li>
      ))}
    </ul>
  );
}

// The open questions, pinned to a board. Each note drops onto its pin and swings to rest;
// it still leans toward the cursor or a finger (Tilt).
const LEAN = [-2.4, 1.6, -1.2, 2.2, -1.8, 1.2];
const PAPER = ["#fff6b3", "#ffe0cc", "#dcf1ff", "#e6f8d9", "#fff6b3", "#f3e4ff"];

export function NoteBoard({ notes }: { notes: readonly string[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="noteboard relative rounded-3xl p-5 sm:p-8 md:p-10" data-no-fluid>
      <div className="mb-6 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-fg/45 md:mb-8">
        <span>Interview board</span>
        <span>{notes.length} open</span>
      </div>
      <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map((q, i) => (
          <motion.li
            key={q}
            style={{ transformOrigin: "50% 0%" }}
            initial={reduce ? false : { opacity: 0, y: -46, rotate: LEAN[i % 6] - 14, scale: 1.08 }}
            whileInView={{ opacity: 1, y: 0, rotate: LEAN[i % 6], scale: 1 }}
            viewport={VIEW}
            transition={{ type: "spring", stiffness: 150, damping: 9, mass: 0.8, delay: 0.1 + i * 0.13, opacity: { duration: 0.25, delay: 0.1 + i * 0.13 } }}
            whileHover={reduce ? undefined : { y: -4, rotate: 0, transition: { type: "spring", stiffness: 260, damping: 16 } }}
            className="relative"
          >
            <span aria-hidden className="pin" />
            <Tilt className="note h-full cursor-pointer p-6 pt-8 text-[#1f2733]">
              <div className="note-paper" style={{ background: PAPER[i % 6] }} />
              <div className="relative">
                <span className="text-xs font-semibold tracking-[0.12em] opacity-50">Q{i + 1}</span>
                <p className="mt-2 font-hand text-[1.7rem] leading-8">{q}</p>
              </div>
            </Tilt>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
