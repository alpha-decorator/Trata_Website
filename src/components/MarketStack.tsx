"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";

// The market as three solid plates in real 3D, each one's area in proportion to its number:
// the whole market at the bottom, the part we serve on it, and the small share we aim for on top.
// The model turns a little as the page scrolls and follows the cursor or a finger.

type Plate = { key: string; value: number; note: string };

const TONE: Record<string, { top: string; side: string }> = {
  TAM: { top: "color-mix(in srgb, var(--fg) 16%, var(--surface))", side: "color-mix(in srgb, var(--fg) 30%, var(--surface))" },
  SAM: { top: "color-mix(in srgb, var(--fg) 88%, var(--surface))", side: "color-mix(in srgb, var(--fg) 62%, var(--surface))" },
  SOM: { top: "var(--orange)", side: "var(--orange-deep)" },
};
const THICK = 9; // layers per plate, 2px apart
const GAP = 34; // height between plates

export default function MarketStack({ plates }: { plates: Plate[] }) {
  const reduce = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: host, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [-52, -18]);
  const push = useMotionValue(0);
  const lift = useMotionValue(0);
  const turn = useSpring(useTransform([drift, push], ([d, p]: number[]) => d + p), { stiffness: 90, damping: 16 });
  const tip = useSpring(useTransform(lift, (v) => 60 + v), { stiffness: 90, damping: 16 });
  const max = Math.max(...plates.map((p) => p.value));

  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    push.set(((e.clientX - b.left) / b.width - 0.5) * 70);
    lift.set(((e.clientY - b.top) / b.height - 0.5) * -16);
  };
  const rest = () => {
    push.set(0);
    lift.set(0);
  };

  return (
    <figure ref={host} data-no-fluid className="select-none">
      <div
        className="relative mx-auto h-[250px] w-full max-w-[340px] touch-pan-y sm:h-[290px]"
        style={{ perspective: "1100px" }}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={rest}
        onPointerUp={(e) => e.pointerType !== "mouse" && rest()}
        onPointerCancel={rest}
      >
        <motion.div
          className="absolute left-1/2 top-[58%] h-[190px] w-[190px] sm:h-[220px] sm:w-[220px]"
          style={{ x: "-50%", y: "-50%", rotateX: reduce ? 60 : tip, rotateZ: reduce ? -36 : turn, transformStyle: "preserve-3d" }}
        >
          {/* the shadow on the ground */}
          <div className="absolute inset-0 rounded-[10px] bg-fg/25 blur-xl" style={{ transform: "translateZ(-26px) scale(1.04)" }} />
          {plates.map((p, i) => {
            // side length in proportion to the square root, so the AREA is in proportion to the number
            const side = Math.sqrt(p.value / max);
            const tone = TONE[p.key] ?? TONE.TAM;
            return (
              <motion.div
                key={p.key}
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
                initial={reduce ? false : { z: i * GAP + 170, opacity: 0 }}
                whileInView={{ z: i * GAP, opacity: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ type: "spring", stiffness: 110, damping: 13, delay: 0.15 + i * 0.28, opacity: { duration: 0.3, delay: 0.15 + i * 0.28 } }}
              >
                {Array.from({ length: THICK }, (_, k) => (
                  <div
                    key={k}
                    className="absolute left-1/2 top-1/2"
                    style={{
                      width: `${side * 100}%`,
                      height: `${side * 100}%`,
                      borderRadius: side < 0.2 ? 3 : 10,
                      background: k === THICK - 1 ? tone.top : tone.side,
                      transform: `translate(-50%, -50%) translateZ(${k * 2}px)`,
                      boxShadow: k === THICK - 1 ? "inset 0 0 0 1px color-mix(in srgb, var(--page) 22%, transparent)" : undefined,
                    }}
                  />
                ))}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
      <figcaption className="mx-auto mt-2 grid max-w-[340px] gap-1.5 text-[13px] text-fg/65">
        {plates.map((p) => (
          <span key={p.key} className="flex items-center gap-2.5">
            <i aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: (TONE[p.key] ?? TONE.TAM).top, boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--fg) 20%, transparent)" }} />
            <span>
              <span className="font-semibold text-fg">{p.key}</span> · {p.note}
            </span>
          </span>
        ))}
        <span className="mt-1 text-xs text-fg/45">Each plate&apos;s area is in proportion to its number.</span>
      </figcaption>
    </figure>
  );
}
