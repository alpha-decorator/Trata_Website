"use client";

import { useEffect, useRef } from "react";
import { clamp, rnd, runDots } from "./dots";

/*
  A share of 100 lives, as 20 figures made of fine dots, each standing for five lives, in one row
  (two on a phone) straight on the page. A hundred were tried first and looked cluttered. They gather
  out of loose dots once. The share in orange is lost under the cursor or a finger: those figures
  come slowly apart, their dots drift up and away and fade, and they gather again only after the
  pointer has gone. The grey figures never react. Nothing vanishes by itself: an opening
  sweep was tried and the owner had it removed. The orange is as wide as its share: 44.8 of 100 is 8.96
  of 20, so the ninth figure is orange but for a sliver.
*/
// head, shoulders, chest, arms held a little clear of it, legs: broad gaps, so they survive the dots
const bar = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const FIGURE = ["M3.5 3.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0z", bar(-6, 8.2, 12, 5.4, 2.6), bar(-3.3, 8.2, 6.6, 15, 1), bar(-6, 9.6, 1.9, 13, 0.95), bar(4.1, 9.6, 1.9, 13, 0.95), bar(-3.3, 19, 2.8, 18.2, 1.2), bar(0.5, 19, 2.8, 18.2, 1.2)].join("");
const ORANGE = "#f39200";
const COUNT = 20;
const PAD = 20; // room at the sides for dots that drift off
const TALL = 37.2; // the figure's height in its own units

export default function DotPeople({ share, name, rest, label }: { share: number; name: string; rest: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let begun = -1; // the entrance plays once, whatever the size does later
    return runDots(
      cv,
      (w, h) => {
        const cols = w < 640 ? 10 : COUNT;
        const rows = COUNT / cols;
        const cw = (w - PAD * 2) / cols;
        const top = w < 640 ? 44 : 84; // and above
        const ch = (h - top) / rows;
        const k = Math.min((ch * 0.9) / TALL, (cw * 0.74) / 12);
        const gap = w < 640 ? 2 : w < 1000 ? 2.1 : 2.5;
        // which points of a fine lattice fall inside the figure
        const probe = document.createElement("canvas").getContext("2d");
        const shape = new Path2D(FIGURE);
        const pts: [number, number][] = [];
        let line = 0;
        for (let y = 0.6; y < TALL; y += (gap * 0.87) / k, line++)
          for (let x = -6 + (line % 2 ? gap / 2 / k : 0); x <= 6; x += gap / k) if (probe?.isPointInPath(shape, x, y)) pts.push([x, y]);
        const people = Array.from({ length: COUNT }, (_, i) => {
          const c = Math.floor(i / rows);
          const part = clamp((share * COUNT) / 100 - i);
          const x = PAD + (c + 0.5) * cw;
          const y = top + (i % rows) * ch + (ch - TALL * k) / 2;
          const dots = pts.map(([px, py], j) => ({ x: x + px * k, y: y + py * k, a: rnd(i * 311 + j), b: rnd(i * 97 + j * 7 + 0.5), z: 1.28 - (0.5 * (px + 6)) / 12 - (0.16 * py) / TALL, lost: part > 0 && (px + 6) / 12 < part }));
          return { x, y: y + (TALL * k) / 2, c, gone: 0, dots };
        });
        const near = cw * (w < 640 ? 1.7 : 1.5);
        const flight = w < 640 ? 90 : 150;

        let kept: { ink: string; c: HTMLCanvasElement } | null = null;

        return ({ ctx, t, dt, ink, still, ptr }) => {
          if (begun < 0 && dt > 0) begun = t;
          const age = still ? 99 : begun < 0 ? 0 : t - begun;
          const s = gap * 0.65;
          const come = (c: number) => clamp((age - (c / cols) * 0.9) / 1.5);
          // The grey ones never move again once they have arrived, so they are kept as one picture.
          const settled = age > 2.6;
          if (settled && kept?.ink !== ink) {
            const c = document.createElement("canvas");
            c.width = cv.width;
            c.height = cv.height;
            const o = c.getContext("2d");
            if (o) {
              o.scale(cv.width / w, cv.height / h);
              o.fillStyle = ink;
              o.globalAlpha = 0.4;
              for (const p of people) for (const d of p.dots) if (!d.lost) o.fillRect(d.x, d.y, s * d.z, s * d.z);
              kept = { ink, c };
            }
          }
          ctx.fillStyle = ink;
          if (settled && kept) ctx.drawImage(kept.c, 0, 0, w, h);
          else for (const p of people) {
            const e = 1 - (1 - come(p.c)) ** 3;
            if (e <= 0) continue;
            ctx.globalAlpha = 0.4 * e;
            const off = (1 - e) * 60;
            for (const d of p.dots) if (!d.lost) ctx.fillRect(d.x + (d.a - 0.5) * off * 2, d.y + (d.b - 0.5) * off * 2, s * d.z, s * d.z);
          }
          ctx.fillStyle = ORANGE;
          for (const p of people) {
            if (!p.dots[0]?.lost && !p.dots.some((d) => d.lost)) continue;
            const e = 1 - (1 - come(p.c)) ** 3;
            if (e <= 0) continue;
            let want = 0;
            if (ptr.on && !still) want = Math.hypot(p.x - ptr.x, (p.y - ptr.y) * 0.8) < near ? 1 : 0; // all of a figure or none of it
            // apart slowly, and together again more slowly still
            p.gone += (want - p.gone) * (1 - Math.exp(-dt * (want > p.gone ? 1 : 0.7)));
            const off = (1 - e) * 60;
            for (const d of p.dots) {
              if (!d.lost) continue;
              // each dot leaves in its own time, the head and shoulders first
              const g = p.gone < 0.004 ? 0 : clamp(p.gone * 1.65 - d.a * 0.6);
              if (g >= 1) continue;
              const m = g * g * (2 - g);
              const turn = d.b * 6.283 + Math.sin(t * 0.7 + d.a * 6) * 0.5;
              const x = d.x + (d.a - 0.5) * off * 2 + m * (Math.cos(turn) * flight * 0.55 + Math.sin(d.y * 0.05 + t * 1.3 + g * 3) * 16);
              const y = d.y + (d.b - 0.5) * off * 2 + m * (Math.sin(turn) * flight * 0.3 - flight * (0.35 + d.a * 0.5));
              ctx.globalAlpha = e * (1 - g) ** 0.6;
              const z = s * d.z * (1 - g * 0.35);
              ctx.fillRect(x, y, z, z);
            }
          }
        };
      },
      0.2,
    );
  }, [share]);

  return (
    <figure>
      <canvas ref={ref} role="img" aria-label={label} className="-mx-5 block h-[15.5rem] w-[calc(100%+2.5rem)] touch-pan-y text-fg sm:h-[13rem] lg:h-[16.5rem]" />
      {/* each group's rule is as long as the group, and carries its figure */}
      <figcaption className="mt-6 flex sm:mt-8">
        {[
          { n: share, t: name, on: true },
          { n: 100 - share, t: rest, on: false },
        ].map((g) => (
          <div key={g.t} className={`min-w-0 border-t pt-3.5 ${g.on ? "border-brand-orange" : "border-fg/20"}`} style={{ flex: `${g.n} 1 0%` }}>
            <p className={`headline tabular text-[1.7rem] sm:text-4xl ${g.on ? "text-fg" : "text-fg/45"}`}>{g.n.toFixed(1)}%</p>
            <p className={`mt-1 text-[15px] leading-snug sm:text-[17px] ${g.on ? "text-fg/75" : "text-fg/50"}`}>{g.t}</p>
          </div>
        ))}
      </figcaption>
      <p className="mt-6 text-[15px] text-fg/55">Each figure stands for five lives.</p>
    </figure>
  );
}
