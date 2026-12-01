"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { along, pathD, phase, useStepClock, type Pt } from "./useStepClock";

/*
  How TRATA works, in six steps. One clock drives the whole scene (see useStepClock),
  so Pause freezes everything exactly where it is.
  Concept illustration: it shows the idea, not the detailed design.
*/

type Vehicle = "bike" | "car";
type Impact = "front" | "side" | "rear";

const STEP_MS = 6000;

const STEPS = [
  {
    tag: "Detect",
    title: "The ride",
    short: "Ride",
    body: "The TRATA box rides with the vehicle. Sensor nodes at its pain points (front, rear and sides) feed one central unit, which always knows where it is.",
  },
  {
    tag: "Detect",
    title: "Crash detected",
    short: "Crash",
    body: "The box feels the impact and decides on the vehicle itself, offline, in seconds: is it a crash, how serious, where was it hit, and what is the rider's probable state? A pothole is not a crash. This is.",
  },
  {
    tag: "Alert",
    title: "Alert reaches TRATA",
    short: "Alert",
    body: "The box hands the alert to the paired phone over Bluetooth. The phone sends it through the nearest cell tower to the TRATA backend, which opens an incident at the exact spot. No signal? The box keeps logging and sends the moment a route appears.",
  },
  {
    tag: "Respond",
    title: "The location link goes first",
    short: "Link first",
    body: "Before anyone moves, TRATA shares a live location link with three people: the ambulance, a family member and the nearest verified cab driver. Cab drivers are searched one hexagon ring at a time; a driver can decline, and the search widens until one accepts.",
  },
  {
    tag: "Respond",
    title: "Help moves in parallel",
    short: "Parallel",
    body: "With the same location, the ambulance and the cab driver set off at the same time. No queue: neither waits for the other. The cab is closer, so it reaches the victim first.",
  },
  {
    tag: "Care",
    title: "Cab hands over to the ambulance",
    short: "Handover",
    body: "The cab brings the victim to the ambulance. At that handover the cab's link closes and its access to the location is removed. From here, only the ambulance and the family see the location.",
  },
  {
    tag: "Care",
    title: "To the hospital",
    short: "Hospital",
    body: "The ambulance takes the victim to the hospital, which receives the incident record before arrival. The family follows live until a safe handover.",
  },
] as const;

// ---------- scene geometry (viewBox 1000 x 600) ----------
const C: Pt = { x: 400, y: 360 }; // crash spot
const PHONE: Pt = { x: 452, y: 298 };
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

const SEVERITY: Record<Impact, string> = { front: "serious", side: "serious", rear: "moderate" };

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const clk = useStepClock(STEPS.length, STEP_MS, ref);
  const { step, p, playing, toggle, go, pauseAt } = clk;
  const [vehicle, setVehicle] = useState<Vehicle>("bike");
  const [impact, setImpact] = useState<Impact>("front");
  const last = STEPS.length - 1;

  // ?step=N opens the walkthrough paused at step N (1-7)
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("step"));
    if (!n) return;
    const id = setTimeout(() => pauseAt(n - 1), 0);
    return () => clearTimeout(id);
  }, [pauseAt]);

  const s = STEPS[step];

  return (
    <div ref={ref} className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1220] text-white shadow-[0_40px_120px_-40px_rgba(243,146,0,0.35)]">
      {/* step tabs */}
      <div className="grid grid-cols-7 gap-1 border-b border-white/10 px-3 py-3 sm:px-5">
        {STEPS.map((st, i) => (
          <button
            key={st.title}
            type="button"
            onClick={() => go(i)}
            aria-current={i === step ? "step" : undefined}
            className={`relative h-8 overflow-hidden whitespace-nowrap rounded-full px-2 text-xs font-medium transition-colors ${
              i === step ? "bg-white/10 text-white" : i < step ? "text-white/70 hover:text-white" : "text-white/40 hover:text-white/70"
            }`}
          >
            {i === step && <span className="absolute inset-y-0 left-0 bg-brand-orange/30" style={{ width: `${p * 100}%` }} />}
            <span className="relative">
              {i + 1}
              <span className="hidden sm:inline">. {st.short}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_330px]">
        {/* SCENE with the pause button up front */}
        <div className="relative flex flex-col justify-center border-b border-white/10 pt-14 lg:border-b-0 lg:border-r lg:pt-0">
          <Scene step={step} p={p} clock={clk.clock} vehicle={vehicle} impact={impact} />

          <div className="absolute left-3 top-3 flex items-center gap-2 sm:left-4 sm:top-4">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause animation" : "Play animation"}
              className="flex items-center gap-2 rounded-full bg-brand-orange px-4 py-2 text-sm font-semibold text-black shadow-lg shadow-black/40 hover:bg-brand-amber"
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
              {playing ? "Pause" : clk.ended ? "Replay" : "Play"}
            </button>
            <span className="hidden rounded-full bg-black/60 px-3 py-1.5 text-xs text-white/80 backdrop-blur sm:inline">
              Step {step + 1} of {STEPS.length} · {s.title}
            </span>
          </div>
          {!playing && !clk.ended && (
            <span className="absolute right-3 top-3 rounded-full bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-white/70 backdrop-blur sm:right-4 sm:top-4">
              Paused
            </span>
          )}
          {/* progress through the current step */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/5">
            <div className="h-full bg-brand-orange" style={{ width: `${p * 100}%` }} />
          </div>
        </div>

        {/* PANEL */}
        <div className="flex flex-col p-6">
          <p className="eyebrow text-brand-orange">
            {step + 1} / {STEPS.length} · {s.tag}
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight">{s.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">{s.body}</p>

          <div className="mt-5 rounded-2xl border border-white/10 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">Try it</p>
            <Toggle label="Vehicle" value={vehicle} options={[["bike", "Bike"], ["car", "Car"]]} onChange={(v) => setVehicle(v as Vehicle)} />
            <Toggle
              label="Hit at"
              value={impact}
              options={[["front", "Front"], ["side", "Side"], ["rear", "Rear"]]}
              onChange={(v) => setImpact(v as Impact)}
            />
          </div>

          <IncidentRecord step={step} vehicle={vehicle} impact={impact} />

          <div className="mt-auto flex items-center gap-2 pt-6">
            <CtrlButton onClick={() => go(step - 1)} disabled={step === 0} label="Previous step">
              ←
            </CtrlButton>
            <span className="flex-1 text-center text-xs text-white/50">
              Step {step + 1} of {STEPS.length}
            </span>
            <CtrlButton onClick={() => go(step + 1)} disabled={step === last} label="Next step">
              →
            </CtrlButton>
          </div>
        </div>
      </div>

      <p className="border-t border-white/10 px-6 py-3 text-[11px] text-white/40">
        Concept walkthrough. Detection is what we build next; the responder network and the shared link are future
        concepts, to be built with partners, opt-in consent and verified drivers.
      </p>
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
  return (
    <div className="mt-3 flex items-center justify-between gap-3">
      <span className="text-sm text-white/60">{label}</span>
      <div className="flex rounded-full bg-white/5 p-1" role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${value === v ? "bg-white text-black" : "text-white/60 hover:text-white"}`}
          >
            {l}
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
      className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:bg-white/10 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function IncidentRecord({ step, vehicle, impact }: { step: number; vehicle: Vehicle; impact: Impact }) {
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
  return (
    <div className="mt-4 rounded-2xl bg-black/40 p-4 font-mono text-[11.5px] leading-5">
      <p className="mb-1 text-white/40">incident_record</p>
      {rows
        .filter(([, , at]) => step >= at)
        .map(([k, v, at]) => (
          <p key={k} className="flex gap-2">
            <span className="w-20 shrink-0 text-white/40">{k}</span>
            <span className={at === step && step > 0 ? "text-brand-orange" : "text-white/80"}>{v}</span>
          </p>
        ))}
    </div>
  );
}

// ---------------- the scene: a pure function of (step, p, clock) ----------------

function Scene({ step, p, clock, vehicle, impact }: { step: number; p: number; clock: number; vehicle: Vehicle; impact: Impact }) {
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

  // hospital
  const hosp = phase(P(6), 0, 0.15);
  const hospLit = step === 6 && p > 0.15;

  const dim = "rgba(255,255,255,0.7)";

  return (
    <svg viewBox="0 0 1000 600" className="block h-auto w-full" role="img" aria-label={`Step ${step + 1}: ${STEPS[step].title}`}>
      <defs>
        <radialGradient id="hiw-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f39200" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f39200" stopOpacity="0" />
        </radialGradient>
        <pattern id="hiw-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.04)" />
        </pattern>
      </defs>
      <rect width="1000" height="600" fill="url(#hiw-grid)" />

      {/* streets */}
      <g stroke="rgba(255,255,255,0.06)" strokeWidth="10" strokeLinecap="round">
        <line x1="0" y1="170" x2="1000" y2="170" />
        <line x1="0" y1="510" x2="1000" y2="510" />
        <line x1="260" y1="0" x2="260" y2="600" />
        <line x1="860" y1="170" x2="860" y2="600" />
      </g>
      <line x1="0" y1={C.y} x2="1000" y2={C.y} stroke="rgba(255,255,255,0.12)" strokeWidth="44" />
      <line x1="0" y1={C.y} x2="1000" y2={C.y} stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeDasharray="16 16" />
      <line x1="700" y1="0" x2="700" y2="600" stroke="rgba(255,255,255,0.1)" strokeWidth="30" />

      {/* hexagon search around the crash */}
      {RING1.map((h, i) => (
        <polygon key={`r1-${i}`} points={hexPts(h)} fill="rgba(243,146,0,0.08)" stroke="#f39200" strokeOpacity="0.75" strokeWidth="1.5" opacity={ring1} />
      ))}
      {RING2.map((h, i) => (
        <polygon key={`r2-${i}`} points={hexPts(h)} fill="rgba(243,146,0,0.05)" stroke="#f39200" strokeOpacity="0.55" strokeWidth="1.2" opacity={ring2} />
      ))}
      {step === 3 && ring1 > 0.5 && (
        <text x={C.x} y={C.y + 2 * HEX * SQ3 + 34} textAnchor="middle" fontSize="12" fill="#ffc861">
          {accepted ? "Nearest cab driver accepted" : ring2 > 0.2 ? "Declined? Widen to the next ring" : "Searching nearest cab drivers"}
        </text>
      )}

      {/* hospital */}
      <g transform={`translate(${HOSP.x} ${HOSP.y})`}>
        {hospLit && <circle r="62" fill="url(#hiw-glow)" />}
        <rect x="-38" y="-30" width="76" height="60" rx="8" fill="#101a2e" stroke={hospLit ? "#f39200" : "rgba(255,255,255,0.35)"} strokeWidth="2" />
        <path d="M-9 0h18M0 -9v18" stroke="#e5412d" strokeWidth="5" strokeLinecap="round" />
        <text y="-40" textAnchor="middle" fontSize="13" fill={dim}>
          Hospital
        </text>
        {hospLit && (
          <text x="-18" y="50" fontSize="12" fill="#f39200" opacity={phase(P(6), 0.15, 0.3)}>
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
        <text y="52" textAnchor="middle" fontSize="13" fill={dim}>
          Cell tower
        </text>
      </g>

      {/* TRATA backend */}
      <g transform={`translate(${BACKEND.x} ${BACKEND.y})`}>
        {backendLit && <circle r="70" fill="url(#hiw-glow)" />}
        <path
          d="M-46 14 a22 22 0 0 1 4 -40 a28 28 0 0 1 52 -6 a22 22 0 0 1 36 22 a18 18 0 0 1 -6 24 z"
          fill="#101a2e"
          stroke={backendLit ? "#f39200" : "rgba(255,255,255,0.35)"}
          strokeWidth="2"
        />
        <text y="2" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" letterSpacing="1">
          TRATA
        </text>
        <text y="34" textAnchor="middle" fontSize="12" fill={dim}>
          {step === 2 && p > 0.85 ? "Incident opened" : step >= 3 ? "Live location link" : "Backend"}
        </text>
      </g>
      {step === 4 && (
        <text x={BACKEND.x + 70} y={BACKEND.y + 56} fontSize="12" fill="#ffc861" opacity={phase(p, 0, 0.1)}>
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

      {/* phone */}
      <g opacity={crashed ? 1 : 0.35}>
        <rect x={PHONE.x - 10} y={PHONE.y - 17} width="20" height="34" rx="4" fill="#101a2e" stroke={dim} strokeWidth="2" />
        <circle cx={PHONE.x} cy={PHONE.y + 11} r="2" fill={dim} />
        <text x={PHONE.x + 18} y={PHONE.y - 4} fontSize="12" fill="rgba(255,255,255,0.6)">
          Phone · BLE
        </text>
      </g>

      {/* the live location link: family + ambulance first, the cab driver once accepted */}
      <g fill="none">
        <Draw d={pathD([{ x: BACKEND.x - 30, y: BACKEND.y + 18 }, { x: FAMILY.x + 14, y: FAMILY.y - 22 }])} f={linkAF} color="#7ee2b8" />
        <Draw d={pathD([{ x: BACKEND.x + 40, y: BACKEND.y + 14 }, { x: amb.x, y: amb.y - 18 }])} f={linkAF} color="#7ee2b8" />
        <g opacity={1 - cabLinkGone}>
          <Draw d={pathD([{ x: BACKEND.x, y: BACKEND.y + 22 }, { x: cab.x, y: cab.y - 16 }])} f={linkC} color="#7ee2b8" />
        </g>
        {step === 6 && <Draw d={`M${BACKEND.x + 46} ${BACKEND.y - 6} Q 700 30 ${HOSP.x - 40} ${HOSP.y - 6}`} f={hosp} color="#f39200" width={3} />}
      </g>

      {/* family member */}
      <g transform={`translate(${FAMILY.x} ${FAMILY.y})`} opacity={0.3 + 0.7 * linkAF}>
        <circle r="22" fill="#101a2e" stroke={linkAF > 0.9 ? "#7ee2b8" : "rgba(255,255,255,0.3)"} strokeWidth="2" />
        <circle cy="-6" r="6.5" fill={linkAF > 0.9 ? "#7ee2b8" : "rgba(255,255,255,0.5)"} />
        <path d="M-11 13 a11 10 0 0 1 22 0" fill={linkAF > 0.9 ? "#7ee2b8" : "rgba(255,255,255,0.5)"} />
        <text y="40" textAnchor="middle" fontSize="12" fill="rgba(255,255,255,0.7)">
          Family member
        </text>
        {linkABadge > 0 && <LinkBadge x={18} y={-22} o={linkABadge} label={step >= 4 ? "following live" : "link received"} />}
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
        ].map(([k, v], i) => (
          <g key={k} transform={`translate(${C.x - 210 + i * 108} ${C.y - 158})`} opacity={phase(p, 0.2, 0.4)}>
            <rect width="100" height="44" rx="8" fill="#101a2e" stroke="rgba(243,146,0,0.6)" />
            <text x="10" y="17" fontSize="10" fill="rgba(255,255,255,0.5)">
              {k}
            </text>
            <text x="10" y="34" fontSize="13" fontWeight="600" fill="#f39200">
              {v}
            </text>
          </g>
        ))}

      {/* cab drivers */}
      <Cab pos={CAB_IDLE} pinged={acceptPinged && step === 3} mark={null} pulse={loop(900)} faded={step > 3} />
      <Cab pos={CAB_DECLINE} pinged={declinePinged && !declined && step === 3} mark={declined && step === 3 ? "no" : null} pulse={loop(900)} faded={step > 3} />
      <Cab
        pos={cab}
        pinged={acceptPinged && !accepted}
        mark={accepted && step === 3 ? "yes" : null}
        pulse={loop(900)}
        label={accepted ? "Cab driver" : "Cab"}
        faded={cabDone}
      />
      {linkCBadge > 0 && !cabDone && <LinkBadge x={cab.x - 50} y={cab.y + 34} o={linkCBadge} label="link received" />}
      {cabDone && <LinkBadge x={cab.x - 90} y={cab.y + 34} o={step === 5 ? phase(p, 0.62, 0.72) : 1} label="link closed · location removed" tone="red" />}

      {/* the victim */}
      {showVictim && (
        <g transform={`translate(${victim.x} ${victim.y})`}>
          <circle r="7" fill="#e5412d" stroke="#fff" strokeWidth="2" />
          {!inCab && (
            <text y="22" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.6)">
              Victim
            </text>
          )}
        </g>
      )}

      {/* the handover moment */}
      {step === 5 && p > 0.55 && p < 0.9 && (
        <g transform={`translate(${(cab.x + amb.x) / 2} ${(cab.y + amb.y) / 2})`}>
          <circle r={14 + loop(900) * 22} fill="none" stroke="#7ee2b8" strokeWidth="2" opacity={1 - loop(900)} />
          <text y="-46" textAnchor="middle" fontSize="12" fontWeight="600" fill="#7ee2b8">
            Victim handed over
          </text>
        </g>
      )}

      {/* ambulance */}
      <g transform={`translate(${amb.x} ${amb.y})`}>
        <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#fff" />
        <path d="M-6 0h12M0 -6v12" stroke="#e5412d" strokeWidth="3.5" strokeLinecap="round" />
        {step >= 4 && <rect x="-8" y="-20" width="16" height="5" rx="2" fill={ambMoving && loop(600) < 0.5 ? "#e5412d" : "#3b82f6"} />}
        {handover && <circle cx="18" cy="-12" r="6" fill="#e5412d" stroke="#fff" strokeWidth="1.5" />}
        <text y="30" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.75)">
          Ambulance
        </text>
        {handover && (
          <text x="28" y="-12" fontSize="11" fontWeight="600" fill="#ff8a7a">
            victim on board
          </text>
        )}
        {linkABadge > 0 && <LinkBadge x={-132} y={-10} o={linkABadge} label="link received" />}
      </g>
    </svg>
  );
}

function Draw({ d, f, dash, color = "#f39200", width = 2 }: { d: string; f: number; dash?: string; color?: string; width?: number }) {
  if (f <= 0) return null;
  if (dash) return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={f} />;
  // pathLength=1 lets the dash offset reveal the line from 0 to f
  return <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - f} opacity={0.9} />;
}

function LinkBadge({ x, y, o, label, tone = "green" }: { x: number; y: number; o: number; label: string; tone?: "green" | "red" }) {
  const w = label.length * 6.2 + 26;
  const c = tone === "red" ? "#ff8a7a" : "#7ee2b8";
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect width={w} height="20" rx="10" fill={tone === "red" ? "#2a1210" : "#0f2a22"} stroke={c} />
      <path d="M9 10 l3 -3 a2.5 2.5 0 0 1 3.5 3.5 l-3 3 M14 10 l-3 3 a2.5 2.5 0 0 1 -3.5 -3.5 l3 -3" stroke={c} strokeWidth="1.5" fill="none" />
      {tone === "red" && <path d="M7 15 L17 5" stroke={c} strokeWidth="1.5" />}
      <text x="22" y="14" fontSize="11" fill={c}>
        {label}
      </text>
    </g>
  );
}

function Cab({ pos, pinged, mark, pulse, faded = false, label = "Cab" }: { pos: Pt; pinged: boolean; mark: "yes" | "no" | null; pulse: number; faded?: boolean; label?: string }) {
  return (
    <g transform={`translate(${pos.x} ${pos.y})`} opacity={faded ? 0.35 : 1}>
      {pinged && <circle r={12 + pulse * 18} fill="none" stroke="#ffc861" strokeWidth="1.5" opacity={1 - pulse} />}
      <rect x="-15" y="-10" width="30" height="20" rx="5" fill="#ffc861" stroke="#0b1220" strokeWidth="1.5" />
      <rect x="-8" y="-6" width="16" height="12" rx="2" fill="#0b1220" opacity="0.6" />
      <text y="26" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.65)">
        {label}
      </text>
      {mark && (
        <g transform="translate(16 -16)">
          <circle r="10" fill={mark === "yes" ? "#7ee2b8" : "#e5412d"} />
          {mark === "yes" ? (
            <path d="M-4.5 0 l3 3.5 l6 -7" stroke="#0b1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M-4 -4 l8 8 M4 -4 l-8 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  );
}

// top-down bike or car with its pain-point sensors; the hit one pulses red after the crash
function VehicleIcon({ vehicle, impact, crashed, pulse }: { vehicle: Vehicle; impact: Impact; crashed: boolean; pulse: number }) {
  const car = vehicle === "car";
  const w = car ? 64 : 50;
  const h = car ? 32 : 14;
  const points: Record<Impact | "side2", Pt> = {
    front: { x: w / 2, y: 0 },
    rear: { x: -w / 2, y: 0 },
    side: { x: 0, y: -h / 2 - 2 },
    side2: { x: 0, y: h / 2 + 2 },
  };
  return (
    <g>
      {car ? (
        <>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="9" fill="#e8edf6" />
          <rect x={6} y={-h / 2 + 5} width="14" height={h - 10} rx="3" fill="#0b1220" opacity="0.7" />
          <rect x={-22} y={-h / 2 + 5} width="12" height={h - 10} rx="3" fill="#0b1220" opacity="0.7" />
        </>
      ) : (
        <>
          <rect x={-w / 2} y={-3} width={w} height="6" rx="3" fill="#e8edf6" />
          <circle cx={w / 2 - 6} r="7" fill="#0b1220" stroke="#e8edf6" strokeWidth="3" />
          <circle cx={-w / 2 + 6} r="7" fill="#0b1220" stroke="#e8edf6" strokeWidth="3" />
          <circle r="7" fill="#e8edf6" />
        </>
      )}
      <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#f39200" />
      {(Object.keys(points) as (Impact | "side2")[]).map((k) => {
        const q = points[k];
        const hit = crashed && k === impact;
        return (
          <g key={k}>
            {hit && <circle cx={q.x} cy={q.y} r={8 + pulse * 8} fill="#e5412d" opacity={0.8 - pulse * 0.6} />}
            <circle cx={q.x} cy={q.y} r="4" fill={hit ? "#fff" : "#7ee2b8"} stroke="#0b1220" strokeWidth="1.5" />
          </g>
        );
      })}
    </g>
  );
}
