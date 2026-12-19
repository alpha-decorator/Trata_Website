"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Fragment, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

// Quiet, formal motion used across the site. Every piece works the same on a phone, a tablet and a
// laptop: nothing here depends on a mouse, and each one stands still for reduced motion.

const EASE = [0.2, 0.8, 0.2, 1] as const;

// A heading that rises into place word by word from behind a straight edge, like a printed line
// being set. Used for section headings and the Home headline.
export function RiseWords({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className}>{text}</span>;
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          {/* the padding keeps descenders (g, y, p) inside the clipping edge */}
          <span className="-mb-[0.16em] inline-block overflow-hidden pb-[0.16em] align-bottom">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "112%" }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.85, delay: delay + i * 0.055, ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}

// A product-style entrance in real 3D: the panel swings up from a steep angle and settles at a
// slight one, then lies flat as the page scrolls. It also leans a little toward the cursor or finger.
export function Stage3D({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const entry = useMotionValue(1); // 1 = not yet arrived, 0 = settled
  const { scrollY } = useScroll();
  // The resting angle is for wide screens only, where the card sits beside the headline. Below
  // 1024px the card is stacked under the text and is read while still at the top of the page, so
  // there it must lie flat once it has arrived (the user saw the angle as a card out of place).
  const wide = useMotionValue(0);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => wide.set(mq.matches ? 1 : 0);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [wide]);
  const pose = useTransform([scrollY, wide], ([sy, w]: number[]) => w * Math.max(0, 1 - sy / 520)); // 1 = resting angle, 0 = flat
  const px = useSpring(0, { stiffness: 120, damping: 16 });
  const py = useSpring(0, { stiffness: 120, damping: 16 });
  const rotateX = useTransform([entry, pose, py], ([e, p, y]: number[]) => e * 20 + p * 5 - y * 6);
  const rotateY = useTransform([entry, pose, px], ([e, p, x]: number[]) => e * -16 + p * -7 + x * 8);
  const scale = useTransform(entry, [0, 1], [1, 0.9]);
  const y = useTransform(entry, [0, 1], [0, 46]);
  const opacity = useTransform(entry, [0, 0.9, 1], [1, 0.25, 0]);

  useEffect(() => {
    if (reduce) return;
    const run = animate(entry, 0, { duration: 1.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] });
    return () => run.stop();
  }, [entry, reduce]);

  if (reduce) return <div className={className}>{children}</div>;

  const lean = (e: ReactPointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - b.left) / b.width - 0.5);
    py.set((e.clientY - b.top) / b.height - 0.5);
  };
  const level = () => {
    px.set(0);
    py.set(0);
  };
  return (
    <div className={className} style={{ perspective: "1400px" }} onPointerMove={lean} onPointerLeave={level} onPointerUp={level} onPointerCancel={level}>
      <motion.div style={{ rotateX, rotateY, scale, y, opacity, transformStyle: "preserve-3d" }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

// A hairline that fills to a fraction when it scrolls into view: progress stated quietly,
// in place of chunky segmented bars.
export function ProgressLine({ value, tone = "var(--accent)", label }: { value: number; tone?: string; label: string }) {
  const reduce = useReducedMotion();
  return (
    <span role="img" aria-label={label} className="relative block h-px w-full bg-fg/[0.12]">
      <motion.span
        className="absolute left-0 top-[-0.5px] block h-[2px] w-full origin-left rounded-full"
        style={{ background: tone }}
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: value }}
        animate={reduce ? { scaleX: value } : undefined}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
      />
    </span>
  );
}

// A tick that draws itself: the ring closes, then the tick is drawn in one stroke. Used on the
// Roadmap for a phase that is done. It is drawn when scrolled to, once; the ring and tick are
// never clipped away, so they cannot fail to appear. Still (fully drawn) for reduced motion.
export function DrawCheck({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const to = { pathLength: 1, opacity: 1 };
  const from = reduce ? to : { pathLength: 0, opacity: 0 };
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={className}
      style={{ overflow: "visible" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      initial="off"
      whileInView="on"
      viewport={{ once: true, margin: "-40px" }}
    >
      <motion.circle
        cx="12"
        cy="12"
        r="9.5"
        style={{ rotate: -90, transformOrigin: "12px 12px" }}
        variants={{ off: from, on: to }}
        transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
      />
      <motion.path d="M7.6 12.4l3 3 5.8-6.2" variants={{ off: from, on: to }} transition={{ duration: 0.55, delay: 1, ease: EASE }} />
      {/* once the tick is drawn, one ring spreads out and fades: the "done" is confirmed */}
      {!reduce && (
        <motion.circle
          cx="12"
          cy="12"
          r="12"
          strokeWidth="1.4"
          style={{ transformOrigin: "12px 12px", color: "var(--fg)" }}
          variants={{ off: { scale: 1, opacity: 0 }, on: { scale: [1, 1.9], opacity: [0.5, 0] } }}
          transition={{ duration: 0.9, delay: 1.5, ease: "easeOut" }}
        />
      )}
    </motion.svg>
  );
}

// A heading whose letters settle out of a scramble, left to right, once, when scrolled to.
// Used in one place only (the AI heading on Detect), where machine text suits the subject.
// Each letter keeps the real letter's width (.decode-ch), so the line does not shift. Screen
// readers get the plain text; reduced motion shows the plain text and nothing moves.
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
const DECODE_MS = 1300;

export function Decode({ text, className = "" }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-60px" });
  // null: showing the real text (before it starts, and after it has settled)
  const [frame, setFrame] = useState<string[] | null>(null);

  useEffect(() => {
    if (!seen || reduce) return;
    const chars = Array.from(text);
    const start = performance.now();
    const id = setInterval(() => {
      const t = (performance.now() - start) / DECODE_MS;
      if (t >= 1) {
        clearInterval(id);
        setFrame(null);
        return;
      }
      const settled = Math.floor(t * chars.length);
      setFrame(chars.map((c, i) => (i < settled || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])));
    }, 55);
    return () => clearInterval(id);
  }, [seen, reduce, text]);

  const words = text.split(" ");
  const starts = words.map((_, wi) => words.slice(0, wi).reduce((n, w) => n + w.length + 1, 0));
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className="inline-block whitespace-nowrap">
              {Array.from(w).map((c, ci) => {
                const shown = frame ? frame[starts[wi] + ci] : c;
                return shown === c ? (
                  <span key={ci} className="decode-ch">{c}</span>
                ) : (
                  <span key={ci} className="decode-ch">
                    <i>{c}</i>
                    <b>{shown}</b>
                  </span>
                );
              })}
            </span>
            {wi < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
    </span>
  );
}

// A short list that arrives like notifications on a phone: the rows sit pressed into one pile,
// each a little smaller and fainter behind the first, then open downward into the list, one
// after another. It plays once, by itself, when the list is scrolled to (never tied to scroll
// position), and nothing is clipped, so it cannot fail to appear. Used on the Respond phone.
export function ToastStack({ items, className = "", itemClassName = "", gapRem = 0.625 }: { items: ReactNode[]; className?: string; itemClassName?: string; gapRem?: number }) {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const open = seen || !!reduce;
  return (
    <ul ref={ref} className={className}>
      {items.map((it, i) => (
        <li
          key={i}
          className={itemClassName}
          style={{
            position: "relative",
            zIndex: items.length - i,
            // rows are the same height, so -100% per row (plus the gap) lands each on the first
            // each older row peeks 10px below the one in front and is 5% smaller
            transform: open ? "none" : `translateY(calc(${-100 * i}% - ${i * gapRem}rem + ${i * 10}px)) scale(${1 - i * 0.05})`,
            opacity: open || i === 0 ? 1 : Math.max(0.35, 0.9 - i * 0.2),
            transition: reduce ? undefined : `transform 0.95s cubic-bezier(0.22, 1, 0.36, 1) ${0.3 + i * 0.1}s, opacity 0.6s ease ${0.3 + i * 0.1}s`,
          }}
        >
          {/* in the pile only the front row shows its words; the others are blank edges */}
          <span className="contents" style={{ visibility: open || i === 0 ? "visible" : "hidden" }}>
            {it}
          </span>
        </li>
      ))}
    </ul>
  );
}
