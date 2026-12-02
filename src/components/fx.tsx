"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useEffect, useId, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { MotionValue } from "framer-motion";
import { useCompact } from "./useCompact";

/*
  Section effects. Each one is used in one place, so every section moves in its own way:
    FluidCursor   every page       a soft liquid blob follows the cursor over the whole page (mounted in the layout)
    Roll3D        accident figures each character stands up in 3D while the figure counts up; afterwards it only turns under the cursor or finger
    ParticleText  other figures    comes into focus from a soft blur and counts up; one light sweep on hover or tap
    ClipReveal    walkthrough      the screen opens from a clipped window as it scrolls into view
    Tilt          link cards       the card leans toward the cursor and bounces when clicked
    Flip3D        Detect box       the product turns in 3D with the scroll and the cursor
    Cylinder      Market USP       cards on a rotating cylinder that can be thrown with a drag
    Genie         closing panel    the panel is pulled up out of a narrow neck as you scroll to it
    Flythrough    Problem gaps     scrolling flies the camera forward through cards set out in depth
    Hyperspace    footer           streaks of light rush outward at the very bottom of every page
  (The tenth, the agentic build, is the serial monitor on Detect: see SerialMonitor.tsx.)
  Smaller touches, in the style of the Magic UI component set, written here so no library is added:
    BlurWords     page heroes      the headline arrives word by word out of a blur
    ScrollWords   Problem quote    the words light up one by one as the quote is scrolled
    Ticker        Market sizes     the figure counts up when it comes into view
    .fx-beam      Roadmap          a beam of light circles the current phase (CSS, in globals.css)
    AgentBuild    Detect cards     every card is filled in by a labelled cursor, like the serial monitor
    RoadCar       Roadmap rail     a small car drives along the phases and parks at the current one
    ScrollProgress header          a thin orange line shows how far down the page you are
    Jelly         card grids       the cards lean a little with the speed of the scroll, then settle
  (The three.js particle picture on How it works is its own file: ParticleImage.tsx.)
  All of them stand still for visitors who ask for reduced motion.
  Touch: every cursor effect also answers a finger (a tap or a drag), so phones get them too.
*/

const isMouse = (e: { pointerType: string }) => e.pointerType === "mouse";

// ---------- liquid cursor reveal ----------

export function CursorReveal({ children, size = 230 }: { children: ReactNode; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // two blobs chase the cursor at different speeds, so the shape stretches like liquid when it moves
  const x1 = useSpring(-999, { stiffness: 260, damping: 28 });
  const y1 = useSpring(-999, { stiffness: 260, damping: 28 });
  const x2 = useSpring(-999, { stiffness: 70, damping: 16 });
  const y2 = useSpring(-999, { stiffness: 70, damping: 16 });
  const r = useSpring(0, { stiffness: 120, damping: 18 });
  const r2 = useTransform(r, (v) => v * 0.72);
  const mask = useMotionTemplate`radial-gradient(circle ${r}px at ${x1}px ${y1}px, #000 58%, transparent 100%), radial-gradient(circle ${r2}px at ${x2}px ${y2}px, #000 55%, transparent 100%)`;

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host || reduce) return;
    let inside = false;
    const move = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      const b = host.getBoundingClientRect();
      const px = e.clientX - b.left;
      const py = e.clientY - b.top;
      if (!inside) {
        inside = true;
        x1.jump(px);
        y1.jump(py);
        x2.jump(px);
        y2.jump(py);
      }
      x1.set(px);
      y1.set(py);
      x2.set(px);
      y2.set(py);
      r.set(size);
    };
    const leave = () => {
      inside = false;
      r.set(0);
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [reduce, size, x1, y1, x2, y2, r]);

  return (
    <motion.div ref={ref} aria-hidden className="pointer-events-none absolute inset-0" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      {children}
    </motion.div>
  );
}

// ---------- quiet numbers ----------

// A figure comes into focus out of a soft blur; with `count` it also counts up from 1.
// Under the cursor, or on a tap, one light sweep passes across it. Nothing breaks apart.
export function ParticleText({ text, className = "", count = false }: { text: string; color?: string; className?: string; count?: boolean }) {
  const real = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tx = real.current;
    if (!tx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const num = count ? /\d[\d,]*(?:\.\d+)?/.exec(text) : null;
    let counting = false;
    let seen = false;
    let raf = 0;

    const countUp = () => {
      if (!num) return;
      const grouped = num[0].includes(",");
      const target = Number(num[0].replace(/,/g, ""));
      const decimals = (num[0].split(".")[1] || "").length;
      const before = text.slice(0, num.index);
      const after = text.slice(num.index + num[0].length);
      const from = Math.min(1, target);
      const fmt = (v: number) => (grouped ? Math.round(v).toLocaleString("en-IN") : v.toFixed(decimals));
      counting = true;
      const t0 = performance.now();
      const step = (now: number) => {
        const f = Math.min(1, (now - t0) / 1600);
        const eased = 1 - Math.pow(1 - f, 4);
        tx.textContent = f < 1 ? before + fmt(from + (target - from) * eased) + after : text;
        if (f < 1) raf = requestAnimationFrame(step);
        else counting = false;
      };
      raf = requestAnimationFrame(step);
    };

    // start out of focus, holding the first value of the count
    tx.style.opacity = "0";
    tx.style.filter = "blur(10px)";
    tx.style.transform = "translateY(0.14em)";
    if (num) tx.textContent = text.slice(0, num.index) + (Number(num[0].replace(/,/g, "")) < 1 ? "0" : "1") + text.slice(num.index + num[0].length);

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || seen) return;
        seen = true;
        io.disconnect();
        tx.style.transition = "opacity 0.9s ease, filter 0.9s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1)";
        tx.style.opacity = "1";
        tx.style.filter = "blur(0px)";
        tx.style.transform = "none";
        countUp();
      },
      { threshold: 0.6 },
    );
    io.observe(tx);

    const sheen = () => {
      if (!seen || counting) return;
      tx.classList.remove("fx-sheen");
      void tx.offsetWidth; // restart the sweep
      tx.classList.add("fx-sheen");
    };
    const enter = (e: PointerEvent) => {
      if (isMouse(e)) sheen();
    };
    const down = (e: PointerEvent) => {
      if (!isMouse(e)) sheen();
    };
    tx.addEventListener("pointerenter", enter);
    tx.addEventListener("pointerdown", down);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      tx.removeEventListener("pointerenter", enter);
      tx.removeEventListener("pointerdown", down);
      tx.classList.remove("fx-sheen");
      tx.style.opacity = "";
      tx.style.filter = "";
      tx.style.transform = "";
      tx.style.transition = "";
      tx.textContent = text;
    };
  }, [text, count]);

  return (
    <span ref={real} className={`inline-block ${className}`}>
      {text}
    </span>
  );
}

// ---------- 3D numbers (the accident figures) ----------

// The figure stands up out of the page, one character after the other, while it counts up from 1.
// After that the number never changes again: under the cursor or a finger it only turns in 3D,
// and gains a solid edge on the side turned away, like a block of type.
export function Roll3D({ text, color = "var(--fg)", className = "" }: { text: string; color?: string; className?: string }) {
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const body = el.querySelector<HTMLElement>("[data-body]");
    const slots = [...el.querySelectorAll<HTMLElement>("[data-ch]")];
    const num = /\d[\d,]*(?:\.\d+)?/.exec(text);
    if (!body || !slots.length || !num) return;

    const grouped = num[0].includes(",");
    const target = Number(num[0].replace(/,/g, ""));
    const decimals = (num[0].split(".")[1] || "").length;
    const before = text.slice(0, num.index);
    const after = text.slice(num.index + num[0].length);
    const fmt = (v: number) => (grouped ? Math.round(v).toLocaleString("en-IN") : v.toFixed(decimals));
    // write a value into the fixed slots, right-aligned, so nothing shifts while it counts
    const write = (v: number | null) => {
      const s = v === null ? text : before + fmt(v).padStart(num[0].length, " ") + after;
      slots.forEach((d, i) => {
        if (d.textContent !== s[i]) d.textContent = s[i];
      });
    };

    let seen = false;
    let settled = false;
    let raf = 0;
    const anims: Animation[] = [];
    write(Math.min(1, target));
    body.style.opacity = "0";

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || seen) return;
        seen = true;
        io.disconnect();
        body.style.opacity = "1";
        slots.forEach((d, i) => {
          anims.push(
            d.animate(
              [
                { opacity: 0, transform: "rotateX(-92deg) translateY(0.35em) translateZ(-60px)" },
                { opacity: 1, transform: "rotateX(14deg) translateY(0) translateZ(8px)", offset: 0.62 },
                { opacity: 1, transform: "none" },
              ],
              { duration: 950, delay: i * 75, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" },
            ),
          );
        });
        const t0 = performance.now();
        const total = 1500 + slots.length * 75;
        const step = (now: number) => {
          const f = Math.min(1, (now - t0) / total);
          if (f < 1) {
            write(Math.min(1, target) + (target - Math.min(1, target)) * (1 - Math.pow(1 - f, 4)));
            raf = requestAnimationFrame(step);
          } else {
            write(null);
            settled = true;
          }
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);

    // turning in 3D: the figure itself stays as it is
    let rest = 0;
    const turn = (e: PointerEvent) => {
      if (!settled) return;
      const b = el.getBoundingClientRect();
      const px = Math.max(-0.5, Math.min(0.5, (e.clientX - b.left) / b.width - 0.5));
      const py = Math.max(-0.5, Math.min(0.5, (e.clientY - b.top) / b.height - 0.5));
      body.style.transition = "transform 0.2s ease-out, text-shadow 0.2s ease-out";
      body.style.transform = `rotateY(${px * 34}deg) rotateX(${-py * 26}deg) translateZ(14px)`;
      const edge = [1, 2, 3, 4, 5, 6].map((k) => `${(-px * k * 1.5).toFixed(2)}px ${(-py * k * 1.5 + k * 0.35).toFixed(2)}px 0 color-mix(in srgb, currentColor 34%, var(--page))`);
      body.style.textShadow = `${edge.join(", ")}, ${(-px * 22).toFixed(1)}px ${(14 - py * 14).toFixed(1)}px 22px color-mix(in srgb, currentColor 16%, transparent)`;
      clearTimeout(rest);
      if (!isMouse(e)) rest = window.setTimeout(level, 900);
    };
    const level = () => {
      body.style.transition = "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), text-shadow 0.8s ease";
      body.style.transform = "none";
      body.style.textShadow = "0 0 0 transparent";
    };
    el.addEventListener("pointermove", turn);
    el.addEventListener("pointerdown", turn);
    el.addEventListener("pointerleave", level);
    el.addEventListener("pointercancel", level);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(rest);
      anims.forEach((a) => a.cancel());
      el.removeEventListener("pointermove", turn);
      el.removeEventListener("pointerdown", turn);
      el.removeEventListener("pointerleave", level);
      el.removeEventListener("pointercancel", level);
      body.style.cssText = "";
      body.style.color = color;
      write(null);
    };
  }, [text, color]);

  return (
    <span ref={wrap} className={`inline-block ${className}`} style={{ perspective: "560px" }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden data-body className="inline-block whitespace-nowrap will-change-transform" style={{ color, transformStyle: "preserve-3d" }}>
        {[...text].map((c, i) => (
          <span key={i} data-ch className="inline-block" style={{ transformOrigin: "50% 100%" }}>
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

// ---------- clip-path reveal ----------

export function ClipReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(16% 12% 16% 12% round 44px)", opacity: 0.3, scale: 1.04 }}
      // ends well outside the box, so a card inside keeps its shadow and can stand forward without being cut
      whileInView={{ clipPath: "inset(-45% -12% -45% -12% round 28px)", opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1.1, delay, ease: [0.7, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ---------- tilt with click momentum ----------

export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 170, damping: 11, mass: 0.7 });
  const ry = useSpring(0, { stiffness: 170, damping: 11, mass: 0.7 });
  const s = useSpring(1, { stiffness: 320, damping: 9, mass: 0.6 });
  if (reduce) return <div className={className}>{children}</div>;

  const at = (e: ReactPointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return { u: (e.clientX - b.left) / b.width - 0.5, v: (e.clientY - b.top) / b.height - 0.5 };
  };
  return (
    <motion.div
      className={className}
      style={{ rotateX: rx, rotateY: ry, scale: s, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const { u, v } = at(e);
        rx.set(-v * 9);
        ry.set(u * 11);
      }}
      onPointerUp={() => {
        rx.set(0);
        ry.set(0);
      }}
      onPointerCancel={() => {
        rx.set(0);
        ry.set(0);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      onPointerDown={(e) => {
        // a push where it was pressed; the loose spring lets it wobble back
        const { u, v } = at(e);
        rx.jump(-v * 22);
        ry.jump(u * 26);
        s.jump(0.94);
        s.set(1);
        if (!isMouse(e)) {
          rx.set(0);
          ry.set(0);
        }
      }}
    >
      {children}
    </motion.div>
  );
}

// ---------- 3D product flip ----------

export function Flip3D({ children, className, amount = 1 }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const turn = useSpring(useTransform(scrollYProgress, [0, 0.5, 1], [-38 * amount, 0, 38 * amount]), { stiffness: 90, damping: 20 });
  const lean = useSpring(useTransform(scrollYProgress, [0, 0.5, 1], [14 * amount, 0, -10 * amount]), { stiffness: 90, damping: 20 });
  const mx = useSpring(0, { stiffness: 120, damping: 14 });
  const my = useSpring(0, { stiffness: 120, damping: 14 });
  const rotateY = useTransform(() => turn.get() + mx.get());
  const rotateX = useTransform(() => lean.get() + my.get());
  if (reduce)
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  return (
    <div
      ref={ref}
      className={className}
      style={{ perspective: 1100 }}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - b.left) / b.width - 0.5) * 26);
        my.set(-((e.clientY - b.top) / b.height - 0.5) * 16);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>{children}</motion.div>
    </div>
  );
}

// ---------- cylinder carousel ----------

export function Cylinder({ items, panel = 340, height = 260, className = "" }: { items: ReactNode[]; panel?: number; height?: number; className?: string }) {
  const reduce = useReducedMotion();
  const compact = useCompact();
  if (compact) panel = Math.min(panel, 250);
  const n = items.length;
  const step = 360 / n;
  const radius = Math.round(panel / 2 / Math.tan(Math.PI / n)) + (compact ? 22 : 36);
  const rot = useMotionValue(0);
  const state = useRef({ drag: false, hover: false, lastX: 0, v: 0 });

  // drifts slowly on its own; a drag throws it, and the throw dies away
  useAnimationFrame((_, delta) => {
    const st = state.current;
    if (st.drag || reduce) return;
    const dt = Math.min(delta, 50) / 16.7;
    if (Math.abs(st.v) > 0.01) {
      rot.set(rot.get() + st.v * dt);
      st.v *= Math.pow(0.95, dt);
    } else if (!st.hover) {
      rot.set(rot.get() - 0.12 * dt);
    }
  });

  return (
    <div
      aria-hidden
      className={`relative cursor-grab touch-pan-y select-none active:cursor-grabbing ${className}`}
      style={{ height, perspective: compact ? 1100 : 2000 }}
      onPointerEnter={() => {
        state.current.hover = true;
      }}
      onPointerLeave={() => {
        state.current.hover = false;
        state.current.drag = false;
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        state.current.drag = true;
        state.current.lastX = e.clientX;
        state.current.v = 0;
      }}
      onPointerMove={(e) => {
        const st = state.current;
        if (!st.drag) return;
        const d = (e.clientX - st.lastX) * 0.22;
        st.lastX = e.clientX;
        st.v = d;
        rot.set(rot.get() + d);
      }}
      onPointerUp={() => {
        state.current.drag = false;
      }}
    >
      <motion.div className="absolute inset-0" style={{ rotateY: rot, z: -radius, transformStyle: "preserve-3d" }}>
        {items.map((it, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-0 h-full"
            style={{ width: panel, marginLeft: -panel / 2, transform: `rotateY(${i * step}deg) translateZ(${radius}px)`, backfaceVisibility: "hidden" }}
          >
            {it}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ---------- genie ----------

export function Genie({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // It plays once, by itself, when the panel comes into view. It used to follow the scroll, which
  // left the panel resting half-opened (narrow, squared off, lower than its place) whenever the
  // reader stopped part-way; the user saw that as cards sitting out of place, mostly on phones.
  // The unclipped outer box is the one watched (see the whileInView rule in CLAUDE.md).
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const p = useSpring(0, { stiffness: 70, damping: 20 }); // overdamped: it never swings back under 1
  useEffect(() => {
    if (inView) p.set(1);
  }, [inView, p]);
  // a narrow neck at the top that widens out, while the panel stretches up from its base
  const clipPath = useTransform(p, (v) => {
    if (v > 0.995) return "none";
    const k = (1 - v) * (1 - v);
    return `polygon(${k * 42}% 0%, ${100 - k * 42}% 0%, ${100 - k * 6}% 100%, ${k * 6}% 100%)`;
  });
  const scaleY = useTransform(p, [0, 0.75, 1], [0.55, 1.03, 1]);
  const scaleX = useTransform(p, [0, 1], [0.8, 1]);
  const opacity = useTransform(p, [0, 0.35], [0, 1]);
  if (reduce)
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  return (
    <div ref={ref}>
      <motion.div className={className} style={{ clipPath, scaleX, scaleY, opacity, transformOrigin: "50% 100%" }}>
        {children}
      </motion.div>
    </div>
  );
}

// ---------- 3D flythrough ----------

const FLY_GAP = 900; // distance between cards along the camera's path

export function Flythrough({ items, className = "" }: { items: ReactNode[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // a soft, slightly heavy spring: the camera glides and settles instead of tracking every scroll tick
  const p = useSpring(scrollYProgress, { stiffness: 55, damping: 20, mass: 0.9 });
  const compact = useCompact();
  if (reduce)
    return (
      <div ref={ref} className={`mx-auto grid max-w-6xl gap-4 px-5 pb-10 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
        {items}
      </div>
    );
  return (
    <div ref={ref} className={className} style={{ height: `${items.length * 46 + 100}vh` }}>
      <div className="sticky top-12 h-[calc(100svh-3rem)] overflow-hidden" style={{ perspective: 1100 }}>
        {items.map((it, i) => (
          // the key includes the layout, so a card is rebuilt when the screen turns out to be a phone:
          // its motion (focus, fade) is worked out once from `spread` and would otherwise keep the laptop values
          <FlyCard key={`${i}-${compact ? "phone" : "wide"}`} i={i} n={items.length} p={p} spread={compact ? 0 : 15}>
            {it}
          </FlyCard>
        ))}
      </div>
    </div>
  );
}

function FlyCard({ i, n, p, spread, children }: { i: number; n: number; p: MotionValue<number>; spread: number; children: ReactNode }) {
  // z is 0 when it is this card's turn, negative while it is still ahead, positive once it has passed
  const z = useTransform(p, (v) => (v * (n - 1) - i) * FLY_GAP);
  // on a phone the cards sit one behind another, so a card stays hidden until it is nearly up
  // Depth of field, like a camera: the card in front is sharp; the next one waits behind it, dim and
  // out of focus, and comes into focus as it arrives. The one leaving fades quickly as it comes at
  // the camera, before it grows large.
  // On a phone the cards sit one behind another and blur is costly, so there the next card stays
  // hidden until it is nearly up, and nothing is blurred.
  const opacity = useTransform(
    z,
    spread ? [-FLY_GAP * 1.9, -FLY_GAP, -FLY_GAP * 0.25, 0, 150, 400] : [-FLY_GAP * 0.92, -FLY_GAP * 0.5, -FLY_GAP * 0.12, 0, 150, 400],
    spread ? [0, 0.5, 1, 1, 1, 0] : [0, 0.35, 1, 1, 1, 0],
  );
  const soft = useTransform(z, [-FLY_GAP * 1.6, -FLY_GAP, -FLY_GAP * 0.2, 0, 150, 400], spread ? [14, 9, 0, 0, 0, 7] : [0, 0, 0, 0, 0, 0]);
  const filter = useMotionTemplate`blur(${soft}px)`;
  const side = i % 2 ? 1 : -1;
  // a card arrives turned a little toward the middle and from slightly below, then squares up
  const rotateY = useTransform(z, [-FLY_GAP * 1.5, 0, 500], [side * -9 * (spread ? 1 : 0), 0, side * 5 * (spread ? 1 : 0)]);
  const lift = useTransform(z, [-FLY_GAP * 1.5, 0], [34, 0], { clamp: true });
  return (
    <motion.div
      className="absolute top-1/2 w-[min(34rem,86vw)]"
      // nearer cards must paint over farther ones (siblings paint in DOM order, not by depth)
      style={{ left: `calc(50% + ${side * spread}%)`, x: "-50%", y: "-50%", z, opacity, rotateY, translateY: lift, zIndex: n - i, ...(spread ? { filter } : {}) }}
    >
      {children}
    </motion.div>
  );
}

// ---------- hyperspace ----------

export function Hyperspace({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const stars = Array.from({ length: 170 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.25 + Math.random() * 0.75, warm: Math.random() < 0.22 }));
    let raf = 0;
    let last = 0;
    let boost = 0;
    let lastY = window.scrollY;
    let visible = false;
    let ink = "255,255,255";
    const readInk = () => {
      const m = getComputedStyle(cv).color.match(/\d+/g);
      if (m) ink = m.slice(0, 3).join(",");
    };
    readInk();
    const modeWatch = new MutationObserver(readInk);
    modeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

    const size = () => {
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
    };
    const draw = (now: number) => {
      const dt = Math.min(50, now - last || 16) / 1000;
      last = now;
      // scrolling adds speed, which then eases away
      const y = window.scrollY;
      boost = Math.min(7, boost * 0.93 + Math.abs(y - lastY) * 0.05);
      lastY = y;
      const w = cv.width;
      const h = cv.height;
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.hypot(cx, cy);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      for (const st of stars) {
        const speed = st.v * (0.16 + boost * 0.5) * (0.25 + st.r * 1.6);
        const from = st.r;
        st.r += speed * dt;
        const tail = Math.max(0.004, st.r - from) * (2.5 + boost * 1.5);
        const x0 = cx + Math.cos(st.a) * (st.r - tail) * R;
        const y0 = cy + Math.sin(st.a) * (st.r - tail) * R * 0.9;
        const x1 = cx + Math.cos(st.a) * st.r * R;
        const y1 = cy + Math.sin(st.a) * st.r * R * 0.9;
        ctx.strokeStyle = st.warm ? `rgba(243,146,0,${Math.min(1, 0.25 + st.r * 1.2)})` : `rgba(${ink},${Math.min(0.75, 0.12 + st.r * 0.8)})`;
        ctx.lineWidth = (0.6 + st.r * 1.6) * dpr;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        if (st.r > 1.05) {
          st.r = 0.02 + Math.random() * 0.12;
          st.a = Math.random() * Math.PI * 2;
        }
      }
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };

    size();
    draw(0); // one still frame, also the whole show for reduced motion
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduce) {
        last = 0;
        lastY = window.scrollY;
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(cv);
    window.addEventListener("resize", size);
    return () => {
      io.disconnect();
      modeWatch.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}

// ---------- headline out of a blur, word by word ----------

export function BlurWords({ text, wordClass = "", delay = 0, split = true }: { text: string; wordClass?: string; delay?: number; split?: boolean }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  if (reduce) return <span className={wordClass}>{text}</span>;
  // one piece: for a gradient phrase, so the gradient runs across the whole phrase and not per word
  if (!split)
    return (
      <motion.span
        className={wordClass}
        initial={{ opacity: 0, filter: "blur(12px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {text}
      </motion.span>
    );
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <motion.span
            className={`inline-block ${wordClass}`}
            initial={{ opacity: 0, y: "0.3em", filter: "blur(12px)" }}
            animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: delay + i * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

// ---------- words that light up with the scroll ----------

export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrollWord key={i} p={scrollYProgress} from={i / words.length} to={(i + 1) / words.length}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </ScrollWord>
      ))}
    </p>
  );
}

function ScrollWord({ p, from, to, children }: { p: MotionValue<number>; from: number; to: number; children: ReactNode }) {
  const reduce = useReducedMotion();
  const opacity = useTransform(p, [from, to], [0.14, 1]);
  return <motion.span style={reduce ? undefined : { opacity }}>{children}</motion.span>;
}

// ---------- a figure that counts up ----------

export function Ticker({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const m = /\d[\d,]*(?:\.\d+)?/.exec(text);
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const grouped = m[0].includes(",");
    const target = Number(m[0].replace(/,/g, ""));
    const decimals = (m[0].split(".")[1] || "").length;
    const show = (v: number) => (grouped ? Math.round(v).toLocaleString("en-IN") : v.toFixed(decimals));
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + m[0].length);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const f = Math.min(1, (now - t0) / 1500);
          const eased = 1 - Math.pow(1 - f, 4);
          el.textContent = f < 1 ? before + show(target * eased) + after : text;
          if (f < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}

// ---------- agentic build: a labelled cursor fills the card in ----------

const BUILDERS = [
  { c: "#f39200", l: "layout" },
  { c: "#2bb88a", l: "content" },
  { c: "#5b8def", l: "style" },
];
const BUILD_S = 1.25;

export function AgentBuild({ children, className = "", delay = 0, as = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" }) {
  const reduce = useReducedMotion();
  const id = useId();
  const who = BUILDERS[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % BUILDERS.length];
  const Tag = as === "li" ? motion.li : motion.div;
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Tag
      className={`relative ${className}`}
      // Only this outer box is watched for coming into view, and the parts inside follow it.
      // The inner box starts fully clipped away, and a fully clipped box can count as not visible,
      // so if it watched for itself it might never be written in.
      initial="hide"
      whileInView="show"
      viewport={{ once: true, margin: "-70px" }}
      variants={{ hide: { opacity: 0, scale: 0.98 }, show: { opacity: 1, scale: 1 } }}
      transition={{ duration: 0.3, delay }}
    >
      {/* the content is written in from the top down; the negative insets keep anything that pokes out of the card */}
      <motion.div
        className="h-full"
        variants={{ hide: { clipPath: "inset(-24px -24px 100% -24px)" }, show: { clipPath: "inset(-24px -24px -24px -24px)" } }}
        transition={{ duration: BUILD_S, delay: delay + 0.2, ease: "linear" }}
      >
        {children}
      </motion.div>
      {/* the cursor works its way down the card, row by row, then leaves */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute z-10"
        variants={{
          hide: { opacity: 0, top: "0%", left: "6%" },
          show: { opacity: [0, 1, 1, 1, 1, 0], top: ["0%", "22%", "44%", "66%", "100%", "100%"], left: ["6%", "78%", "14%", "70%", "40%", "46%"] },
        }}
        transition={{ duration: BUILD_S + 0.35, delay: delay + 0.2, ease: "easeInOut", times: [0, 0.2, 0.42, 0.64, 0.9, 1] }}
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4 drop-shadow" aria-hidden>
          <path d="M2 1.5 L13.5 7.5 L8.3 8.8 L6.6 14 Z" fill={who.c} stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
        </svg>
        <span className="absolute left-3.5 top-3.5 whitespace-nowrap rounded-full px-2 font-mono text-[10px] font-semibold leading-4 text-black" style={{ background: who.c }}>
          {who.l}
        </span>
      </motion.span>
    </Tag>
  );
}

// ---------- a small car on the roadmap ----------

export function RoadCar({ className = "", drive = true }: { className?: string; drive?: boolean }) {
  const reduce = useReducedMotion();
  const car = (
    <svg viewBox="0 0 36 18" className="h-[18px] w-9 overflow-visible" aria-hidden>
      <ellipse cx="18" cy="17" rx="15" ry="1.2" fill="rgba(0,0,0,0.18)" />
      <path d="M2 12 Q2 8.2 6 8 L10 8 L13 3.6 Q13.7 2.5 15 2.5 L23 2.5 Q24.6 2.5 25.5 3.8 L28.5 8 L32 8.6 Q34 9 34 11 L34 12.4 Q34 13.5 33 13.5 L3 13.5 Q2 13.5 2 12.4 Z" fill="#f39200" />
      <path d="M14.4 4 L22.6 4 L25.6 8 L11.9 8 Z" fill="#fff" opacity="0.85" />
      <path d="M19 4 V8" stroke="#f39200" strokeWidth="1" />
      <rect x="32.4" y="9.6" width="1.6" height="1.8" rx="0.6" fill="#fff3c4" />
      <circle cx="9.5" cy="13.8" r="3.2" fill="#1d1d1f" />
      <circle cx="9.5" cy="13.8" r="1.2" fill="#d2d2d7" />
      <circle cx="27" cy="13.8" r="3.2" fill="#1d1d1f" />
      <circle cx="27" cy="13.8" r="1.2" fill="#d2d2d7" />
    </svg>
  );
  if (!drive)
    return (
      <motion.span
        aria-hidden
        className={className}
        initial={reduce ? false : { x: 150, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.6, delay: 0.3, ease: [0.3, 0, 0.15, 1] }}
      >
        {car}
      </motion.span>
    );
  // the wrapper spans the stretch of road to cover; the car runs from its start to its end and parks
  return (
    <span aria-hidden className={`pointer-events-none ${className}`}>
      <motion.span
        className="absolute top-0"
        initial={{ left: reduce ? "100%" : "0%" }}
        whileInView={{ left: "100%" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 2.6, delay: 0.4, ease: [0.45, 0, 0.15, 1] }}
      >
        <motion.span
          className="block"
          initial={{ y: 0 }}
          whileInView={reduce ? undefined : { y: [0, -1.2, 0, -0.8, 0] }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: 0.4, repeat: 4 }}
        >
          {car}
        </motion.span>
      </motion.span>
    </span>
  );
}

// ---------- reading progress, under the header ----------

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
  return <motion.span aria-hidden className="fixed inset-x-0 top-0 h-[2px] origin-left bg-brand-orange" style={{ scaleX }} />;
}

// ---------- jelly scroll ----------

export function Jelly({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const speed = useVelocity(scrollY);
  // a small lean only: enough to feel soft, never enough to make text hard to read
  const skewY = useSpring(useTransform(speed, [-2600, 0, 2600], [2.2, 0, -2.2], { clamp: true }), { stiffness: 220, damping: 20 });
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} style={{ skewY }}>
      {children}
    </motion.div>
  );
}

// ---------- the fluid cursor, site-wide ----------

// A quiet version of the liquid reveal that works anywhere on the page, not only in the hero.
// It sits above the page and lets a faint warm grid show through a soft blob under the cursor.
// Elements marked data-no-fluid (the particle car) switch it off while the cursor is over them.
const FLUID_OFF =
  '[data-no-fluid], header, .scene, .hairline, .hairline-light, .bp-card, figure, table, canvas, video, img, [class*="rounded-xl"], [class*="rounded-2xl"], [class*="rounded-3xl"], [class*="rounded-["], [class*="rounded-sm"]';

export function FluidCursor({ size = 150 }: { size?: number }) {
  const reduce = useReducedMotion();
  const x1 = useSpring(-999, { stiffness: 220, damping: 28 });
  const y1 = useSpring(-999, { stiffness: 220, damping: 28 });
  const x2 = useSpring(-999, { stiffness: 60, damping: 16 });
  const y2 = useSpring(-999, { stiffness: 60, damping: 16 });
  const r = useSpring(0, { stiffness: 100, damping: 20 });
  const r2 = useTransform(r, (v) => v * 0.7);
  const mask = useMotionTemplate`radial-gradient(circle ${r}px at ${x1}px ${y1}px, #000 30%, transparent 100%), radial-gradient(circle ${r2}px at ${x2}px ${y2}px, #000 25%, transparent 100%)`;

  useEffect(() => {
    if (reduce) return;
    let inside = false;
    const move = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      if (!inside) {
        inside = true;
        x1.jump(e.clientX);
        y1.jump(e.clientY);
        x2.jump(e.clientX);
        y2.jump(e.clientY);
      }
      x1.set(e.clientX);
      y1.set(e.clientY);
      x2.set(e.clientX);
      y2.set(e.clientY);
      // only over plain page: never over the header, a card, a panel, a picture or an animation
      const off = (e.target as Element | null)?.closest?.(FLUID_OFF);
      r.set(off ? 0 : size);
    };
    const leave = () => {
      inside = false;
      r.set(0);
    };
    // a finger: the blob follows it while it is on the screen, also during a scroll
    const finger = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (!inside) {
        inside = true;
        x1.jump(t.clientX);
        y1.jump(t.clientY);
        x2.jump(t.clientX);
        y2.jump(t.clientY);
      }
      x1.set(t.clientX);
      y1.set(t.clientY);
      x2.set(t.clientX);
      y2.set(t.clientY);
      r.set((e.target as Element | null)?.closest?.(FLUID_OFF) ? 0 : size * 0.85);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("touchstart", finger, { passive: true });
    document.addEventListener("touchmove", finger, { passive: true });
    document.addEventListener("touchend", leave, { passive: true });
    document.addEventListener("touchcancel", leave, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("touchstart", finger);
      document.removeEventListener("touchmove", finger);
      document.removeEventListener("touchend", leave);
      document.removeEventListener("touchcancel", leave);
    };
  }, [reduce, size, x1, y1, x2, y2, r]);

  return (
    <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-40" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <div className="fx-reveal-layer absolute inset-0" />
    </motion.div>
  );
}
