"use client";

import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Fragment, useEffect, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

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
