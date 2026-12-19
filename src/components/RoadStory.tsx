"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { crashInfo } from "@/data/site";
import { STEPS, STEPS_WITHOUT } from "./HowItWorks";
import RoadWorld from "./RoadWorld";
import { useCompact } from "./useCompact";
import { clamp01, phase } from "./useStepClock";

/*
  How it works, told by scrolling (phase 4, Dec 2026). The owner shared a reel of a freight
  site: a truck seen from the side travels along a thin road line as the page is scrolled,
  with one huge faint word behind it and large type beside it, and later the view turns to
  the road from above. This is that language in the site's own palette, in 2D (a 3D version
  was built first and rejected as ugly: "it can be 2D, it should be appealing and professional").

  The stage is pinned and the scroll is the clock. The whole story is one picture, drawn in
  `RoadWorld.tsx`: the same road seen from the side from the ride to the hospital, with a
  camera that pulls back and travels (the owner found a side view followed by a map from above
  felt like two different pictures). Each step takes one stretch of scroll: the first part
  plays it and the rest holds it finished, so nothing rests half-drawn.
*/

type Mode = "with" | "without";
type Vehicle = "bike" | "car";

const N = STEPS.length;
// Share of a step's scroll that plays it; the short rest holds it finished. It was 0.72, and the
// owner found the 28% hold a dead gap ("I have to scroll a little more, and then the second part
// comes"), so the picture now moves for almost the whole scroll and one step runs into the next.
const PLAY = 0.92;
const REST = (1 + PLAY) / 2; // where in a step a jump lands: finished, and still inside the step
const STEP_VH = 170; // a long stretch per step, so nothing rushes past (the owner found 95, then 140, too fast)
const EASE_MS = 420; // how softly the drawing follows the scroll
const STEP_MS = 2000; // the fastest a step may play, however hard the page is flung
const smooth = (t: number) => t * t * (3 - 2 * t);
const GLIDE = { type: "spring", stiffness: 150, damping: 24, mass: 1 } as const;

export default function RoadStory() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ step: 0, p: 0, clock: 0 });
  const [mode, setMode] = useState<Mode>("with");
  const [vehicle, setVehicle] = useState<Vehicle>("bike");
  const compact = useCompact();
  const reduce = useReducedMotion();
  const { step, p } = s;
  const steps = mode === "with" ? STEPS : STEPS_WITHOUT;
  const st = steps[step];
  const info = crashInfo[mode][step];

  // where the page must be scrolled for the story to stand at step f (0 is the start of the ride, 1.5 is half-way through the crash)
  const topAt = (f: number) => {
    const el = track.current;
    const pin = stage.current;
    if (!el || !pin) return 0;
    return el.getBoundingClientRect().top + window.scrollY + (f / N) * (el.offsetHeight - pin.offsetHeight);
  };
  // A step's name along the foot goes to the START of that step, so it can be watched from its
  // beginning (it used to land on the step already finished; the owner asked for this).
  const goTo = (i: number) => window.scrollTo({ top: topAt(i + 0.01), behavior: reduce ? "auto" : "smooth" });

  // Each story keeps its own place. A story that has not been watched yet opens at the ride, so
  // it is seen from the beginning; one that has been watched comes back where it was left.
  const seen = useRef<Record<Mode, boolean>>({ with: true, without: false });
  const place = useRef<Record<Mode, number | null>>({ with: null, without: null });
  const snap = useRef(false);
  const switchTo = (m: Mode) => {
    if (m === mode) return;
    const el = track.current;
    const pin = stage.current;
    // only once the story is on the stage; above or below it, the switch just changes the story
    const pinned = !!el && !!pin && el.getBoundingClientRect().top <= 1 && el.getBoundingClientRect().bottom >= pin.offsetHeight - 1;
    if (pinned) {
      place.current[mode] = window.scrollY;
      const top = seen.current[m] ? (place.current[m] ?? window.scrollY) : topAt(0.01);
      snap.current = true; // the picture changes story in one fade; it must not rewind through the steps
      window.scrollTo({ top, behavior: "instant" });
    }
    seen.current[m] = true;
    setMode(m);
  };

  // one loop while the story is on screen: it reads the scroll and eases the drawing toward it
  useEffect(() => {
    const el = track.current;
    const pin = stage.current;
    if (!el || !pin) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last: number | null = null;
    let shown = -1;
    let visible = false;
    const tick = (now: number) => {
      raf = 0;
      if (!visible) {
        last = null;
        return;
      }
      const dt = last == null ? 0 : Math.min(250, now - last);
      last = now;
      const range = Math.max(1, el.offsetHeight - pin.offsetHeight);
      const want = clamp01(-el.getBoundingClientRect().top / range) * N;
      if (shown < 0 || still || snap.current) {
        shown = want;
        snap.current = false;
      }
      else {
        // Ease toward the scroll, but never faster than a watchable pace. Scrolled hard, the drawing
        // used to race to catch up and the detection was skipped; now it only hurries a little
        // (a step in 0.9s at most) and plays everything. Only a jump of several steps goes quicker.
        const d = want - shown;
        const far = Math.abs(d) > 2.2;
        const cap = (far ? Math.abs(d) / 1600 : Math.min(1 / 900, Math.max(1 / STEP_MS, Math.abs(d) / 1600))) * dt;
        shown += Math.max(-cap, Math.min(cap, d * (1 - Math.exp(-dt / EASE_MS))));
      }
      if (Math.abs(want - shown) < 0.0004) shown = want;
      const k = Math.min(N - 1, Math.floor(shown));
      const prog = clamp01((shown - k) / PLAY);
      setS((v) => (still && v.step === k && v.p === prog ? v : { step: k, p: prog, clock: still ? v.clock : v.clock + dt }));
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // ?step=N opens the page at step N (1-7); ?view=without opens the other story
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const n = Number(q.get("step"));
    const without = q.get("view") === "without";
    if (!n && !without) return;
    const id = window.setTimeout(() => {
      if (without) {
        seen.current.without = true;
        setMode("without");
      }
      const el = track.current;
      const pin = stage.current;
      if (n && el && pin) {
        const i = Math.max(0, Math.min(N - 1, n - 1));
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + REST) / N) * (el.offsetHeight - pin.offsetHeight), behavior: "auto" });
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div ref={track} style={{ height: `calc(100svh + ${N * STEP_VH}vh)` }}>
      <div ref={stage} className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[76px]" data-no-fluid>
        {/* the same crash, two ways, and the vehicle */}
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 px-3 pt-1 sm:pt-3">
          <div className="glass-seg relative grid w-full max-w-md grid-cols-2 rounded-full p-1" role="radiogroup" aria-label="Compare the same crash without and with TRATA">
            <span aria-hidden className="glass-thumb seg-squash absolute inset-y-1 rounded-full" data-side={mode === "with" ? "end" : "start"} />
            {(["without", "with"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => switchTo(m)}
                className={`relative h-11 rounded-full px-3 text-[16px] font-semibold tracking-tight transition-colors duration-300 sm:text-[17px] ${mode === m ? "text-fg" : "text-fg/50 hover:text-fg/80"}`}
              >
                {m === "with" ? "With TRATA" : "Without TRATA"}
              </button>
            ))}
          </div>
          <div className="glass-seg flex rounded-full p-1" role="radiogroup" aria-label="Vehicle">
            {(["bike", "car"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={vehicle === v}
                onClick={() => setVehicle(v)}
                className={`tap relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-500 ${vehicle === v ? "text-fg" : "text-fg/55 hover:text-fg"}`}
              >
                {vehicle === v && <motion.span layoutId={reduce ? undefined : "road-vehicle"} className="glass-thumb absolute inset-0 rounded-full" transition={GLIDE} />}
                <span className="relative">{v === "bike" ? "Bike" : "Car"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="road-grid mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-rows-[minmax(0,1fr)_auto] sm:max-lg:grid-rows-[minmax(0,1fr)_auto_minmax(0,0.25fr)] gap-x-12 px-3 sm:px-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.4fr)] lg:grid-rows-1 lg:items-center">
          {/* the words, large, beside the picture */}
          <div className="road-words order-2 lg:order-1">
            <motion.div
              key={`${mode}-${step}`}
              className="max-lg:h-[13.25rem] max-lg:overflow-hidden max-lg:pt-2 sm:max-lg:h-[11.5rem]"
              initial={{ opacity: 0, y: reduce ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="eyebrow">
                {step + 1} / {N} · {st.tag}
              </p>
              <h2 className="headline mt-2 text-[1.7rem] leading-[1.06] sm:text-[2.2rem] lg:mt-4 lg:text-[clamp(2.4rem,3.6vw,3.6rem)]">{st.title}</h2>
              <p className="mt-2.5 text-[14px] leading-[1.45] text-fg/65 sm:text-[16px] sm:leading-relaxed lg:mt-6 lg:text-[18px]">{st.body}</p>
              {/* what the box decides, on the vehicle (step 2, with TRATA) */}
              {mode === "with" && step === 1 && (
                <dl className="mt-5 hidden grid-cols-4 gap-4 border-t border-fg/10 pt-5 lg:grid">
                  {[
                    ["Accident?", "yes"],
                    ["Severity", "serious"],
                    ["Impact", "front"],
                    ["Victim state", "probable"],
                  ].map(([k, v], i) => (
                    <div key={k} style={{ opacity: smooth(phase(p, 0.58 + i * 0.08, 0.74 + i * 0.08)) }}>
                      <dt className="text-[14px] text-fg/55">{k}</dt>
                      <dd className="mt-0.5 text-[20px] font-semibold tracking-tight text-accent">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </motion.div>
          </div>

          {/* the picture: one road, seen from the side. It is not a button: a click on it used to swap the story, which the owner reported as a bug. */}
          <div className="road-pic relative order-1 grid min-h-0 self-stretch lg:order-2">
            <AnimatePresence initial={false}>
              {/* one picture for the whole story; only a change of story fades, into focus */}
              <motion.div
                key={mode}
                className="road-side col-start-1 row-start-1 grid min-h-0"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.02, filter: compact ? "blur(0px)" : "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              >
                <RoadWorld step={step} p={p} clock={s.clock} vehicle={vehicle} withT={mode === "with"} compact={compact} word={st.short} note={st.note} info={info} label={`Step ${step + 1}: ${st.title}`} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* the seven steps along the foot: how far the scroll has come, and a way to jump */}
        <div className="shrink-0 px-3 pb-3 sm:px-8 sm:pb-5">
          <div className="mx-auto max-w-7xl">
            <div className="h-px bg-fg/15">
              <div className="h-px bg-brand-orange" style={{ width: `${((step + p) / N) * 100}%`, boxShadow: "0 0 0 0.5px var(--accent)" }} />
            </div>
            <div className="road-steps mt-1 hidden grid-cols-7 sm:grid">
              {steps.map((x, i) => (
                <button
                  key={x.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={`tap py-2 text-left text-[14px] font-medium transition-colors duration-500 ${i === step ? "text-fg" : i < step ? "text-fg/60 hover:text-fg" : "text-fg/35 hover:text-fg/70"}`}
                >
                  <span className="tabular-nums text-fg/40">{i + 1}</span> {x.short}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* the whole story as plain text, for screen readers */}
        <ol className="sr-only">
          {steps.map((x) => (
            <li key={x.title}>
              {x.title}. {x.body}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
