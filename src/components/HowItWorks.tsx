"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { along, pathD, phase, useStepClock, type Pt } from "./useStepClock";
import { useCompact } from "./useCompact";
import { crashInfo } from "@/data/site";

/*
  How TRATA works, in six steps. One clock drives the whole scene (see useStepClock),
  so Pause freezes everything exactly where it is.
  Concept illustration: it shows the idea, not the detailed design.
*/

type Vehicle = "bike" | "car";
type Impact = "front" | "side" | "rear";
type Mode = "with" | "without";
type Step = { tag: string; title: string; short: string; note: string; body: string };

const STEP_MS = 6000;

// The same crash as it goes today. Every step comes from the seven gaps on the Problem
// page (`gaps` in site.ts). The gaps are hypotheses in the project documents, so they are
// worded as "can" and "may"; the two study findings quoted here are sourced in
// `sources` (site.ts, shown on /sources/). Same number of steps as the TRATA story, to compare step for step.
export const STEPS_WITHOUT: Step[] = [
  {
    tag: "Without TRATA",
    title: "The same ride",
    short: "Ride",
    note: "Riding. Nothing is watching.",
    body: "The same road and the same vehicle, but nothing on board is watching. If something goes wrong, the vehicle cannot tell anyone.",
  },
  {
    tag: "Without TRATA",
    title: "The crash can go unnoticed",
    short: "Crash",
    note: "Crash. Nobody saw it.",
    body: "On an empty stretch or at night, a crash can go unnoticed. Nothing on the vehicle reports it, so no alert leaves the spot.",
  },
  {
    tag: "Without TRATA",
    title: "Waiting for someone to pass",
    short: "Waiting",
    note: "Waiting for someone to pass.",
    body: "Help may start only when someone happens to pass. Until then nothing moves: the ambulance, the family and the hospital do not know.",
  },
  {
    tag: "Without TRATA",
    title: "Bystanders may hesitate",
    short: "Hesitate",
    note: "Someone stops, and hesitates.",
    body: "Someone stops. Bystanders may hesitate, and the first minutes can pass without anyone stepping in.",
  },
  {
    tag: "Without TRATA",
    title: "A call, but where exactly?",
    short: "Call",
    note: "A call is made. But where exactly?",
    body: "A call is made, if there is signal. The caller may know something happened but not exactly where, and time goes into describing the spot. In one hospital study, a delay in communication was behind one in five late arrivals.",
  },
  {
    tag: "Without TRATA",
    title: "One ambulance, far away",
    short: "Ambulance",
    note: "One ambulance, far away, looking.",
    body: "Only now does an ambulance set off, and the nearest one may be far away. With a description instead of a location, it may have to look for the place. Nobody nearby is asked to help. In the same study, no transport being available was the most common reason for arriving late.",
  },
  {
    tag: "Without TRATA",
    title: "The hospital was not told",
    short: "Hospital",
    note: "The hospital was not told.",
    body: "The victim can reach the hospital with no record ahead of them. Responders, family and the hospital may each hold a piece of the story, with nobody holding all of it.",
  },
];

export const STEPS: Step[] = [
  {
    tag: "Detect",
    title: "The ride",
    short: "Ride",
    note: "Riding. The box is watching.",
    body: "The TRATA box rides with the vehicle. Sensor nodes at its pain points (front, rear and sides) feed one central unit, which always knows where it is.",
  },
  {
    tag: "Detect",
    title: "Crash detected",
    short: "Crash",
    note: "Crash detected on the vehicle, in seconds.",
    body: "The box feels the impact and decides on the vehicle itself, offline, in seconds: is it a crash, how serious, where was it hit, and what is the rider's probable state? A pothole is not a crash. This is.",
  },
  {
    tag: "Alert",
    title: "Alert reaches TRATA",
    short: "Alert",
    note: "Alert: box, phone, tower, TRATA.",
    body: "The box hands the alert to the paired phone over Bluetooth. The phone sends it through the nearest cell tower to the TRATA backend, which opens an incident at the exact spot. No signal? The box keeps logging and sends the moment a route appears.",
  },
  {
    tag: "Respond",
    title: "The location link goes first",
    short: "Link first",
    note: "One link to ambulance, family and a cab.",
    body: "Before anyone moves, TRATA shares a live location link with three people: the ambulance, a family member and the nearest verified cab driver. Cab drivers are searched one hexagon ring at a time; a driver can decline, and the search widens until one accepts.",
  },
  {
    tag: "Respond",
    title: "Help moves in parallel",
    short: "Parallel",
    note: "Ambulance and cab set off together.",
    body: "With the same location, the ambulance and the cab driver set off at the same time. No queue: neither waits for the other. The cab is closer, so it reaches the victim first.",
  },
  {
    tag: "Care",
    title: "Cab hands over to the ambulance",
    short: "Handover",
    note: "Cab hands over. Its link closes.",
    body: "The cab brings the victim to the ambulance. At that handover the cab's link closes and its access to the location is removed. From here, only the ambulance and the family see the location.",
  },
  {
    tag: "Care",
    title: "To the hospital",
    short: "Hospital",
    note: "The hospital has the record before arrival.",
    body: "The ambulance takes the victim to the hospital, which receives the incident record before arrival. The family follows live until a safe handover.",
  },
];

// ---------- scene geometry (viewBox 1000 x 600) ----------
const C: Pt = { x: 400, y: 360 }; // crash spot
const PHONE: Pt = { x: C.x - 62, y: C.y + 34 }; // beside the victim after the crash
const TOWER: Pt = { x: 150, y: 118 };
const BACKEND: Pt = { x: 480, y: 86 };
const HOSP: Pt = { x: 890, y: 112 };
const FAMILY: Pt = { x: 110, y: 520 };
const AMB_ROUTE: Pt[] = [
  { x: 830, y: 170 },
  { x: 700, y: 170 },
  { x: 700, y: C.y },
  { x: 640, y: C.y },
];
const ALERT_PTS: Pt[] = [
  { x: C.x, y: C.y - 8 },
  PHONE,
  { x: 270, y: 250 },
  { x: TOWER.x + 6, y: TOWER.y - 34 },
  { x: 320, y: 60 },
  { x: BACKEND.x - 46, y: BACKEND.y - 4 },
];

// flat-top hexagons around the crash
const HEX = 44;
const SQ3 = Math.sqrt(3);
const hexAt = (q: number, r: number): Pt => ({ x: C.x + HEX * 1.5 * q, y: C.y + HEX * SQ3 * (r + q / 2) });
const DIRS = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];
function ring(k: number) {
  const out: { q: number; r: number }[] = [];
  let q = DIRS[4][0] * k;
  let r = DIRS[4][1] * k;
  for (let side = 0; side < 6; side++)
    for (let j = 0; j < k; j++) {
      out.push({ q, r });
      q += DIRS[side][0];
      r += DIRS[side][1];
    }
  return out;
}
const RING1 = ring(1).map((h) => hexAt(h.q, h.r));
const RING2 = ring(2).map((h) => hexAt(h.q, h.r));
const hexPts = (c: Pt, s = HEX - 2) =>
  Array.from({ length: 6 }, (_, i) => `${(c.x + s * Math.cos((Math.PI / 3) * i)).toFixed(1)},${(c.y + s * Math.sin((Math.PI / 3) * i)).toFixed(1)}`).join(" ");

const CAB_DECLINE = hexAt(-1, 0);
const CAB_ACCEPT = hexAt(2, 0);
const CAB_IDLE = hexAt(-1, 2);
// cab: to the victim, then on to meet the ambulance
const CAB_ROUTE: Pt[] = [CAB_ACCEPT, { x: CAB_ACCEPT.x, y: C.y + 40 }, { x: C.x + 26, y: C.y + 40 }, { x: 604, y: C.y + 40 }];
const CAB_AT_VICTIM = 0.444; // fraction of CAB_ROUTE where the victim is
const VICTIM: Pt = { x: C.x - 30, y: C.y + 30 };

// phone framing: a portrait window onto the 1000 x 600 scene
const CAM_W = 460;
const CAM_H = 580;

// ---------- the same street without TRATA ----------
// the ambulance has only a description: it overshoots the turn, comes back, then finds the spot
const AMB_SEARCH: Pt[] = [
  { x: 830, y: 170 },
  { x: 520, y: 170 },
  { x: 700, y: 170 },
  { x: 700, y: C.y },
  { x: 492, y: C.y },
];
const AMB_BACK: Pt[] = [
  { x: 492, y: C.y },
  { x: 700, y: C.y },
  { x: 700, y: 170 },
  { x: 830, y: 170 },
];
const BYSTANDER: Pt = { x: 310, y: 430 };
const WALK: Pt[] = [{ x: 260, y: 600 }, { x: 260, y: 440 }, BYSTANDER];
const IDLE_CABS: Pt[] = [
  { x: 260, y: 250 },
  { x: 560, y: 450 },
  { x: 620, y: 250 },
];
const GUESS: Pt = { x: 470, y: 330 }; // the area the caller describes

// one soft spring for every sheet of glass that moves between choices
const GLIDE = { type: "spring", stiffness: 150, damping: 24, mass: 1 } as const;

const SEVERITY: Record<Impact, string> = { front: "serious", side: "serious", rear: "moderate" };

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const clk = useStepClock(STEPS.length, STEP_MS, ref);
  const { step, p, playing, toggle, go, pauseAt } = clk;
  const [vehicle, setVehicle] = useState<Vehicle>("bike");
  const [impact, setImpact] = useState<Impact>("front");
  const [mode, setMode] = useState<Mode>("with");
  const compact = useCompact();
  const reduce = useReducedMotion();
  // true once the reader has changed story: the first arrival on the page plays no switch motion
  const [switched, setSwitched] = useState(false);
  const last = STEPS.length - 1;
  const steps = mode === "with" ? STEPS : STEPS_WITHOUT;
  const other: Mode = mode === "with" ? "without" : "with";

  // ?step=N opens the walkthrough paused at step N (1-7); ?view=without opens the other story
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const n = Number(q.get("step"));
    const without = q.get("view") === "without";
    if (!n && !without) return;
    const id = setTimeout(() => {
      if (without) setMode("without");
      if (n) pauseAt(n - 1);
    }, 0);
    return () => clearTimeout(id);
  }, [pauseAt]);

  // each story keeps its own place: the first switch to a story starts it from the
  // beginning, and coming back to it returns to the step it was left on (the user's rule)
  const place = useRef<Record<Mode, number>>({ with: 0, without: 0 });
  const switchTo = (m: Mode) => {
    if (m === mode) return;
    place.current[mode] = step;
    setSwitched(true);
    setMode(m);
    clk.startAt(place.current[m]);
  };

  const s = steps[step];

  return (
    <div ref={ref} className="overflow-hidden rounded-3xl scene border border-fg/10 dark:shadow-[0_40px_120px_-50px_rgba(243,146,0,0.2)]">
      {/* The same crash, two ways. A glass control like the header and the second button: a
          translucent track with a lit top edge, and a raised sheet of glass that glides to the
          story on show (the user asked for the site's translucent look here, Dec 2026). */}
      <div className="flex justify-center border-b border-fg/10 px-3 py-3.5 sm:px-5">
        <div className="glass-seg relative grid w-full max-w-md grid-cols-2 rounded-full p-1" role="radiogroup" aria-label="Compare the same crash without and with TRATA">
          <span
            aria-hidden
            // .seg-squash: the edge facing the new side leaves first and the other catches up,
            // so the sheet stretches as it crosses and lands at its own width
            className="glass-thumb seg-squash absolute inset-y-1 rounded-full"
            data-side={mode === "with" ? "end" : "start"}
          />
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
      </div>

      {/* step tabs */}
      <div className="grid grid-cols-7 gap-1 border-b border-fg/10 px-3 py-3 sm:px-5">
        {steps.map((st, i) => (
          <button
            key={st.title}
            type="button"
            onClick={() => go(i)}
            aria-current={i === step ? "step" : undefined}
            className={`tap relative h-11 whitespace-nowrap rounded-full px-2 text-sm font-medium transition-colors duration-500 sm:h-8 sm:text-xs ${
              i === step ? "text-fg" : i < step ? "text-fg/70 hover:text-fg" : "text-fg/40 hover:text-fg/70"
            }`}
          >
            {/* the glass under the step on show glides to the next one instead of jumping */}
            {i === step && (
              <motion.span
                layoutId={reduce ? undefined : "walk-step"}
                className="glass-thumb absolute inset-0 overflow-hidden rounded-full"
                transition={GLIDE}
              >
                <span className="absolute inset-y-0 left-0 bg-brand-orange/25" style={{ width: `${p * 100}%` }} />
              </motion.span>
            )}
            <span className="relative">
              {i + 1}
              <span className="hidden sm:inline">. {st.short}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_330px]">
        {/* SCENE with the pause button up front */}
        <div className="relative flex flex-col justify-center overflow-hidden border-b border-fg/10 pt-14 lg:border-b-0 lg:border-r lg:pt-0">
          {/* changing story works like the Fieldnotes tabs: the new scene slides in from the side its
              word is on while fading up, and one band of light crosses it. Opacity and transform only. */}
          <motion.div
            key={mode}
            initial={reduce || !switched ? { opacity: 0 } : { opacity: 0, x: mode === "with" ? "3%" : "-3%" }}
            animate={{ opacity: 1, x: "0%" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            {mode === "with" ? (
              <Scene step={step} p={p} clock={clk.clock} vehicle={vehicle} impact={impact} compact={compact} note={s.note} info={crashInfo.with[step]} />
            ) : (
              <SceneWithout step={step} p={p} clock={clk.clock} vehicle={vehicle} impact={impact} compact={compact} note={s.note} info={crashInfo.without[step]} />
            )}
          </motion.div>
          {switched && !reduce && (
            <motion.span
              key={`band-${mode}`}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[45%]"
              style={{ background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)" }}
              initial={{ x: mode === "with" ? "330%" : "-110%", opacity: 0 }}
              animate={{ x: mode === "with" ? "-110%" : "330%", opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1], delay: 0.05 }}
            />
          )}

          <div className="absolute left-3 top-3 flex items-center gap-2 sm:left-4 sm:top-4">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause animation" : "Play animation"}
              className="glass-pill glass-tint flex min-h-11 items-center gap-2.5 rounded-full py-1 pl-1.5 pr-4 text-[15px] font-semibold text-fg active:scale-[0.97]"
            >
              {/* glass, with the one orange mark: the same pairing as the walkthrough button on Home */}
              <span className="icon-x h-8 w-8 rounded-full bg-brand-orange text-black">
                <span data-off={playing ? undefined : ""}>
                  <PauseIcon />
                </span>
                <span data-off={playing ? "" : undefined}>
                  <PlayIcon />
                </span>
              </span>
              {playing ? "Pause" : clk.ended ? "Replay" : "Play"}
            </button>
            <span className="glass-pill hidden rounded-full px-3.5 py-2 text-sm text-fg/80 sm:inline">
              Step {step + 1} of {STEPS.length} · {s.title}
            </span>
          </div>
          {/* progress through the current step */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-fg/5">
            <div className="h-full bg-brand-orange" style={{ width: `${p * 100}%` }} />
          </div>
        </div>

        {/* PANEL */}
        <div className="flex flex-col p-6">
          <p className="eyebrow text-accent">
            {step + 1} / {STEPS.length} · {s.tag}
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight">{s.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-fg/70">{s.body}</p>
          {clk.ended && (
            <button
              type="button"
              onClick={() => {
                place.current[mode] = step;
                setSwitched(true);
                setMode(other);
                clk.restart();
              }}
              className="tap mt-4 self-start text-left text-[17px] font-medium text-link"
            >
              Now watch the same crash {other === "with" ? "with" : "without"} TRATA ›
            </button>
          )}

          {/* a plain section under a rule, not a box: the scene is already one box and the record
              below another, and a third inside them stopped meaning anything */}
          <div className="mt-5 border-t border-fg/10 pt-4">
            <p className="text-sm font-semibold text-fg/70">Try it</p>
            <Toggle label="Vehicle" value={vehicle} options={[["bike", "Bike"], ["car", "Car"]]} onChange={(v) => setVehicle(v as Vehicle)} />
            <Toggle
              label="Hit at"
              value={impact}
              options={[["front", "Front"], ["side", "Side"], ["rear", "Rear"]]}
              onChange={(v) => setImpact(v as Impact)}
            />
          </div>

          {mode === "with" ? <IncidentRecord step={step} vehicle={vehicle} impact={impact} /> : <KnownRecord step={step} />}

          <div className="order-first mb-5 flex items-center gap-2 lg:order-none lg:mb-0 lg:mt-auto lg:pt-6">
            <CtrlButton onClick={() => go(step - 1)} disabled={step === 0} label="Previous step">
              ←
            </CtrlButton>
            <span className="flex-1 text-center text-sm text-fg/55">
              Step {step + 1} of {STEPS.length}
            </span>
            <CtrlButton onClick={() => go(step + 1)} disabled={step === last} label="Next step">
              →
            </CtrlButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- panel pieces ----------------

const PauseIcon = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
    <rect x="3" y="2" width="3.5" height="12" rx="1" />
    <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
    <path d="M4 2.5v11l9.5-5.5z" />
  </svg>
);

function Toggle({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-3 flex items-center justify-between gap-3">
      <span className="text-sm text-fg/60">{label}</span>
      <div className="glass-seg flex rounded-full p-1" role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={`tap relative rounded-full px-3 py-1 text-sm font-medium transition-colors duration-500 ${value === v ? "text-fg" : "text-fg/55 hover:text-fg"}`}
          >
            {value === v && <motion.span layoutId={reduce ? undefined : `walk-choice-${label}`} className="glass-thumb absolute inset-0 rounded-full" transition={GLIDE} />}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function CtrlButton({ onClick, disabled, label, children }: { onClick: () => void; disabled: boolean; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="glass-pill grid h-11 w-11 place-items-center rounded-full text-fg/80 active:scale-[0.95] disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function IncidentRecord({ step, vehicle, impact, max }: { step: number; vehicle: Vehicle; impact: Impact; max?: number }) {
  const status = ["riding · logging", "crash detected", "incident open", "link shared", "help on the way", "handover", "to hospital"][step];
  const rows: [string, string, number][] = [
    ["status", status, 0],
    ["accident", "yes · not a pothole", 1],
    ["vehicle", `${vehicle} · hit ${impact}`, 1],
    ["severity", SEVERITY[impact], 1],
    ["route", "phone → tower → TRATA", 2],
    ["link", "ambulance · family · cab", 3],
    ["cab driver", "accepted · ring 2", 3],
    ["moving", "ambulance + cab, together", 4],
    ["handover", "cab → ambulance", 5],
    ["cab link", "closed · location removed", 5],
    ["hospital", "record received", 6],
  ];
  return <RecordBox name="incident_record" rows={rows} step={step} max={max} />;
}

// the other story: what anyone actually knows, step by step
function KnownRecord({ step, max }: { step: number; max?: number }) {
  const status = ["riding", "crashed · unnoticed", "waiting for a passer-by", "bystander stopped", "call made", "ambulance searching", "at the hospital"][step];
  const rows: [string, string, number][] = [
    ["status", status, 0],
    ["alert", "none sent", 1],
    ["location", step >= 4 ? "described on a call" : "not known", step >= 4 ? 4 : 1],
    ["ambulance", step >= 5 ? "one, far away" : step === 4 ? "called" : "not called", step >= 5 ? 5 : step === 4 ? 4 : 1],
    ["nearby", "never asked", 5],
    ["family", "not told", 1],
    ["hospital", step >= 6 ? "no record ahead" : "not told", step >= 6 ? 6 : 1],
  ];
  return <RecordBox name="what_is_known" rows={rows} step={step} max={max} />;
}

function RecordBox({ name, rows, step, max }: { name: string; rows: [string, string, number][]; step: number; max?: number }) {
  // with `max` the record is a short log: the status line and the newest lines, so it never
  // outgrows a pinned panel
  const live = rows.filter(([, , at]) => step >= at);
  const shown = max && live.length > max ? [live[0], ...live.slice(live.length - (max - 1))] : live;
  return (
    <div className="mt-4 rounded-2xl bg-fg/[0.06] p-4 font-mono text-[13px] leading-[1.6]">
      <p className="mb-1 text-fg/40">{name}</p>
      {shown.map(([k, v, at]) => (
          <p key={k} className="flex gap-2">
            <span className="w-20 shrink-0 text-fg/40">{k}</span>
            {/* keyed by its text: a value that changes, or a row that arrives, flips in (.flap) */}
            <span key={v} className={`flap ${at === step && step > 0 ? "text-accent" : "text-fg/80"}`}>
              {v}
            </span>
          </p>
        ))}
    </div>
  );
}

// ---------------- the scene: a pure function of (step, p, clock) ----------------

type SceneProps = { step: number; p: number; clock: number; vehicle: Vehicle; impact: Impact; compact: boolean; note: string; info: string };

export function Scene({ step, p, clock, vehicle, impact, compact, note, info }: SceneProps) {
  // progress of step k: finished steps are 1, future steps 0
  const P = (k: number) => (k < step ? 1 : k > step ? 0 : p);
  const loop = (period: number, offset = 0) => ((clock + offset) % period) / period;

  // vehicle
  const veh = { x: 70 + (C.x - 70) * P(0), y: C.y };
  const crashed = step >= 1;
  const rot = (impact === "side" ? -24 : impact === "rear" ? 10 : 18) * phase(P(1), 0, 0.12);

  // alert path
  const a1 = phase(P(2), 0, 0.25);
  const a2 = phase(P(2), 0.25, 0.55);
  const a3 = phase(P(2), 0.55, 0.85);
  const packetOn = step === 2 && p < 0.9;
  const packet = along(ALERT_PTS, phase(P(2), 0, 0.85));
  const backendLit = step > 2 || (step === 2 && p > 0.85);

  // step 4: the location link goes out first; the hexagon search finds the cab driver
  const linkAF = phase(P(3), 0, 0.15); // ambulance + family
  const linkABadge = phase(P(3), 0.12, 0.22);
  const hexFadeOut = 1 - 0.75 * phase(P(4), 0, 0.3);
  const ring1 = phase(P(3), 0.18, 0.3) * hexFadeOut;
  const ring2 = phase(P(3), 0.45, 0.55) * hexFadeOut;
  const declinePinged = P(3) > 0.3;
  const declined = P(3) > 0.42;
  const acceptPinged = P(3) > 0.55;
  const accepted = P(3) > 0.68;
  const linkC = phase(P(3), 0.72, 0.86); // the cab driver gets the link once accepted
  const linkCBadge = phase(P(3), 0.84, 0.94);

  // step 5: both move at once; the cab is closer and reaches the victim first
  // step 6: the cab brings the victim to the ambulance; the cab's link closes
  const cabF = CAB_AT_VICTIM * phase(P(4), 0, 0.5) + (1 - CAB_AT_VICTIM) * phase(P(5), 0.12, 0.55);
  const cab = along(CAB_ROUTE, cabF);
  const ambF = 0.75 * phase(P(4), 0, 1) + 0.25 * phase(P(5), 0.1, 0.55) - phase(P(6), 0.15, 0.85);
  const amb = along(AMB_ROUTE, ambF);
  const ambMoving = step === 4 || (step === 5 && p > 0.1 && p < 0.55) || (step === 6 && p > 0.15 && p < 0.85);
  const handover = step > 5 || (step === 5 && p > 0.58);
  const cabLinkGone = step > 5 ? 1 : step === 5 ? phase(p, 0.62, 0.8) : 0;
  const cabDone = step > 5 || (step === 5 && p > 0.62);

  // the victim: at the crash, then in the cab, then in the ambulance
  const inCab = step === 5 && p >= 0.1 && !handover;
  const victim = inCab ? { x: cab.x, y: cab.y - 20 } : VICTIM;
  const showVictim = crashed && !handover;

  // the phone stays with the victim: on the ride, thrown clear in the crash,
  // then in the cab, then in the ambulance all the way to the hospital
  const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const thrown = phase(P(1), 0, 0.12);
  const pocketed = phase(P(5), 0, 0.1);
  const passed = phase(P(5), 0.55, 0.62);
  const phonePos = mix(
    mix(mix({ x: veh.x - 4, y: veh.y - 30 }, PHONE, thrown), { x: cab.x + 15, y: cab.y - 22 }, pocketed),
    { x: amb.x + 33, y: amb.y - 14 },
    passed,
  );
  const phoneScale = 0.6 + 0.4 * thrown * (1 - pocketed);
  const phoneLabel = thrown * (1 - pocketed) * (compact ? 1 - phase(P(4), 0, 0.1) : 1);

  // hospital
  const hosp = phase(P(6), 0, 0.15);
  const hospLit = step === 6 && p > 0.15;

  const dim = "color-mix(in srgb, var(--fg) 70%, transparent)";

  // On a phone the whole street is too small to read, so a camera frames the part of the
  // scene where the step is happening and pans with it. It shows nearly the full height.
  const k = compact ? 1.15 : 1; // text scale
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  let cx = Math.max(CAM_W / 2, Math.min(430, veh.x + 80)); // follow the ride
  cx = lerp(cx, 330, phase(P(2), 0, 0.15)); // phone, tower and TRATA
  cx = lerp(cx, 300, phase(P(3), 0, 0.1)); // the link reaches the family
  cx = lerp(cx, 430, phase(P(3), 0.16, 0.3)); // the hexagon search
  cx = lerp(cx, 640, phase(P(4), 0, 0.12)); // the ambulance sets off
  cx = lerp(cx, 545, phase(P(4), 0.2, 0.6)); // the cab reaches the victim
  cx = lerp(cx, 560, phase(P(5), 0.1, 0.5)); // handover
  cx = lerp(cx, 765, phase(P(6), 0.15, 0.85)); // to the hospital
  const viewBox = compact ? `${(cx - CAM_W / 2).toFixed(1)} ${(600 - CAM_H) / 2} ${CAM_W} ${CAM_H}` : "0 0 1000 600";

  return (
    <svg viewBox={viewBox} className="block h-auto w-full" role="img" aria-label={`Step ${step + 1}: ${STEPS[step].title}`}>
      <Backdrop />

      {/* hexagon search around the crash */}
      {RING1.map((h, i) => (
        <polygon key={`r1-${i}`} points={hexPts(h)} fill="rgba(243,146,0,0.08)" stroke="#f39200" strokeOpacity="0.75" strokeWidth="1.5" opacity={ring1} />
      ))}
      {RING2.map((h, i) => (
        <polygon key={`r2-${i}`} points={hexPts(h)} fill="rgba(243,146,0,0.05)" stroke="#f39200" strokeOpacity="0.55" strokeWidth="1.2" opacity={ring2} />
      ))}
      {step === 3 && ring1 > 0.5 && (
        <text x={C.x} y={C.y + 2 * HEX * SQ3 + 34} textAnchor="middle" fontSize={12 * k} fill="var(--sub)">
          {accepted ? "Nearest cab driver accepted" : ring2 > 0.2 ? "Declined? Widen to the next ring" : "Searching nearest cab drivers"}
        </text>
      )}

      {/* hospital */}
      <g transform={`translate(${HOSP.x} ${HOSP.y})`}>
        {hospLit && <circle r="62" fill="url(#hiw-glow)" />}
        <rect x="-38" y="-30" width="76" height="60" rx="8" fill="var(--surface)" stroke={hospLit ? "#f39200" : "color-mix(in srgb, var(--fg) 35%, transparent)"} strokeWidth="2" />
        <path d="M-9 0h18M0 -9v18" stroke="#e5412d" strokeWidth="5" strokeLinecap="round" />
        <text y="-40" textAnchor="middle" fontSize={13 * k} fill={dim}>
          Hospital
        </text>
        {hospLit && (
          <text y="-58" textAnchor="middle" fontSize={12 * k} fill="#f39200" opacity={phase(P(6), 0.15, 0.3)}>
            Record received
          </text>
        )}
      </g>

      {/* cell tower */}
      <g transform={`translate(${TOWER.x} ${TOWER.y})`}>
        <path d="M0 -34 L-16 30 M0 -34 L16 30 M-11 10 H11 M-6 -10 H6" stroke={dim} strokeWidth="2.5" fill="none" />
        <circle cy="-36" r="4" fill={step >= 2 && P(2) > 0.25 ? "#f39200" : dim} />
        {step === 2 &&
          P(2) > 0.25 &&
          [0, 600, 1200].map((o) => {
            const f = loop(1800, o);
            return <circle key={o} cy="-36" r={10 + f * 40} fill="none" stroke="#f39200" strokeWidth="1.5" opacity={1 - f} />;
          })}
        <text y="52" textAnchor="middle" fontSize={13 * k} fill={dim}>
          Cell tower
        </text>
      </g>

      {/* TRATA backend */}
      <g transform={`translate(${BACKEND.x} ${BACKEND.y})`}>
        {backendLit && <circle r="70" fill="url(#hiw-glow)" />}
        <path
          d="M-46 14 a22 22 0 0 1 4 -40 a28 28 0 0 1 52 -6 a22 22 0 0 1 36 22 a18 18 0 0 1 -6 24 z"
          fill="var(--surface)"
          stroke={backendLit ? "#f39200" : "color-mix(in srgb, var(--fg) 35%, transparent)"}
          strokeWidth="2"
        />
        <text y="2" textAnchor="middle" fontSize={12 * k} fontWeight="700" fill="var(--fg)" letterSpacing="1">
          TRATA
        </text>
        <text y="34" textAnchor="middle" fontSize={12 * k} fill={dim}>
          {step === 2 && p > 0.85 ? "Incident opened" : step >= 3 ? "Live location link" : "Backend"}
        </text>
      </g>
      {step === 4 && !compact && (
        <text x={BACKEND.x + 70} y={BACKEND.y + 56} fontSize={12 * k} fill="var(--sub)" opacity={phase(p, 0, 0.1)}>
          same location · both set off together
        </text>
      )}

      {/* alert path: box → phone → tower → backend */}
      <g fill="none" strokeLinecap="round" opacity={step >= 3 ? 0.3 : 1}>
        <Draw d={pathD([ALERT_PTS[0], PHONE])} f={a1} dash="3 6" />
        <Draw d={`M${PHONE.x} ${PHONE.y} Q 260 300 ${TOWER.x + 6} ${TOWER.y - 34}`} f={a2} />
        <Draw d={`M${TOWER.x + 6} ${TOWER.y - 36} Q 300 40 ${BACKEND.x - 46} ${BACKEND.y - 4}`} f={a3} />
      </g>
      {packetOn && <circle cx={packet.x} cy={packet.y} r="6" fill="#f39200" style={{ filter: "drop-shadow(0 0 6px #f39200)" }} />}

      {/* the live location link: family + ambulance first, the cab driver once accepted */}
      <g fill="none">
        <Draw d={pathD([{ x: BACKEND.x - 30, y: BACKEND.y + 18 }, { x: FAMILY.x + 14, y: FAMILY.y - 22 }])} f={linkAF} color="var(--ok)" />
        <Draw d={pathD([{ x: BACKEND.x + 40, y: BACKEND.y + 14 }, { x: amb.x, y: amb.y - 18 }])} f={linkAF} color="var(--ok)" />
        <g opacity={1 - cabLinkGone}>
          <Draw d={pathD([{ x: BACKEND.x, y: BACKEND.y + 22 }, { x: cab.x, y: cab.y - 16 }])} f={linkC} color="var(--ok)" />
        </g>
        {step === 6 && <Draw d={`M${BACKEND.x + 46} ${BACKEND.y - 6} Q 700 30 ${HOSP.x - 40} ${HOSP.y - 6}`} f={hosp} color="#f39200" width={3} />}
      </g>

      {/* family member */}
      <g transform={`translate(${FAMILY.x} ${FAMILY.y})`} opacity={compact ? linkAF : 0.3 + 0.7 * linkAF}>
        <circle r="22" fill="var(--surface)" stroke={linkAF > 0.9 ? "var(--ok)" : "color-mix(in srgb, var(--fg) 30%, transparent)"} strokeWidth="2" />
        <circle cy="-6" r="6.5" fill={linkAF > 0.9 ? "var(--ok)" : "color-mix(in srgb, var(--fg) 50%, transparent)"} />
        <path d="M-11 13 a11 10 0 0 1 22 0" fill={linkAF > 0.9 ? "var(--ok)" : "color-mix(in srgb, var(--fg) 50%, transparent)"} />
        <text y="40" textAnchor="middle" fontSize={12 * k} fill="color-mix(in srgb, var(--fg) 70%, transparent)">
          Family member
        </text>
        {linkABadge > 0 && <LinkBadge k={k} x={compact ? -40 : 18} y={compact ? 48 : -22} o={linkABadge} label={step >= 4 ? "following live" : "link received"} />}
      </g>

      {/* crash glow + shock rings */}
      {crashed && (
        <g transform={`translate(${C.x} ${C.y})`}>
          <circle r="90" fill="url(#hiw-glow)" opacity={handover ? 0.4 : 1} />
          {step === 1 &&
            [0, 450, 900].map((o) => {
              const f = loop(1350, o);
              return <circle key={o} r={14 + f * 80} fill="none" stroke="#e5412d" strokeWidth="2" opacity={1 - f} />;
            })}
        </g>
      )}

      {/* the vehicle */}
      <g transform={`translate(${veh.x} ${veh.y}) rotate(${rot})`}>
        <VehicleIcon vehicle={vehicle} impact={impact} crashed={crashed} pulse={loop(1000)} />
      </g>

      {/* step 2: the four answers above the crash */}
      {step === 1 &&
        [
          ["Accident?", "yes"],
          ["Severity", SEVERITY[impact]],
          ["Impact", impact],
          ["Victim state", "probable"],
        ].map(([q, v], i) => (
          <g key={q} transform={compact ? `translate(${C.x - 104 + (i % 2) * 108} ${C.y - 210 + Math.floor(i / 2) * 52})` : `translate(${C.x - 210 + i * 108} ${C.y - 158})`} opacity={phase(p, 0.2, 0.4)}>
            <rect width="100" height="44" rx="8" fill="var(--surface)" stroke="rgba(243,146,0,0.6)" />
            <text x="10" y="17" fontSize={10 * k} fill="color-mix(in srgb, var(--fg) 50%, transparent)">
              {q}
            </text>
            <text x="10" y="34" fontSize={13 * k} fontWeight="600" fill="#f39200">
              {v}
            </text>
          </g>
        ))}

      {/* cab drivers */}
      <Cab k={k} pos={CAB_IDLE} pinged={acceptPinged && step === 3} mark={null} pulse={loop(900)} faded={step > 3} />
      <Cab k={k} pos={CAB_DECLINE} pinged={declinePinged && !declined && step === 3} mark={declined && step === 3 ? "no" : null} pulse={loop(900)} faded={step > 3} />
      <Cab k={k}
        pos={cab}
        pinged={acceptPinged && !accepted}
        mark={accepted && step === 3 ? "yes" : null}
        pulse={loop(900)}
        label={accepted ? "Cab driver" : "Cab"}
        faded={cabDone}
      />
      {linkCBadge > 0 && !cabDone && <LinkBadge k={k} x={cab.x - 50} y={cab.y + 34} o={linkCBadge} label="link received" />}
      {cabDone && <LinkBadge k={k} x={cab.x - 90} y={cab.y + 34} o={step === 5 ? phase(p, 0.62, 0.72) : 1} label="link closed · location removed" tone="red" />}

      {/* the victim */}
      {showVictim && (
        <g transform={`translate(${victim.x} ${victim.y})`}>
          <circle r="7" fill="#e5412d" stroke="#fff" strokeWidth="2" />
          {!inCab && (
            <text y="22" textAnchor="middle" fontSize={10 * k} fill="color-mix(in srgb, var(--fg) 60%, transparent)">
              Victim
            </text>
          )}
        </g>
      )}

      {/* the phone: always with the victim */}
      <g transform={`translate(${phonePos.x} ${phonePos.y})`}>
        <g transform={`scale(${phoneScale})`}>
          <rect x="-10" y="-17" width="20" height="34" rx="4" fill="var(--surface)" stroke={step === 2 ? "#f39200" : dim} strokeWidth="2" />
          <rect x="-6.5" y="-12" width="13" height="19" rx="1.5" fill={step === 2 ? "rgba(243,146,0,0.35)" : "color-mix(in srgb, var(--fg) 12%, transparent)"} />
          <circle cy="11.5" r="1.8" fill={dim} />
        </g>
        {phoneLabel > 0 && (
          <text x="-16" y="4" textAnchor="end" fontSize={12 * k} fill="color-mix(in srgb, var(--fg) 60%, transparent)" opacity={phoneLabel}>
            Phone · BLE
          </text>
        )}
      </g>

      {/* the handover moment */}
      {step === 5 && p > 0.55 && p < 0.9 && (
        <g transform={`translate(${(cab.x + amb.x) / 2} ${(cab.y + amb.y) / 2})`}>
          <circle r={14 + loop(900) * 22} fill="none" stroke="var(--ok)" strokeWidth="2" opacity={1 - loop(900)} />
          <text y="-46" textAnchor="middle" fontSize={12 * k} fontWeight="600" fill="var(--ok)">
            Victim handed over
          </text>
        </g>
      )}

      {/* ambulance */}
      <g transform={`translate(${amb.x} ${amb.y})`}>
        <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#fff" stroke="color-mix(in srgb, var(--fg) 22%, transparent)" strokeWidth="1.5" />
        <path d="M-6 0h12M0 -6v12" stroke="#e5412d" strokeWidth="3.5" strokeLinecap="round" />
        {step >= 4 && <rect x="-8" y="-20" width="16" height="5" rx="2" fill={ambMoving && loop(600) < 0.5 ? "#e5412d" : "#3b82f6"} />}
        {handover && <circle cx="18" cy="-12" r="6" fill="#e5412d" stroke="#fff" strokeWidth="1.5" />}
        <text y="30" textAnchor="middle" fontSize={11 * k} fill="color-mix(in srgb, var(--fg) 75%, transparent)">
          Ambulance
        </text>
        {handover && (
          <text x="44" y="-10" fontSize={11 * k} fontWeight="600" fill="var(--bad)">
            victim on board
          </text>
        )}
        {linkABadge > 0 && <LinkBadge k={k} x={-132} y={-10} o={linkABadge} label="link received" />}
      </g>

      {/* the alert line waits until the incident opens */}
      <SceneNote text={note} x={compact ? cx : 500} k={k} o={phase(p, 0, 0.12)} info={info} infoColor="var(--accent)" infoO={step === 2 ? phase(p, 0.85, 0.95) : phase(p, 0, 0.12)} />
    </svg>
  );
}

// the grid and the streets, shared by both stories
function Backdrop() {
  return (
    <>
      <defs>
        <radialGradient id="hiw-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f39200" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f39200" stopOpacity="0" />
        </radialGradient>
        <pattern id="hiw-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="color-mix(in srgb, var(--fg) 4%, transparent)" />
        </pattern>
      </defs>
      <rect width="1000" height="600" fill="url(#hiw-grid)" />

      {/* streets */}
      <g stroke="color-mix(in srgb, var(--fg) 6%, transparent)" strokeWidth="10" strokeLinecap="round">
        <line x1="0" y1="170" x2="1000" y2="170" />
        <line x1="0" y1="510" x2="1000" y2="510" />
        <line x1="260" y1="0" x2="260" y2="600" />
        <line x1="860" y1="170" x2="860" y2="600" />
      </g>
      <line x1="0" y1={C.y} x2="1000" y2={C.y} stroke="color-mix(in srgb, var(--fg) 12%, transparent)" strokeWidth="44" />
      <line x1="0" y1={C.y} x2="1000" y2={C.y} stroke="color-mix(in srgb, var(--fg) 25%, transparent)" strokeWidth="2" strokeDasharray="16 16" />
      <line x1="700" y1="0" x2="700" y2="600" stroke="color-mix(in srgb, var(--fg) 10%, transparent)" strokeWidth="30" />
    </>
  );
}

// one plain sentence at the foot of the scene: what is happening right now. Above it,
// when the step has one, a sourced figure or what TRATA removes (`crashInfo` in site.ts)
function SceneNote({ text, x, k, o, info, infoColor, infoO }: { text: string; x: number; k: number; o: number; info: string; infoColor: string; infoO: number }) {
  return (
    <>
      {info && (
        <text x={x} y={580 - 24 * k} textAnchor="middle" fontSize={14 * k} fontWeight="600" fill={infoColor} opacity={infoO}>
          {info}
        </text>
      )}
      <text x={x} y={580} textAnchor="middle" fontSize={15 * k} fontWeight="600" fill="var(--fg)" opacity={0.9 * o}>
        {text}
      </text>
    </>
  );
}

function Person({ pos, label, k, children }: { pos: Pt; label: string; k: number; children?: ReactNode }) {
  const ink = "color-mix(in srgb, var(--fg) 55%, transparent)";
  return (
    <g transform={`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)})`}>
      <circle r="16" fill="var(--surface)" stroke="color-mix(in srgb, var(--fg) 40%, transparent)" strokeWidth="2" />
      <circle cy="-4.5" r="4.8" fill={ink} />
      <path d="M-8 9.5 a8 7.5 0 0 1 16 0" fill={ink} />
      <text y="33" textAnchor="middle" fontSize={11 * k} fill="color-mix(in srgb, var(--fg) 70%, transparent)">
        {label}
      </text>
      {children}
    </g>
  );
}

// ---------------- the same crash without TRATA: also a pure function of (step, p, clock) ----------------

export function SceneWithout({ step, p, clock, vehicle, impact, compact, note, info }: SceneProps) {
  const P = (k: number) => (k < step ? 1 : k > step ? 0 : p);
  const loop = (period: number, offset = 0) => ((clock + offset) % period) / period;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const dim = "color-mix(in srgb, var(--fg) 70%, transparent)";
  const faint = "color-mix(in srgb, var(--fg) 35%, transparent)";
  const k = compact ? 1.15 : 1;

  // the ride and the crash are the same; only nothing reports it
  const veh = { x: 70 + (C.x - 70) * P(0), y: C.y };
  const crashed = step >= 1;
  const rot = (impact === "side" ? -24 : impact === "rear" ? 10 : 18) * phase(P(1), 0, 0.12);
  const thrown = phase(P(1), 0, 0.12);
  const phonePos = { x: lerp(veh.x - 4, PHONE.x, thrown), y: lerp(veh.y - 30, PHONE.y, thrown) };

  // where TRATA would be, only a clock: time passing since the crash
  const elapsed = step >= 1 ? step - 1 + p : 0;
  const clockOn = phase(P(1), 0.2, 0.4);

  // step 3: a car goes by on the next street and sees nothing; then someone comes on foot
  const carOn = step === 2 && p > 0.1 && p < 0.6;
  const carX = -40 + 1080 * ((p - 0.1) / 0.5);
  const byOn = step > 2 || (step === 2 && p > 0.6);
  const by0 = along(WALK, 0.76 * phase(P(2), 0.6, 1) + 0.24 * phase(P(3), 0, 0.25));
  const hesitating = step === 3 && p > 0.3;
  const by = { x: by0.x + (hesitating ? Math.sin(clock / 350) * 5 : 0), y: by0.y };

  // step 5: the call. Weak signal first, then a vague description of the place
  const weak = step === 4 && p < 0.45;
  const call1 = phase(P(4), 0.1, 0.55);
  const call2 = phase(P(4), 0.6, 0.8);
  const called = P(4) > 0.8;
  const said = step === 4 ? phase(p, 0.45, 0.55) : 0;
  const guess = phase(P(4), 0.7, 0.9) * (1 - phase(P(5), 0.85, 1));
  const callFade = step === 4 ? 1 : step === 5 ? 0.3 : 0;

  // step 6: one ambulance, looking for the place. Step 7: back to the hospital
  const amb = step < 6 ? along(AMB_SEARCH, phase(P(5), 0.05, 0.95)) : along(AMB_BACK, phase(P(6), 0.15, 0.85));
  const ambMoving = (step === 5 && p > 0.05 && p < 0.95) || (step === 6 && p > 0.15 && p < 0.85);
  const searching = step === 5 && p > 0.25 && p < 0.62;
  const loaded = step === 6 && p > 0.12;
  const arrived = step === 6 && p > 0.85;

  // phone camera
  let cx = Math.max(CAM_W / 2, Math.min(430, veh.x + 80));
  cx = lerp(cx, 400, phase(P(2), 0.55, 0.75)); // the passer-by
  cx = lerp(cx, 330, phase(P(4), 0, 0.12)); // the call and the tower
  cx = lerp(cx, 470, phase(P(4), 0.6, 0.78)); // "somewhere around here"
  cx = lerp(cx, Math.max(400, Math.min(765, amb.x - 40)), phase(P(5), 0, 0.1)); // stay with the ambulance
  const viewBox = compact ? `${(cx - CAM_W / 2).toFixed(1)} ${(600 - CAM_H) / 2} ${CAM_W} ${CAM_H}` : "0 0 1000 600";

  const quote = "\u201CMain road\u2026 not sure exactly where\u201D";

  return (
    <svg viewBox={viewBox} className="block h-auto w-full" role="img" aria-label={`Without TRATA, step ${step + 1}: ${STEPS_WITHOUT[step].title}`}>
      <Backdrop />

      {/* the area the caller could describe */}
      {guess > 0 && (
        <g opacity={guess}>
          <circle cx={GUESS.x} cy={GUESS.y} r="150" fill="color-mix(in srgb, var(--bad) 5%, transparent)" stroke="var(--bad)" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="6 8" />
          <text x={GUESS.x} y={GUESS.y - 122} textAnchor="middle" fontSize={12 * k} fill="var(--bad)">
            Somewhere around here
          </text>
        </g>
      )}

      {/* hospital: nobody tells it */}
      <g transform={`translate(${HOSP.x} ${HOSP.y})`}>
        <rect x="-38" y="-30" width="76" height="60" rx="8" fill="var(--surface)" stroke={faint} strokeWidth="2" />
        <path d="M-9 0h18M0 -9v18" stroke="#e5412d" strokeWidth="5" strokeLinecap="round" />
        <text y="-40" textAnchor="middle" fontSize={13 * k} fill={dim}>
          Hospital
        </text>
        {crashed && (
          <text y="-58" textAnchor="middle" fontSize={12 * k} fill="var(--bad)" opacity={clockOn}>
            {arrived ? "No record ahead" : "Not told"}
          </text>
        )}
      </g>

      {/* cell tower */}
      <g transform={`translate(${TOWER.x} ${TOWER.y})`}>
        <path d="M0 -34 L-16 30 M0 -34 L16 30 M-11 10 H11 M-6 -10 H6" stroke={dim} strokeWidth="2.5" fill="none" />
        <circle cy="-36" r="4" fill={dim} />
        <text y="52" textAnchor="middle" fontSize={13 * k} fill={dim}>
          Cell tower
        </text>
        {step === 4 && p > 0.1 && (
          <text y={52 + 18 * k} textAnchor="middle" fontSize={12 * k} fill={weak ? "var(--bad)" : "var(--sub)"}>
            {weak ? "Weak signal" : "Call connected"}
          </text>
        )}
      </g>

      {/* the clock where TRATA would be */}
      <g transform={`translate(${BACKEND.x} ${BACKEND.y})`} opacity={clockOn}>
        <circle r="27" fill="var(--surface)" stroke={faint} strokeWidth="2" />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 -22 V-18" stroke={faint} strokeWidth="2" strokeLinecap="round" transform={`rotate(${a})`} />
        ))}
        <path d="M0 0 V-11" stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${(elapsed * 30).toFixed(1)})`} />
        <path d="M0 0 V-18" stroke="var(--bad)" strokeWidth="2" strokeLinecap="round" transform={`rotate(${(elapsed * 360).toFixed(1)})`} />
        <circle r="2.5" fill="var(--fg)" />
        <text y="48" textAnchor="middle" fontSize={12 * k} fill={dim}>
          Time passing
        </text>
      </g>

      {/* the call: passer-by → tower → ambulance, in plain grey */}
      <g fill="none" opacity={callFade}>
        <g opacity={weak ? (loop(500) < 0.55 ? 0.9 : 0.15) : 1}>
          <Draw d={`M${BYSTANDER.x - 10} ${BYSTANDER.y - 18} Q 250 300 ${TOWER.x + 6} ${TOWER.y - 34}`} f={call1} color={dim} />
        </g>
        <Draw d={`M${TOWER.x + 6} ${TOWER.y - 34} Q 480 250 808 162`} f={call2} color={dim} />
      </g>

      {/* family member: nobody tells them either */}
      <g transform={`translate(${FAMILY.x} ${FAMILY.y})`} opacity={0.75}>
        <circle r="22" fill="var(--surface)" stroke={faint} strokeWidth="2" />
        <circle cy="-6" r="6.5" fill={faint} />
        <path d="M-11 13 a11 10 0 0 1 22 0" fill={faint} />
        <text y="40" textAnchor="middle" fontSize={12 * k} fill={dim}>
          Family member
        </text>
        {crashed && (
          <text x="30" y="5" fontSize={12 * k} fill="var(--bad)" opacity={clockOn}>
            Not told
          </text>
        )}
      </g>

      {/* crash glow + shock rings */}
      {crashed && (
        <g transform={`translate(${C.x} ${C.y})`}>
          <circle r="90" fill="url(#hiw-glow)" opacity={loaded ? 0.4 : 1} />
          {step === 1 &&
            [0, 450, 900].map((o) => {
              const f = loop(1350, o);
              return <circle key={o} r={14 + f * 80} fill="none" stroke="#e5412d" strokeWidth="2" opacity={1 - f} />;
            })}
        </g>
      )}

      {/* the vehicle: no box, no sensors */}
      <g transform={`translate(${veh.x} ${veh.y}) rotate(${rot})`}>
        <VehicleIcon vehicle={vehicle} impact={impact} crashed={crashed} pulse={loop(1000)} bare />
      </g>

      {/* a car on the next street goes by without seeing */}
      {carOn && (
        <g transform={`translate(${carX.toFixed(1)} 510)`}>
          <rect x="-17" y="-10" width="34" height="20" rx="5" fill="color-mix(in srgb, var(--fg) 30%, var(--surface))" stroke="color-mix(in srgb, var(--fg) 45%, transparent)" strokeWidth="1.5" />
          <rect x="-3" y="-6" width="13" height="12" rx="2" fill="#0b1220" opacity="0.5" />
        </g>
      )}

      {/* cabs nearby: with no alert, nobody asks them */}
      {IDLE_CABS.map((c, i) => (
        <Cab key={i} k={k} pos={c} pinged={false} mark={null} pulse={0} faded={step < 5} label={step >= 5 ? "Never asked" : "Cab"} />
      ))}

      {/* the victim and the phone, lying where they fell */}
      {crashed && !loaded && (
        <g transform={`translate(${VICTIM.x} ${VICTIM.y})`}>
          <circle r="7" fill="#e5412d" stroke="#fff" strokeWidth="2" />
          <text y="22" textAnchor="middle" fontSize={10 * k} fill="color-mix(in srgb, var(--fg) 60%, transparent)">
            Victim
          </text>
        </g>
      )}
      {!loaded && (
        <g transform={`translate(${phonePos.x.toFixed(1)} ${phonePos.y.toFixed(1)}) scale(${0.6 + 0.4 * thrown})`}>
          <rect x="-10" y="-17" width="20" height="34" rx="4" fill="var(--surface)" stroke={dim} strokeWidth="2" />
          <rect x="-6.5" y="-12" width="13" height="19" rx="1.5" fill="color-mix(in srgb, var(--fg) 12%, transparent)" />
          <circle cy="11.5" r="1.8" fill={dim} />
        </g>
      )}

      {/* the passer-by */}
      {byOn && (
        <Person pos={by} label="Passer-by" k={k}>
          {hesitating && (
            <text x="20" y="-14" fontSize={22 * k} fontWeight="700" fill="var(--bad)" opacity={0.5 + 0.5 * Math.sin(clock / 260)}>
              ?
            </text>
          )}
        </Person>
      )}
      {said > 0 && (
        <g transform={`translate(${BYSTANDER.x - 74} ${BYSTANDER.y + 52})`} opacity={said}>
          <rect width={quote.length * 6.3 * k + 24} height={30} rx="10" fill="var(--surface)" stroke={faint} />
          <text x="12" y="20" fontSize={12 * k} fill="var(--fg)">
            {quote}
          </text>
        </g>
      )}

      {/* the only ambulance */}
      <g transform={`translate(${amb.x.toFixed(1)} ${amb.y.toFixed(1)})`}>
        <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#fff" stroke="color-mix(in srgb, var(--fg) 22%, transparent)" strokeWidth="1.5" />
        <path d="M-6 0h12M0 -6v12" stroke="#e5412d" strokeWidth="3.5" strokeLinecap="round" />
        {step >= 5 && <rect x="-8" y="-20" width="16" height="5" rx="2" fill={ambMoving && loop(600) < 0.5 ? "#e5412d" : "#3b82f6"} />}
        {loaded && <circle cx="18" cy="-12" r="6" fill="#e5412d" stroke="#fff" strokeWidth="1.5" />}
        <text y="30" textAnchor="middle" fontSize={11 * k} fill="color-mix(in srgb, var(--fg) 75%, transparent)">
          Ambulance
        </text>
        {step < 5 && crashed && (
          <text y={30 + 15 * k} textAnchor="middle" fontSize={12 * k} fill={called ? "var(--sub)" : "var(--bad)"} opacity={clockOn}>
            {called ? "Called" : "Not called"}
          </text>
        )}
        {searching && (
          <text x="30" y="4" fontSize={12 * k} fontWeight="600" fill="var(--bad)">
            looking for the spot
          </text>
        )}
        {loaded && (
          <text x="44" y="-10" fontSize={11 * k} fontWeight="600" fill="var(--bad)">
            victim on board
          </text>
        )}
      </g>

      <SceneNote text={note} x={compact ? cx : 500} k={k} o={phase(p, 0, 0.12)} info={info} infoColor="var(--bad)" infoO={phase(p, 0.1, 0.25)} />
    </svg>
  );
}

function Draw({ d, f, dash, color = "#f39200", width = 2 }: { d: string; f: number; dash?: string; color?: string; width?: number }) {
  if (f <= 0) return null;
  if (dash) return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={f} />;
  // pathLength=1 lets the dash offset reveal the line from 0 to f
  return <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - f} opacity={0.9} />;
}

function LinkBadge({ x, y, o, label, tone = "green", k = 1 }: { x: number; y: number; o: number; label: string; tone?: "green" | "red"; k?: number }) {
  const w = label.length * 6.2 * k + 26;
  const c = tone === "red" ? "var(--bad)" : "var(--ok)";
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect width={w} height="20" rx="10" fill={`color-mix(in srgb, ${c} 14%, var(--surface))`} stroke={c} />
      <path d="M9 10 l3 -3 a2.5 2.5 0 0 1 3.5 3.5 l-3 3 M14 10 l-3 3 a2.5 2.5 0 0 1 -3.5 -3.5 l3 -3" stroke={c} strokeWidth="1.5" fill="none" />
      {tone === "red" && <path d="M7 15 L17 5" stroke={c} strokeWidth="1.5" />}
      <text x="22" y="14" fontSize={11 * k} fill={c}>
        {label}
      </text>
    </g>
  );
}

function Cab({ pos, pinged, mark, pulse, faded = false, label = "Cab", k = 1 }: { pos: Pt; pinged: boolean; mark: "yes" | "no" | null; pulse: number; faded?: boolean; label?: string; k?: number }) {
  return (
    <g transform={`translate(${pos.x} ${pos.y})`} opacity={faded ? 0.35 : 1}>
      {pinged && <circle r={12 + pulse * 18} fill="none" stroke="var(--sub)" strokeWidth="1.5" opacity={1 - pulse} />}
      <rect x="-15" y="-10" width="30" height="20" rx="5" fill="#ffc861" stroke="#161617" strokeWidth="1.5" />
      <rect x="-8" y="-6" width="16" height="12" rx="2" fill="#0b1220" opacity="0.6" />
      <text y={24 + 2 * k} textAnchor="middle" fontSize={10 * k} fill="color-mix(in srgb, var(--fg) 65%, transparent)">
        {label}
      </text>
      {mark && (
        <g transform="translate(16 -16)">
          <circle r="10" fill={mark === "yes" ? "var(--ok)" : "#e5412d"} />
          {mark === "yes" ? (
            <path d="M-4.5 0 l3 3.5 l6 -7" stroke="#161617" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M-4 -4 l8 8 M4 -4 l-8 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  );
}

// top-down bike or car with its pain-point sensors; the hit one pulses red after the crash
function VehicleIcon({ vehicle, impact, crashed, pulse, bare = false }: { vehicle: Vehicle; impact: Impact; crashed: boolean; pulse: number; bare?: boolean }) {
  const car = vehicle === "car";
  const w = car ? 68 : 56;
  const h = car ? 32 : 20;
  const points: Record<Impact | "side2", Pt> = {
    front: { x: w / 2, y: 0 },
    rear: { x: -w / 2, y: 0 },
    side: { x: 0, y: -h / 2 - 2 },
    side2: { x: 0, y: h / 2 + 2 },
  };
  const body = "#e8edf6";
  const shade = "#c3cde0";
  const dark = "#0b1220";
  const tyre = "#1c2538";
  return (
    <g>
      {car ? (
        <>
          {/* tyres peeking out under the body */}
          {[-21, 19].map((x) =>
            [-18, 13].map((y) => <rect key={`${x}${y}`} x={x - 6} y={y} width="12" height="5" rx="2" fill={tyre} stroke="color-mix(in srgb, var(--fg) 25%, transparent)" strokeWidth="0.75" />),
          )}
          {/* body with a tapered nose */}
          <path d="M-34 -10 Q-34 -16 -26 -16 L18 -16 Q33 -15 34 -6 L34 6 Q33 15 18 16 L-26 16 Q-34 16 -34 10 Z" fill={body} stroke={dark} strokeWidth="1" />
          {/* wing mirrors */}
          <rect x="9" y="-19" width="5" height="3.5" rx="1.5" fill={body} />
          <rect x="9" y="15.5" width="5" height="3.5" rx="1.5" fill={body} />
          {/* bonnet creases */}
          <path d="M19 -9 Q28 -7 30 -3 M19 9 Q28 7 30 3" fill="none" stroke={shade} strokeWidth="1.2" strokeLinecap="round" />
          {/* glass: windscreen, side windows and rear window in one shape, roof on top */}
          <path d="M-23 -11 Q-24 0 -23 11 Q-4 13.5 12 12.5 Q18 0 12 -12.5 Q-4 -13.5 -23 -11 Z" fill={dark} opacity="0.82" />
          <rect x="-15" y="-10" width="20" height="20" rx="4" fill={shade} />
          <path d="M5 -9 L11 -11.5 M5 9 L11 11.5 M-15 -9 L-22 -10.5 M-15 9 L-22 10.5" stroke={body} strokeWidth="1.2" />
          {/* lights */}
          <rect x="30.5" y="-12" width="3" height="5" rx="1.5" fill="#ffd98a" />
          <rect x="30.5" y="7" width="3" height="5" rx="1.5" fill="#ffd98a" />
          <rect x="-34.5" y="-12" width="2.5" height="6" rx="1" fill="#e5412d" />
          <rect x="-34.5" y="6" width="2.5" height="6" rx="1" fill="#e5412d" />
          {/* the TRATA box */}
          {!bare && <rect x="-10" y="-5" width="10" height="10" rx="2" fill="#f39200" stroke={dark} strokeWidth="1" />}
        </>
      ) : (
        <>
          {/* tyres */}
          <rect x="-28" y="-3.5" width="17" height="7" rx="3.5" fill={tyre} stroke={body} strokeWidth="1.5" />
          <rect x="12" y="-3" width="16" height="6" rx="3" fill={tyre} stroke={body} strokeWidth="1.5" />
          {/* rear mudguard and tail lamp */}
          <rect x="-24" y="-2" width="9" height="4" rx="2" fill={shade} />
          <rect x="-26.5" y="-1.5" width="2" height="3" rx="1" fill="#e5412d" />
          {/* frame, seat and tank */}
          <path d="M-17 -3.5 Q-8 -6.5 4 -6 Q12 -5 15 -2 L15 2 Q12 5 4 6 Q-8 6.5 -17 3.5 Z" fill={body} stroke={dark} strokeWidth="1" />
          <rect x="-15" y="-3.5" width="13" height="7" rx="3" fill={dark} opacity="0.8" />
          <ellipse cx="5" cy="0" rx="6" ry="4.2" fill={shade} />
          {/* fork, handlebar, grips and headlamp */}
          <path d="M11 0 H16" stroke={body} strokeWidth="3" strokeLinecap="round" />
          <path d="M11 -10 Q14 0 11 10" fill="none" stroke={body} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M11 -10 v2 M11 10 v-2" stroke={tyre} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="16.5" r="2.2" fill="#ffd98a" />
          {/* the rider, until the crash throws them clear */}
          {!crashed && (
            <>
              <path d="M-3 -6 L10 -9 M-3 6 L10 9" stroke="#53627f" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="-4" cy="0" rx="4.5" ry="7.5" fill="#53627f" stroke={dark} strokeWidth="1" />
              <circle cx="-1" r="4.6" fill="#e5412d" stroke="#fff" strokeWidth="1.5" />
            </>
          )}
          {/* the TRATA box, on the tail */}
          {!bare && <rect x="-16" y="-4" width="8" height="8" rx="2" fill="#f39200" stroke={dark} strokeWidth="1" />}
        </>
      )}
      {(Object.keys(points) as (Impact | "side2")[]).map((k) => {
        const q = points[k];
        const hit = crashed && k === impact;
        return (
          <g key={k}>
            {hit && <circle cx={q.x} cy={q.y} r={8 + pulse * 8} fill="#e5412d" opacity={0.8 - pulse * 0.6} />}
            {!bare && <circle cx={q.x} cy={q.y} r="4" fill={hit ? "#fff" : "#7ee2b8"} stroke="#161617" strokeWidth="1.5" />}
          </g>
        );
      })}
    </g>
  );
}
