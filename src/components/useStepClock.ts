"use client";

import { useInView } from "framer-motion";
import { useCallback, useEffect, useState, type RefObject } from "react";

/*
  One clock drives a whole step-by-step animation. Every visual is computed from
  (step, p, clock), so pausing stops the clock and freezes the entire scene.

  step   current step index
  p      progress through the current step, 0..1
  clock  ms elapsed while playing (for loops such as pulsing rings)

  It only ticks while the element is on screen, and starts paused for visitors
  who prefer reduced motion.
*/
type S = { step: number; t: number; clock: number };

export function useStepClock(steps: number, stepMs: number, ref: RefObject<Element | null>) {
  const [s, setS] = useState<S>({ step: 0, t: 0, clock: 0 });
  const [wantPlay, setWantPlay] = useState(true);
  const inView = useInView(ref, { amount: 0.3 });

  const ended = s.step === steps - 1 && s.t >= stepMs;
  const playing = wantPlay && !ended;
  const running = playing && inView;

  // reduced motion: start paused, showing the first step finished
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => {
      setWantPlay(false);
      setS((v) => ({ ...v, t: stepMs }));
    }, 0);
    return () => clearTimeout(id);
  }, [stepMs]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = last == null ? 0 : Math.min(64, now - last);
      last = now;
      setS((v) => {
        let { step, t } = v;
        t += dt;
        if (t >= stepMs) {
          if (step < steps - 1) {
            step += 1;
            t = 0;
          } else t = stepMs;
        }
        return { step, t, clock: v.clock + dt };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, stepMs, steps]);

  /** jump to a step; while paused it shows that step finished, while playing it starts it */
  const go = useCallback(
    (step: number) => {
      const k = Math.max(0, Math.min(steps - 1, step));
      setS((v) => ({ ...v, step: k, t: playing ? 0 : stepMs }));
    },
    [playing, stepMs, steps],
  );

  /** jump to the beginning of a step, keeping play or pause as it is */
  const startAt = useCallback(
    (step: number) => setS((v) => ({ ...v, step: Math.max(0, Math.min(steps - 1, step)), t: 0 })),
    [steps],
  );

  const toggle = useCallback(() => {
    if (ended) {
      setS((v) => ({ ...v, step: 0, t: 0 }));
      setWantPlay(true);
      return;
    }
    setWantPlay((w) => !w);
  }, [ended]);

  const restart = useCallback(() => {
    setS((v) => ({ ...v, step: 0, t: 0 }));
    setWantPlay(true);
  }, []);

  /** show a step finished and paused (deep links, "jump to") */
  const pauseAt = useCallback(
    (step: number) => {
      setS((v) => ({ ...v, step: Math.max(0, Math.min(steps - 1, step)), t: stepMs }));
      setWantPlay(false);
    },
    [stepMs, steps],
  );

  return { step: s.step, p: Math.min(1, s.t / stepMs), clock: s.clock, playing, ended, go, startAt, toggle, restart, pauseAt };
}

// ---- small helpers for time-driven drawing ----
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** eased progress of a sub-phase [a, b] inside p */
export const phase = (p: number, a: number, b: number) => {
  const x = clamp01((p - a) / (b - a));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
export type Pt = { x: number; y: number };
/** a point a fraction f of the way along a polyline */
export function along(pts: Pt[], f: number): Pt {
  if (pts.length === 1) return pts[0];
  const lens = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = clamp01(f) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] ? Math.min(1, d / lens[i]) : 0;
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k };
    }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}
/** an SVG path "d" for a polyline */
export const pathD = (pts: Pt[]) => pts.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ");
