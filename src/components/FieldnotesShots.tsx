"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

// Real screens of Fieldnotes, taken from the app with its built-in example customers (no real interviewees).
const SHOTS = [
  { id: "dashboard", tab: "Dashboard", note: "Overall sentiment, the expert delta and where customers are, on one screen." },
  { id: "customers", tab: "Customers", note: "Every interview in one list, with its tier, score and main point." },
  { id: "reports", tab: "Reports", note: "A report per customer group, each one downloadable as a PDF." },
  { id: "upload", tab: "Add notes", note: "Log a customer by typing notes, pasting a transcript or adding photos of notes." },
];

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function FieldnotesShots() {
  const [on, setOn] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);

  // the picture on show right now (each screen has a light and a dark image; one of them is displayed)
  const shown = useCallback((i: number) => {
    const imgs = [...(stack.current?.querySelectorAll<HTMLImageElement>(`img[data-shot="${i}"]`) ?? [])];
    return imgs.find((im) => getComputedStyle(im).display !== "none") ?? null;
  }, []);

  // The screen breaks into small floating pieces that drift off and fade (or, reversed, drift in and settle).
  const dissolve = useCallback((img: HTMLImageElement | null, reverse: boolean, done?: () => void) => {
    const cv = canvas.current;
    const host = box.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx || !img || !img.complete || !img.naturalWidth || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done?.();
      return;
    }
    cancelAnimationFrame(raf.current);
    const b = host.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(b.width * dpr);
    cv.height = Math.round(b.height * dpr);
    const cols = b.width < 500 ? 56 : 104;
    const rows = Math.round((cols * b.height) / b.width);
    const tw = cv.width / cols;
    const th = cv.height / rows;
    const sw = img.naturalWidth / cols;
    const sh = img.naturalHeight / rows;
    const reach = Math.min(170, b.width * 0.17) * dpr;
    const tiles: { c: number; r: number; delay: number; dx: number; dy: number }[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const a = Math.random() * Math.PI * 2;
        const d = (0.35 + Math.random() * 0.65) * reach;
        // a soft diagonal wave, with some scatter so it never reads as a wipe
        tiles.push({ c, r, delay: (c / cols) * 0.3 + (r / rows) * 0.08 + Math.random() * 0.2, dx: Math.cos(a) * d + reach * 0.35, dy: Math.sin(a) * d - reach * 0.7 });
      }
    const SPAN = 0.42;
    const t0 = performance.now();
    const total = reverse ? 2100 : 1900;
    cv.style.opacity = "1";
    const frame = (now: number) => {
      const t = Math.min(1, (now - t0) / total);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const q of tiles) {
        let l = Math.max(0, Math.min(1, (t - q.delay) / SPAN));
        if (reverse) l = 1 - l;
        if (l >= 1) continue;
        const e = reverse ? 1 - ease(1 - l) : ease(l);
        const s = 1 - 0.7 * e;
        ctx.globalAlpha = 1 - e * e;
        ctx.drawImage(img, q.c * sw, q.r * sh, sw, sh, q.c * tw + q.dx * e + (tw * (1 - s)) / 2, q.r * th + q.dy * e + (th * (1 - s)) / 2, tw * s + 0.6, th * s + 0.6);
      }
      ctx.globalAlpha = 1;
      if (t < 1) raf.current = requestAnimationFrame(frame);
      else {
        cv.style.opacity = "0";
        ctx.clearRect(0, 0, cv.width, cv.height);
        done?.();
      }
    };
    raf.current = requestAnimationFrame(frame);
  }, []);

  // first time into view: the screen drifts together out of its pieces
  useEffect(() => {
    const host = box.current;
    const st = stack.current;
    if (!host || !st) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    st.style.opacity = "0";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const img = shown(0);
        const show = () => {
          st.style.opacity = "1";
        };
        if (img && img.complete && img.naturalWidth) dissolve(img, true, show);
        else show();
      },
      { threshold: 0.3 },
    );
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
      st.style.opacity = "";
    };
  }, [dissolve, shown]);

  const pick = (i: number) => {
    if (i === on) return;
    const old = shown(on);
    if (stack.current) stack.current.style.opacity = "1";
    setOn(i);
    dissolve(old, false);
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
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              i === on ? "bg-brand-orange text-white" : "bg-fg/[0.05] text-fg/65 hover:bg-fg/[0.09] hover:text-fg"
            }`}
          >
            {s.tab}
          </button>
        ))}
      </div>
      <div className="px-4 pt-4 md:px-6">
        <div ref={box} className="relative aspect-[16/10]">
          <div ref={stack} className="absolute inset-0 overflow-hidden rounded-xl ring-1 ring-fg/[0.08]">
            {SHOTS.map((s, i) =>
              // one picture per mode: the light screen on the light site, the dark screen in dark mode
              ["", "-dark"].map((mode) => (
                <Image
                  key={s.id + mode}
                  data-shot={i}
                  src={`/fieldnotes/${s.id}${mode}.webp`}
                  alt={`Fieldnotes, ${s.tab} screen, shown with example customers`}
                  width={1600}
                  height={1000}
                  unoptimized
                  loading={i === 0 ? "eager" : "lazy"}
                  className={`absolute inset-0 h-full w-full object-cover object-left-top transition-opacity delay-300 duration-1000 ${
                    mode ? "hidden dark:block" : "dark:hidden"
                  } ${i === on ? "opacity-100" : "pointer-events-none opacity-0"}`}
                />
              )),
            )}
          </div>
          {/* the floating pieces are drawn here, a little beyond the frame so they can drift past its edge */}
          <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-0" />
        </div>
        <p className="mt-3 min-h-[2.5rem] text-sm text-fg/60" aria-live="polite">
          {SHOTS[on].note}
        </p>
      </div>
    </div>
  );
}
