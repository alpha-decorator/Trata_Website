import DotCore, { type Curve } from "./DotCore";

/*
  TRATA Intelligence, drawn as one calm picture: three inputs flow into a globe of dots and four
  answers flow out (DotCore draws the dots). Deliberately high level: no model internals.
*/

const INPUTS = ["Pain-point sensors", "Vehicle OBD-II / CAN", "GNSS location"];
const OUTPUTS = ["Accident?", "Severity", "Impact points", "Victim state"];

const CORE = { x: 500, y: 220 };
const IN_X = 270; // right edge of the input pills
const OUT_X = 730; // left edge of the output pills
const inY = (i: number) => 120 + i * 100;
const outY = (i: number) => 70 + i * 100;

const IN: Curve[] = INPUTS.map((_, i) => [IN_X, inY(i), IN_X + 90, inY(i), CORE.x - 160, CORE.y, CORE.x - 88, CORE.y]);
const OUT: Curve[] = OUTPUTS.map((_, i) => [CORE.x + 92, CORE.y, CORE.x + 160, CORE.y, OUT_X - 90, outY(i), OUT_X, outY(i)]);

const NOTES = ["Decides on the vehicle, offline", "Trained on our own Indian-road data", "Learns from every new event"];

export default function IntelligenceCore() {
  return (
    <div className="overflow-hidden rounded-3xl border border-fg/10 bg-surface/50 px-4 py-6 backdrop-blur-md md:px-8 md:py-10">
      {/* desktop: the full picture */}
      <div className="relative hidden lg:block">
        <svg viewBox="0 0 1000 440" className="h-auto w-full" role="img" aria-label="Pain-point sensors, vehicle data and GNSS location flow into TRATA Intelligence, which answers: accident, severity, impact points and victim state.">
          <text x={CORE.x} y={CORE.y + 146} textAnchor="middle" fontSize="17" fontWeight="600" fill="var(--fg)">
            TRATA Intelligence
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
        <DotCore ins={IN} outs={OUT} cx={CORE.x} cy={CORE.y} r={92} wide={1000} className="absolute inset-0 h-full w-full" />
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
        <DotCore cx={50} cy={50} r={41} wide={100} className="mx-auto mt-3 block h-52 w-52" />
        <p className="mb-5 text-center font-semibold">TRATA Intelligence</p>
        <ul className="grid grid-cols-2 gap-2">
          {OUTPUTS.map((t) => (
            <li key={t} className="rounded-full border border-brand-orange/50 bg-brand-orange/10 px-3 py-1.5 text-center text-sm font-semibold text-accent">
              {t}
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] text-fg/70">
        {NOTES.map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
            {n}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-sm text-sub/80">
        In development · victim state is a probable estimate, not a medical diagnosis
      </p>
    </div>
  );
}
