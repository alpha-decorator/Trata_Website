"use client";

import { useEffect, useRef } from "react";
import { clamp, rnd, runDots } from "./dots";

/*
  The middle of the TRATA Intelligence picture, in dots: loose grey dots stream in from the three
  inputs, turn inside a globe of dots, and leave in single file, in orange, toward the four answers.
  It says "raw signals in, clear answers out" and no more (nothing about how: the patent limit).
  `paths` are the streams, as cubic curves in a 1000-wide picture; without them only the globe is
  drawn (phones).
*/
export type Curve = [number, number, number, number, number, number, number, number];
const ORANGE = "#f39200";

export default function DotCore({ ins = [], outs = [], cx, cy, r, wide, className }: { ins?: Curve[]; outs?: Curve[]; cx: number; cy: number; r: number; wide: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const N = 1300;
    const globe = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const a = i * 2.39996;
      const q = Math.sqrt(1 - y * y);
      return [Math.cos(a) * q, y, Math.sin(a) * q];
    });
    const at = (c: Curve, k: number): [number, number] => {
      const m = 1 - k;
      const [a, b, d, e] = [m * m * m, 3 * m * m * k, 3 * m * k * k, k * k * k];
      return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]];
    };
    return runDots(cv, (w) => {
      const f = w / wide;
      return ({ ctx, t, ink, ptr }) => {
        // in: loose at first, drawn together as they near the globe
        ctx.fillStyle = ink;
        ins.forEach((c, n) => {
          for (let i = 0; i < 110; i++) {
            const id = n * 200 + i;
            const k = (rnd(id) + t * (0.075 + rnd(id + 0.3) * 0.05)) % 1;
            const [x, y] = at(c, k);
            const loose = 17 * (1 - k) ** 0.8;
            const s = 1.3 + rnd(id + 0.7) * 1.1;
            ctx.globalAlpha = 0.6 * clamp(k * 7) * clamp((1 - k) * 9);
            ctx.fillRect((x + (rnd(id + 0.1) - 0.5) * loose) * f, (y + (rnd(id + 0.5) - 0.5) * 2 * loose + Math.sin(t * 1.4 + id) * loose * 0.12) * f, s, s);
          }
        });
        // out: one line, evenly spaced, a brighter pulse running along each
        ctx.fillStyle = ORANGE;
        outs.forEach((c, n) => {
          for (let i = 0; i < 34; i++) {
            const k = (i / 34 + t * 0.055) % 1;
            const [x, y] = at(c, k);
            const pulse = Math.exp(-((((k - t * 0.34 - n * 0.21) % 1) + 1) % 1) * 9);
            const s = 1.8 + pulse * 2;
            ctx.globalAlpha = (0.55 + pulse * 0.45) * clamp(k * 9) * clamp((1 - k) * 9);
            ctx.fillRect(x * f - s / 2, y * f - s / 2, s, s);
          }
        });
        // the globe: two slow waves cross its surface and the orange turns through it
        const lean = Math.sin(t * 0.23) * 0.22 - 0.3;
        const cl = Math.cos(lean);
        const sl = Math.sin(lean);
        const spin = t * 0.32;
        for (const warm of [false, true]) {
          ctx.fillStyle = warm ? ORANGE : ink;
          for (const [gx, gy, gz] of globe) {
            const glow = Math.sin(gy * 3.1 + Math.atan2(gz, gx) * 2 - t * 0.9) + 0.55 * Math.sin(gx * 4 + t * 0.6);
            if (glow > 0.12 !== warm) continue;
            const x = gx * Math.cos(spin) + gz * Math.sin(spin);
            const z0 = -gx * Math.sin(spin) + gz * Math.cos(spin);
            const y = gy * cl - z0 * sl;
            const z = gy * sl + z0 * cl;
            const R = r * (1 + 0.026 * Math.sin(gy * 5 + t * 1.7) + 0.018 * Math.sin(gx * 6 - t * 1.2));
            let X = (cx + x * R) * f;
            let Y = (cy + y * R) * f;
            if (ptr.k > 0.01) {
              const dx = X - ptr.x;
              const dy = Y - ptr.y;
              const d = Math.hypot(dx, dy) || 1;
              const push = clamp(1 - d / 80) ** 2 * 30 * ptr.k;
              X += (dx / d) * push;
              Y += (dy / d) * push;
            }
            const front = (z + 1) / 2;
            const s = 0.9 + front * 1.7;
            ctx.globalAlpha = (warm ? 0.25 : 0.12) + front * (warm ? 0.75 : 0.5);
            ctx.fillRect(X - s / 2, Y - s / 2, s, s);
          }
        }
      };
    });
  }, [ins, outs, cx, cy, r, wide]);

  return <canvas ref={ref} aria-hidden className={`touch-pan-y text-fg ${className}`} />;
}
