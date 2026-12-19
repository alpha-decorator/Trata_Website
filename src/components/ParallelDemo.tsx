"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useCompact } from "./useCompact";

/*
  Respond, in four clicks:
  1. the alert reaches TRATA
  2. the live location link goes first, to three people: ambulance, family member, nearest cab driver
  3. the ambulance and the cab move in parallel; the cab reaches the victim first
  4. the cab hands the victim to the ambulance; the cab's link closes, ambulance and family keep it
  Click-driven (no autoplay), so nothing moves unless the visitor asks.
*/

const STEPS = [
  { short: "Alert", title: "The alert reaches TRATA", body: "The box detects the crash. The phone sends the alert through the cell tower to TRATA, with the exact location." },
  {
    short: "Link first",
    title: "The location link goes first",
    body: "Before anyone moves, a live location link goes to three people: the ambulance, a family member and the nearest verified cab driver, found hexagon by hexagon. If a driver declines, the next one is asked.",
  },
  {
    short: "Parallel",
    title: "Help moves in parallel",
    body: "With the same location, the ambulance and the cab set off at the same time. The cab is closer, so it reaches the victim first.",
  },
  {
    short: "Handover",
    title: "Cab hands over to the ambulance",
    body: "The cab brings the victim to the ambulance. Its link closes and the location is removed from the cab. From here, only the ambulance and the family see the location.",
  },
];

// Two layouts of the same diagram: a wide one, and a portrait one for phones
// (crash and TRATA on top, the three people stacked below), so the text stays readable.
const WIDE = { w: 1020, h: 420, hub: { x: 340, y: 210 }, crash: { x: 90, y: 210 }, cardX: 610, amb: 72, cab: 210, fam: 348, noteY: 318, bulge: 50 };
const TALL = { w: 420, h: 556, hub: { x: 280, y: 84 }, crash: { x: 62, y: 84 }, cardX: 112, amb: 244, cab: 374, fam: 504, noteY: 186, bulge: 30 };
type Layout = typeof WIDE;
const CARD_W = 270;

const ORANGE = "#f39200";
const GREEN = "#2e8c5a";
const RED = "#c2412d";
const INK = "var(--fg)";

type Who = "amb" | "cab" | "fam";
const PEOPLE: { id: Who; label: string }[] = [
  { id: "amb", label: "Ambulance" },
  { id: "cab", label: "Nearest cab driver" },
  { id: "fam", label: "Family member" },
];

// what each card says at each step (index = step)
const STATUS: Record<Who, (string | null)[]> = {
  amb: [null, "🔗 link received", "on the way", "victim on board → hospital"],
  cab: [null, "🔗 link received · accepted", "reached the victim first", "link closed · location removed"],
  fam: [null, "🔗 link received", "following live", "following live"],
};
// travel progress shown in step 3 (the cab is closer, so it arrives first)
const TRAVEL: Partial<Record<Who, number>> = { amb: 0.6, cab: 1 };

export default function ParallelDemo() {
  const [step, setStep] = useState(0);
  const last = STEPS.length - 1;
  const compact = useCompact();
  const L: Layout = compact ? TALL : WIDE;
  const HUB = L.hub;
  const CRASH = L.crash;
  const CARD_X = L.cardX;
  const AMB_Y = L.amb;
  const CAB_Y = L.cab;
  // the link from TRATA to a card: sideways on a wide screen, down the left side on a phone
  const curve = (y: number) =>
    compact
      ? `M${HUB.x - 36} ${HUB.y + 32} C ${HUB.x - 150} ${HUB.y + 110}, 10 ${y}, ${CARD_X - 4} ${y}`
      : `M${HUB.x + 48} ${HUB.y} C ${HUB.x + 150} ${HUB.y}, ${CARD_X - 120} ${y}, ${CARD_X - 4} ${y}`;

  return (
    <div className="overflow-hidden rounded-3xl bg-surface ring-1 ring-fg/10">
      {/* step pills */}
      <div className="grid grid-cols-2 items-center gap-2 border-b border-fg/10 p-4 sm:flex sm:flex-wrap md:px-8">
        {STEPS.map((s, i) => (
          <button
            key={s.short}
            type="button"
            onClick={() => setStep(i)}
            aria-current={i === step ? "step" : undefined}
            className={`tap rounded-full px-4 py-2.5 text-sm font-medium transition-colors sm:py-2 ${
              i === step ? "bg-fg text-page" : "bg-page text-fg/70 hover:text-fg"
            }`}
          >
            {i + 1}. {s.short}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStep(step === last ? 0 : step + 1)}
          className="tap col-span-2 rounded-full bg-cta px-5 py-2.5 text-sm text-cta-ink transition-colors hover:bg-cta-hover active:scale-[0.98] sm:ml-auto sm:py-2"
        >
          {step === last ? "↺ Start again" : "Next →"}
        </button>
      </div>

      <div className="grid items-center gap-6 p-4 md:grid-cols-[1fr_300px] md:p-8">
        <svg viewBox={`0 0 ${L.w} ${L.h}`} className="h-auto w-full" role="img" aria-label={STEPS[step].title}>
          {/* crash */}
          <g transform={`translate(${CRASH.x} ${CRASH.y})`} opacity={step === 3 ? 0.45 : 1}>
            <motion.circle r="34" fill="#e5412d" initial={false} animate={{ opacity: [0.25, 0.05, 0.25] }} transition={{ duration: 1.6, repeat: Infinity }} />
            <circle r="22" fill="var(--surface)" stroke="#e5412d" strokeWidth="2.5" />
            <path d="M-11 4 h22 M-7 4 a4 4 0 1 0 0.1 0 M7 4 a4 4 0 1 0 0.1 0 M-3 4 l4 -9 h5" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
            <text y="52" textAnchor="middle" fontSize="15" fontWeight="600" fill={INK}>
              Crash
            </text>
          </g>

          {/* crash -> TRATA */}
          <Line d={`M${CRASH.x + 26} ${CRASH.y} L${HUB.x - 50} ${HUB.y}`} on color={ORANGE} />
          <text x={(CRASH.x + HUB.x) / 2} y={HUB.y - 14} textAnchor="middle" fontSize="13" fill={INK} opacity="0.6">
            phone → cell tower
          </text>

          {/* the live location link to all three; the cab's closes at handover */}
          {PEOPLE.map((q) => {
            const closed = q.id === "cab" && step === 3;
            return <Line key={q.id} d={curve(L[q.id])} on={step >= 1} color={closed ? RED : GREEN} dashed faded={closed} delay={q.id === "cab" ? 0.5 : 0.1} />;
          })}
          {step === 1 && (
            <motion.text key="first" x={HUB.x} y={L.noteY} textAnchor="middle" fontSize="13" fontWeight="600" fill={GREEN} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
              location link, first
            </motion.text>
          )}

          {/* TRATA hub */}
          <g transform={`translate(${HUB.x} ${HUB.y})`}>
            <circle r="62" fill={ORANGE} opacity="0.12" />
            <circle r="46" fill={INK} />
            <text y="5" textAnchor="middle" fontSize="16" fontWeight="700" letterSpacing="1.5" fill="var(--page)">
              TRATA
            </text>
            <text y="76" textAnchor="middle" fontSize="13" fill={INK} opacity="0.6">
              {step === 0 ? "incident opened" : "live location link"}
            </text>
          </g>

          {/* the three people */}
          {PEOPLE.map((q) => {
            const status = STATUS[q.id][step];
            const active = status !== null;
            const closed = q.id === "cab" && step === 3;
            const stroke = closed ? "color-mix(in oklab, var(--fg) 20%, transparent)" : !active ? "color-mix(in oklab, var(--fg) 13%, transparent)" : step === 2 ? ORANGE : GREEN;
            const travel = step === 2 ? TRAVEL[q.id] : undefined;
            return (
              <g key={q.id} transform={`translate(${CARD_X} ${L[q.id]})`}>
                <motion.g initial={false} animate={{ opacity: !active ? 0.35 : closed ? 0.55 : 1 }}>
                  <rect x="0" y="-38" width={CARD_W} height="76" rx="18" fill="var(--surface)" stroke={stroke} strokeWidth="2" />
                  <g transform="translate(40 0)">
                    <Icon id={q.id} />
                  </g>
                  <text x="78" y={active ? -6 : 5} fontSize="16" fontWeight="600" fill={INK}>
                    {q.label}
                  </text>
                  {active && (
                    <motion.text
                      key={`${q.id}-${step}`}
                      x="78"
                      y="14"
                      fontSize="13"
                      fill={closed ? RED : step === 2 ? ORANGE : GREEN}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: q.id === "cab" && step === 1 ? 1.4 : 0.5 }}
                    >
                      {status}
                    </motion.text>
                  )}
                  {travel !== undefined && (
                    <g transform="translate(78 24)">
                      <rect width="170" height="5" rx="2.5" fill="color-mix(in oklab, var(--fg) 8%, transparent)" />
                      <motion.rect key={`bar-${q.id}`} height="5" rx="2.5" fill={ORANGE} initial={{ width: 0 }} animate={{ width: 170 * travel }} transition={{ duration: 1.6, ease: "easeOut" }} />
                    </g>
                  )}
                </motion.g>
                {q.id === "cab" && step === 1 && <HexSearch />}
              </g>
            );
          })}

          {/* step 3: both set off together */}
          {step === 2 && (
            <motion.text key="par" x={HUB.x} y={L.noteY} textAnchor="middle" fontSize="13" fontWeight="600" fill={ORANGE} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              both set off together
            </motion.text>
          )}

          {/* step 4: the cab hands the victim to the ambulance */}
          {step === 3 && (
            <g>
              <motion.path
                d={`M${CARD_X + CARD_W + 2} ${CAB_Y - 10} C ${CARD_X + CARD_W + L.bulge + 2} ${CAB_Y - 30}, ${CARD_X + CARD_W + L.bulge + 2} ${AMB_Y + 30}, ${CARD_X + CARD_W + 6} ${AMB_Y + 12}`}
                fill="none"
                stroke={GREEN}
                strokeWidth="3"
                strokeLinecap="round"
                markerEnd="url(#pd-arrow)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              />
              <motion.text
                x={compact ? CARD_X + CARD_W - 14 : CARD_X + CARD_W + 52}
                y={(AMB_Y + CAB_Y) / 2 + 4}
                fontSize={compact ? 13 : 12}
                fontWeight="600"
                fill={GREEN}
                textAnchor={compact ? "end" : "start"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                {compact ? (
                  "victim handed over"
                ) : (
                  <>
                    <tspan x={CARD_X + CARD_W + 52} dy="-8">victim</tspan>
                    <tspan x={CARD_X + CARD_W + 52} dy="16">handed over</tspan>
                  </>
                )}
              </motion.text>
            </g>
          )}
          <defs>
            <marker id="pd-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={GREEN} />
            </marker>
          </defs>
        </svg>

        {/* caption */}
        <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow text-accent">
            Step {step + 1} of {STEPS.length}
          </p>
          <h3 className="mt-2 text-2xl font-semibold leading-tight">{STEPS[step].title}</h3>
          <p className="mt-3 text-fg/70">{STEPS[step].body}</p>
        </motion.div>
      </div>
    </div>
  );
}

function Line({ d, on, color, delay = 0, dashed = false, faded = false }: { d: string; on: boolean; color: string; delay?: number; dashed?: boolean; faded?: boolean }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray={dashed ? "2 8" : undefined}
      initial={false}
      animate={{ pathLength: on ? 1 : 0, opacity: on ? (faded ? 0.3 : 1) : 0 }}
      transition={{ duration: 0.8, delay: on ? delay : 0, ease: "easeInOut" }}
    />
  );
}

// the hexagon search, played once beside the cab driver card: one declines, the next accepts
function HexSearch() {
  const hex = (cx: number, cy: number, s = 16) =>
    Array.from({ length: 6 }, (_, i) => `${cx + s * Math.cos((Math.PI / 3) * i)},${cy + s * Math.sin((Math.PI / 3) * i)}`).join(" ");
  const cells = [
    [0, -56],
    [24, -70],
    [48, -56],
    [72, -70],
  ];
  return (
    <g transform="translate(150 0)">
      {cells.map(([x, y], i) => (
        <motion.polygon
          key={i}
          points={hex(x, y)}
          fill="#f3920014"
          stroke={ORANGE}
          strokeWidth="1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 + i * 0.12 }}
        />
      ))}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
        <circle cx="24" cy="-70" r="7" fill="#e5412d" />
        <path d="M21 -73 l6 6 M27 -73 l-6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        <circle cx="72" cy="-70" r="7" fill={GREEN} />
        <path d="M68.5 -70 l2.5 3 l4.5 -5.5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      </motion.g>
    </g>
  );
}

function Icon({ id }: { id: Who }) {
  if (id === "amb")
    return (
      <g>
        <rect x="-20" y="-13" width="40" height="26" rx="6" fill="var(--surface)" stroke="#e5412d" strokeWidth="2" />
        <path d="M-6 0h12M0 -6v12" stroke="#e5412d" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  if (id === "cab")
    return (
      <g>
        <rect x="-20" y="-12" width="40" height="24" rx="6" fill="#ffc861" stroke={INK} strokeWidth="1.5" />
        <rect x="-10" y="-7" width="20" height="14" rx="2" fill={INK} opacity="0.55" />
      </g>
    );
  return (
    <g fill={INK}>
      <circle cy="-7" r="7" />
      <path d="M-13 15 a13 12 0 0 1 26 0 z" />
    </g>
  );
}
