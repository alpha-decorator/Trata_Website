"use client";

import { useReducedMotion } from "framer-motion";

/*
  TRATA Intelligence, drawn as one calm picture: three inputs flow into a glowing core
  and four answers flow out. Deliberately high level: no model internals.
*/

const INPUTS = ["Pain-point sensors", "Vehicle OBD-II / CAN", "GNSS location"];
const OUTPUTS = ["Accident?", "Severity", "Impact points", "Victim state"];

const CORE = { x: 500, y: 220 };
const IN_X = 270; // right edge of the input pills
const OUT_X = 730; // left edge of the output pills
const inY = (i: number) => 120 + i * 100;
const outY = (i: number) => 70 + i * 100;

const inPath = (i: number) => `M${IN_X} ${inY(i)} C ${IN_X + 90} ${inY(i)}, ${CORE.x - 160} ${CORE.y}, ${CORE.x - 70} ${CORE.y}`;
const outPath = (i: number) => `M${CORE.x + 70} ${CORE.y} C ${CORE.x + 160} ${CORE.y}, ${OUT_X - 90} ${outY(i)}, ${OUT_X} ${outY(i)}`;

const NOTES = ["Decides on the vehicle, offline", "Trained on our own Indian-road data", "Learns from every new event"];

export default function IntelligenceCore() {
  const still = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-[28px] border border-fg/10 bg-surface/50 px-4 py-6 backdrop-blur-md md:px-8 md:py-10">
      {/* desktop: the full picture */}
      <div className="relative hidden lg:block">
        <svg viewBox="0 0 1000 440" className="h-auto w-full" role="img" aria-label="Pain-point sensors, vehicle data and GNSS location flow into TRATA Intelligence, which answers: accident, severity, impact points and victim state.">
          <defs>
            <radialGradient id="ic-core" cx="40%" cy="35%" r="75%">
              <stop offset="0%" stopColor="#ffd38a" />
              <stop offset="45%" stopColor="#f39200" />
              <stop offset="100%" stopColor="#b8320f" />
            </radialGradient>
            <radialGradient id="ic-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f39200" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#f39200" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#f39200" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ic-in" x1="0" x2="1">
              <stop offset="0%" stopColor="var(--sub)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="var(--sub)" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="ic-out" x1="0" x2="1">
              <stop offset="0%" stopColor="#f39200" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#f39200" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* halo */}
          <circle cx={CORE.x} cy={CORE.y} r="200" fill="url(#ic-halo)" className="breathe" />

          {/* flows in and out */}
          {INPUTS.map((_, i) => (
            <g key={`in${i}`}>
              <path d={inPath(i)} fill="none" stroke="url(#ic-in)" strokeWidth="1.5" />
              <path d={inPath(i)} fill="none" stroke="var(--sub)" strokeWidth="1.5" className="trace-flow" opacity="0.6" />
              {!still && (
                <circle r="3.5" fill="var(--sub)">
                  <animateMotion dur={`${2.6 + i * 0.3}s`} repeatCount="indefinite" path={inPath(i)} />
                </circle>
              )}
            </g>
          ))}
          {OUTPUTS.map((_, i) => (
            <g key={`out${i}`}>
              <path d={outPath(i)} fill="none" stroke="url(#ic-out)" strokeWidth="1.5" />
              {!still && (
                <circle r="3.5" fill="#ffc861">
                  <animateMotion dur={`${2.4 + i * 0.25}s`} begin={`${0.4 + i * 0.3}s`} repeatCount="indefinite" path={outPath(i)} />
                </circle>
              )}
            </g>
          ))}

          {/* rings */}
          <circle cx={CORE.x} cy={CORE.y} r="118" fill="none" stroke="#f39200" strokeOpacity="0.25" strokeDasharray="2 10" className="spin-slow" />
          <circle cx={CORE.x} cy={CORE.y} r="94" fill="none" stroke="var(--sub)" strokeOpacity="0.25" strokeDasharray="30 12" className="spin-slow-rev" />
          <circle cx={CORE.x} cy={CORE.y} r="76" fill="none" stroke="var(--fg)" strokeOpacity="0.12" />

          {/* core */}
          <circle cx={CORE.x} cy={CORE.y} r="64" fill="url(#ic-core)" style={{ filter: "drop-shadow(0 0 40px rgba(243,146,0,0.55))" }} />
          <text x={CORE.x} y={CORE.y - 4} textAnchor="middle" fontSize="17" fontWeight="700" letterSpacing="2" fill="#1a0b02">
            TRATA
          </text>
          <text x={CORE.x} y={CORE.y + 16} textAnchor="middle" fontSize="11" fontWeight="600" letterSpacing="1.5" fill="#1a0b02" opacity="0.75">
            INTELLIGENCE
          </text>
          <text x={CORE.x} y={CORE.y + 150} textAnchor="middle" fontSize="12" letterSpacing="2" fill="var(--sub)" opacity="0.8">
            SENSORS · SOFTWARE · AI / ML
          </text>

          {/* input pills */}
          {INPUTS.map((t, i) => (
            <g key={t} transform={`translate(${IN_X - 230} ${inY(i) - 22})`}>
              <rect width="230" height="44" rx="22" fill="var(--surface)" stroke="var(--sub)" strokeOpacity="0.35" />
              <circle cx="24" cy="22" r="4" fill="var(--sub)" />
              <text x="40" y="27" fontSize="14" fill="var(--fg)">
                {t}
              </text>
            </g>
          ))}

          {/* output pills */}
          {OUTPUTS.map((t, i) => (
            <g key={t} transform={`translate(${OUT_X} ${outY(i) - 22})`}>
              <rect width="210" height="44" rx="22" fill="rgba(243,146,0,0.08)" stroke="#f39200" strokeOpacity="0.5" />
              <text x="24" y="27" fontSize="14.5" fontWeight="600" fill="var(--accent)">
                {t}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* mobile: the same story, stacked */}
      <div className="mx-auto max-w-md lg:hidden">
        <ul className="flex flex-wrap justify-center gap-2">
          {INPUTS.map((t) => (
            <li key={t} className="rounded-full border border-sub/35 bg-surface px-3 py-1.5 text-sm text-fg">
              {t}
            </li>
          ))}
        </ul>
        <div className="mx-auto my-6 grid h-32 w-32 place-items-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#ffd38a,#f39200_45%,#b8320f)] text-center shadow-[0_0_60px_rgba(243,146,0,0.5)]">
          <span className="text-sm font-bold tracking-[0.15em] text-[#1a0b02]">
            TRATA
            <br />
            <span className="text-[10px] tracking-[0.12em] opacity-75">INTELLIGENCE</span>
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {OUTPUTS.map((t) => (
            <li key={t} className="rounded-full border border-brand-orange/50 bg-brand-orange/10 px-3 py-1.5 text-center text-sm font-semibold text-accent">
              {t}
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-fg/70">
        {NOTES.map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
            {n}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center font-mono text-[11px] text-sub/70">
        In development · victim state is a probable estimate, not a medical diagnosis
      </p>
    </div>
  );
}
