"use client";

import { phase } from "./useStepClock";

/*
  The whole How it works story as ONE picture (phase 4, Dec 2026). The owner said the ride
  (seen from the side) and the later steps (a street map from above) felt like two different
  pictures, and asked for the later part to look the same as the rider. So every step now
  happens on the same road, seen from the side, in the same ink silhouettes: the camera only
  pulls back and travels along the road. Nothing cuts.

  It is a pure function of (step, p, clock). World units: x runs along the road with the
  crash at x = 0, height is measured up from the road. `S()` turns a world point into a point
  in the drawing.
*/

export type Vehicle = "bike" | "car";
type Props = { step: number; p: number; clock: number; vehicle: Vehicle; withT: boolean; compact: boolean; word: string; note: string; info: string; label: string };

const INK = "var(--fg)";
const PAGE = "var(--page)";
const ORANGE = "#f39200";
const RED = "#e5412d";
const AMBER = "#f2b632";
const OK = "var(--ok)";
const soft = (pct: number) => `color-mix(in srgb, var(--fg) ${pct}%, transparent)`;
export const tone = (pct: number) => `color-mix(in srgb, var(--fg) ${pct}%, var(--page))`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lin = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// a body's pitch over one eased run: it squats as it pulls away, dips as it brakes, level at both ends
const rock = (x: number) => Math.sin(2 * Math.PI * x);
// a parabola: up and back down, as a thing thrown or bouncing moves
const hop = (x: number) => (x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x));
// one end of a body thrown up by a crash: it rises, falls back under its own weight, bounces twice and lies still
const tossed = (u: number) => {
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.3) return 1 - Math.pow(1 - u / 0.3, 2);
  if (u < 0.56) return 1 - Math.pow((u - 0.3) / 0.26, 2);
  if (u < 0.8) return 0.24 * hop((u - 0.56) / 0.24);
  return 0.07 * hop((u - 0.8) / 0.2);
};
// arrives a little past its place and settles
const backOut = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

type Cam = { x: number; z: number };
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ x: lerp(a.x, b.x, t), z: a.z * Math.pow(b.z / a.z, t) });

// a far skyline: [x, width, height]
const SKYLINE: [number, number, number][] = [
  [0, 120, 70], [130, 80, 120], [222, 150, 54], [384, 70, 96], [466, 130, 150], [610, 90, 64], [712, 160, 104], [886, 70, 136], [968, 140, 58], [1120, 80, 92],
];
const SKY_SPAN = 1210;
const RIDE = 2600; // how far the ride runs before the crash

export default function RoadWorld({ step, p, clock, vehicle, withT, compact, word, note, info, label }: Props) {
  const P = (k: number) => (k < step ? 1 : k > step ? 0 : p);
  const car = vehicle === "car";
  const W = compact ? 560 : 1000;
  const H = compact ? 440 : 600;
  const GY = compact ? 290 : 430; // the road line in the drawing
  const F = compact ? 23 : 22; // label size

  // Where things stand along the road. The owner found everything crowded (the home behind
  // the cab, both cabs beside the crash, the ambulance close by), so each stands clear of its
  // neighbour by about its own length. `H0` is the middle of the hexagon search (the victim);
  // a car is longer than a bike, so what waits behind it stands further back.
  const H0 = car ? -160 : 40;
  const HEX = compact ? 280 : 300; // one hexagon cell: the declined cab is in ring 1, the verified cab in ring 2
  const L = compact
    ? { house: H0 - 1440, cab0: H0 - 740, tower: H0 - 520, decl: H0 + 480, meet: 1000, mid: 1700, amb0: 2860, hosp: 3400 }
    : { house: H0 - 1760, cab0: H0 - 940, tower: H0 - 660, decl: H0 + 580, meet: 1250, mid: 2100, amb0: 3860, hosp: 4400 };
  // the ambulance waits at the hospital and comes from there (the owner asked for this): amb0 = hosp - 540

  // ---------------- the vehicle: the ride, then the crash ----------------
  const len = car ? 440 : 300;
  const base = car ? 130 : 170;
  const ride = P(0);
  const c = 1 - Math.pow(1 - phase(P(1), 0, 0.2), 3); // the stop: sudden, then settling
  const vl = -len - 26 - RIDE * (1 - ride) + 26 * c; // the vehicle's left edge
  const moving = step === 0 && p > 0.02 && p < 0.99;
  const wheelR = car ? 30 : 36;
  const spin = ((RIDE * ride + 26 * c) / wheelR) * (180 / Math.PI);
  const bob = moving ? Math.sin(clock / 120) * 1.1 : 0;
  const tilt = car ? 9 * tossed(lin(P(1), 0, 0.6)) : 27 * tossed(lin(P(1), 0, 0.52));
  const pivot: [number, number] = car ? [335, 130] : [238, 170];
  // a point on the vehicle, in the world (after its tilt)
  const on = (x: number, y: number) => {
    const t = (tilt * Math.PI) / 180;
    const dx = x - pivot[0];
    const dy = y - pivot[1];
    return { x: vl + pivot[0] + dx * Math.cos(t) - dy * Math.sin(t), h: base - (pivot[1] + dx * Math.sin(t) + dy * Math.cos(t)) };
  };
  const nose = { x: vl + (car ? 424 : 274), h: base - (car ? 96 : 134) };
  const boxW = car ? on(251, 84) : on(75, 76);
  const riderX = vl + len * 0.5 + (len * 0.5 + 12) * c + 28 * (1 - Math.pow(1 - lin(P(1), 0.18, 0.48), 2)); // the thrown rider (bike): lands, bounces once and slides
  const victim = car ? on(215, 70) : { x: riderX + 46, h: 18 };

  // ---------------- the camera ----------------
  const zr = compact ? (car ? 1 : 1.12) : car ? 1.3 : 1.5;
  const restS = compact ? 40 : W - len * zr - 205;
  const m = compact ? 30 : 46;
  const fit = (a: number, b: number, cap: number): Cam => ({ x: (a + b) / 2, z: Math.min(cap, (W - 2 * m) / (b - a)) });
  const capA = compact ? 0.5 : 0.62;
  const capB = compact ? 0.44 : 0.6;
  const crashCam: Cam = { x: -len + (W / 2 - restS) / zr, z: zr };
  // the widest view: room at both ends so the names over the home and under the ambulance are whole
  // The hospital is far down the road, so no view holds everything. `near` holds the home, the cab,
  // the crash and the cab that declines; `far` is the hospital with the ambulance waiting at it.
  // In step 4 the camera travels out to `far` and back, which is what makes the distance felt
  // (fitting it all in one view only made everything small: the owner asked four times for more distance).
  // On a phone the home is left out of `near` (the family stays in the picture as the small pinned
  // home), so the cab, the crash and the hexagons are about half as large again and can be read.
  const near = compact ? fit(L.cab0 - 520, L.decl + 330, 1) : fit(L.house - 560, L.decl + 760, 1);
  const far = fit(L.amb0 - 1100, L.hosp + 320, 1);
  const hospCam = compact ? fit(L.hosp - 980, L.hosp + 240, capB) : fit(L.hosp - 760, L.hosp + 270, capB); // on a phone the hospital sits further right, clear of the family's lines
  const ends: Cam[] = withT
    ? [crashCam, crashCam, fit(L.tower - 150, 270, capA), near, fit(-len - 60, L.mid + 520, capB), fit(L.meet - 600, L.meet + 620, capB), hospCam]
    : [crashCam, crashCam, fit(L.tower - 150, 440, capA), fit(L.tower - 90, 580, capA), fit(L.tower - 90, 580, capA), near, hospCam];
  let cam: Cam;
  if (step <= 1) {
    const vs = compact ? restS : 30 + (restS - 30) * ride;
    cam = { x: vl + (W / 2 - vs) / zr, z: zr };
  } else {
    const t = step === 6 ? phase(p, withT ? 0.14 : 0.22, withT ? 0.8 : 0.85) : phase(p, 0, 0.62);
    cam = withT && step === 3 ? mixCam(mixCam(ends[2], far, phase(p, 0, 0.3)), near, phase(p, 0.44, 0.66)) : mixCam(ends[step - 1], ends[step], t);
  }
  const z = cam.z;
  const zrel = z / zr;
  const S = (x: number, h: number) => ({ x: W / 2 + (x - cam.x) * z, y: GY - h * z });
  const left = cam.x - W / 2 / z;
  const right = cam.x + W / 2 / z;

  // ---------------- step 2: the crash is felt and decided on the vehicle ----------------
  const feel = withT ? phase(P(1), 0.3, 0.58) : 0;
  const send = withT ? phase(P(1), 0.58, 0.9) : 0;
  const hush = 1 - 0.5 * phase(P(1), 0.1, 0.5);
  const q1 = step === 1 ? 1 - Math.pow(1 - phase(p, 0, 0.5), 2) : 0;
  const q2 = step === 1 ? 1 - Math.pow(1 - phase(p, 0.08, 0.62), 2) : 0;
  const pulse = ((clock % 1400) / 1400) * (withT && step >= 1 ? 1 : 0);

  // ---------------- with TRATA: alert, link, help, handover, hospital ----------------
  const beamO = 1 - phase(P(2), 0, 0.25);
  const a1 = phase(P(2), 0.18, 0.38); // box to phone
  const a2 = phase(P(2), 0.38, 0.62); // phone to tower
  const a3 = phase(P(2), 0.62, 0.84); // tower to TRATA
  const cloudO = withT ? phase(P(2), 0.3, 0.6) : 0;
  const pin = withT ? phase(P(2), 0.84, 1) : 0;
  const chainO = 1 - 0.72 * phase(P(3), 0, 0.3);
  const lAmb = phase(P(3), 0.26, 0.42);
  const lFam = phase(P(3), 0.62, 0.76);
  const ring1 = phase(P(3), 0.64, 0.76);
  const declined = phase(P(3), 0.76, 0.8);
  const ring2 = phase(P(3), 0.8, 0.88);
  const lCab = phase(P(3), 0.88, 0.98);
  const found = phase(P(3), 0.86, 0.9);
  const famShown = phase(P(3), 0.58, 0.66);
  const hexO = 1 - phase(P(4), 0, 0.15); // the search stays on show, then leaves as help sets off
  const transfer = phase(P(5), 0.6, 0.76);
  const closed = phase(P(5), 0.78, 0.94);
  const lHosp = phase(P(6), 0.06, 0.36);

  // the cab's nose, the ambulance's middle and which way it faces
  const cabStop = car ? vl + len + 470 : 330;
  let cabNose = L.cab0;
  let ambMid = L.amb0 + 240;
  let ambDir = -1;
  let victimO = 1;
  let searching = 0;
  let cabPitch = 0;
  let ambPitch = 0;
  if (withT) {
    cabPitch = -1.3 * rock(lin(P(4), 0.06, 0.78)) - 1.1 * rock(lin(P(5), 0.12, 0.56));
    ambPitch = -0.7 * (rock(lin(P(4), 0.06, 0.92)) + rock(lin(P(5), 0.12, 0.56)) + rock(lin(P(6), 0.14, 0.8)));
    cabNose = lerp(lerp(L.cab0, cabStop, phase(P(4), 0.06, 0.78)), L.meet, phase(P(5), 0.12, 0.56));
    const toMid = lerp(L.amb0, L.mid, phase(P(4), 0.06, 0.92));
    const toMeet = lerp(toMid, L.meet + 44, phase(P(5), 0.12, 0.56));
    ambDir = -1 + 2 * phase(P(6), 0.02, 0.14);
    ambMid = lerp(toMeet + 240, L.hosp - 300, phase(P(6), 0.14, 0.8));
    victimO = 1 - phase(P(5), 0, 0.12);
  } else {
    ambPitch = -0.7 * (rock(lin(P(5), 0.08, 0.4)) + rock(lin(P(5), 0.56, 0.96)) + rock(lin(P(6), 0.22, 0.85)));
    const f = 0.45 * phase(P(5), 0.08, 0.4) + 0.55 * phase(P(5), 0.56, 0.96);
    const stopAt = (car ? 0 : 130) + 200;
    const toVictim = lerp(L.amb0, stopAt, f);
    ambDir = -1 + 2 * phase(P(6), 0.1, 0.22);
    ambMid = lerp(toVictim + 240, L.hosp - 300, phase(P(6), 0.22, 0.85));
    victimO = 1 - phase(P(6), 0, 0.1);
    searching = step === 5 ? Math.sin(Math.PI * phase(p, 0.36, 0.6)) : 0;
  }
  const cabRun = cabNose - L.cab0;
  // the roof light swells and fades instead of switching on and off
  const beacon = step >= 4 && (withT || step >= 5) ? Math.pow(0.5 + 0.5 * Math.sin(clock / 150), 2) : -1;
  // the crash is felt by the whole picture, once: a short shake that dies away
  const jolt = step === 1 ? 12 * Math.pow(1 - lin(p, 0, 0.22), 2) : 0;
  const shake = jolt > 0.05 ? `translate(${(jolt * Math.sin(p * 135)).toFixed(2)} ${(jolt * 0.55 * Math.cos(p * 160)).toFixed(2)})` : undefined;

  // ---------------- without TRATA: time, a passer-by, a call ----------------
  const clockO = withT ? 0 : phase(P(2), 0.1, 0.4);
  const passing = !withT && step === 2 ? phase(p, 0.15, 0.95) : -1;
  const walkerO = withT ? 0 : phase(P(3), 0, 0.1);
  const walkerStop = (car ? 0 : 130) + 110;
  const walkerX = lerp(walkerStop + 620, walkerStop, phase(P(3), 0.05, 0.62));
  const callO = withT ? 0 : phase(P(4), 0.1, 0.3);
  const call1 = phase(P(4), 0.25, 0.6);
  const call2 = phase(P(4), 0.6, 0.9);

  // ---------------- points in the drawing ----------------
  const drift = phase(P(6), 0, 0.6);
  const sky = { x: compact ? lerp(300, 150, drift) : lerp(640, 330, drift), y: (compact ? 70 : 84) + 3 * Math.sin(clock / 1100) }; // TRATA (or the clock), up in the sky
  const box = S(boxW.x, boxW.h);
  const phone = S(victim.x, victim.h + (car ? 0 : 26));
  const tower = S(L.tower, 420);
  const cabTop = S(cabNose - 215, 150);
  const ambTop = S(ambMid, 196);
  const houseTop = S(L.house, 262);
  const hospTop = S(L.hosp, 404);
  const cap = GY + (compact ? 30 : 34); // the caption row under the road

  // The family is told at every stage, not only once (the owner asked that this be shown). When
  // the camera leaves the home behind, a small home stays pinned at the left of the picture with
  // the link still running to it, and one line under its name says what the family has been told.
  const bx = compact ? 52 : 62;
  const by = compact ? 168 : 185;
  const away = withT && step >= 3 ? phase(40 - houseTop.x, 0, 50) : 0;
  const famPt = { x: lerp(houseTop.x, bx, away), y: lerp(houseTop.y, by - 31, away) };
  const famTurn = step === 4 ? Math.min(p, Math.abs(p - 0.78)) : step === 5 ? Math.abs(p - 0.76) : step === 6 ? Math.min(p, Math.abs(p - 0.8)) : 1;
  const famNoteO = phase(P(3), 0.76, 0.84) * lin(famTurn, 0.004, 0.05);
  const famNote =
    step <= 3 ? "Told: live location" : step === 4 ? (p < 0.78 ? "Told: help is coming" : "Told: cab reached victim") : step === 5 ? (transfer < 1 ? "Told: cab reached victim" : "Told: victim in ambulance") : phase(p, 0.14, 0.8) < 1 ? "Told: going to hospital" : "Told: at the hospital";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label}>
      <defs>
        <linearGradient id="rw-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="rw-shade">
          <stop offset="0" stopColor="var(--fg)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--fg)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rw-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--page)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--page)" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      <g transform={shake}>
      {/* the step's name, very large and very faint, drifting behind the road */}
      <text x={W / 2 - (p - 0.5) * 60} y={GY - 36} textAnchor="middle" fontSize={compact ? 190 : 300} fontWeight="700" letterSpacing="-10" fill={soft(5)}>
        {word}
      </text>

      {/* a far skyline, slow */}
      <Skyline cam={cam} W={W} GY={GY} zs={Math.pow(zrel, 0.35) * (compact ? 0.8 : 1)} o={hush} />

      {/* a middle layer, between the skyline and the road: it gives the road its depth */}
      <Trees cam={cam} W={W} GY={GY} zs={Math.pow(zrel, 0.65) * (compact ? 0.8 : 1)} o={hush} />

      {/* the road: one line, and lane marks that run past */}
      <line x1="0" y1={GY} x2={W} y2={GY} stroke={soft(55)} strokeWidth="2" />
      <line x1="0" y1={GY + 44 * zrel} x2={W} y2={GY + 44 * zrel} stroke={soft(24)} strokeWidth={Math.max(1.5, 3 * zrel)} strokeDasharray={`${80 * z} ${70 * z}`} strokeDashoffset={cam.x * z - W / 2} />
      <line x1="0" y1={GY + 92 * zrel} x2={W} y2={GY + 92 * zrel} stroke={soft(11)} strokeWidth="2" />

      {/* ---------------- the world ---------------- */}
      <g transform={`translate(${(W / 2 - cam.x * z).toFixed(2)} ${GY}) scale(${z.toFixed(4)})`}>
        {/* street lamps */}
        <g stroke={soft(20)} strokeWidth="3" fill="none" strokeLinecap="round" opacity={hush}>
          {range(Math.floor((left + 180) / 640), Math.ceil((right + 180) / 640)).map((i) => {
            const lx = i * 640 - 180;
            return (
              <g key={i}>
                <path d={`M${lx} 0 V-196 q0 -18 18 -18 h20`} />
                <path d={`M${lx + 30} -212 h14`} stroke={AMBER} strokeOpacity="0.7" strokeWidth="5" />
              </g>
            );
          })}
        </g>

        {/* what stands along the road: the tower, a home, the hospital */}
        <Tower x={L.tower} live={withT ? Math.max(a2, a3) : call1} />
        <House x={L.house} lit={withT ? lFam : 0} />
        <Hospital x={L.hosp} />

        {/* a cab across the road that is asked first and declines (or, today, is never asked) */}
        {/* the hexagon search for the nearest cab, lying on the ground: the cell of the crash, then ring 1, then ring 2 */}
        {withT && step >= 3 && hexO > 0 && <Honey x={H0} R={HEX} r1={ring1} r2={ring2} bad={declined} found={found} z={z} o={hexO} />}

        <g transform={`translate(${L.decl + 190} -120) scale(-0.86 0.86)`} opacity={withT ? (0.5 - 0.28 * declined) * (1 - phase(P(4), 0, 0.25)) : 0.34}>
          <CarBody spin={0} cab grey />
        </g>
        {/* a cab that drives past without knowing (without TRATA) */}
        {passing >= 0 && (
          <g transform={`translate(${lerp(left - 500, right + 80, passing)} -120) scale(0.86)`} opacity="0.36">
            <CarBody spin={passing * 4000} cab grey />
          </g>
        )}

        {/* the verified cab (it passes behind the crashed vehicle) */}
        <g transform={`translate(${(cabNose - 440).toFixed(2)} -130)`}>
          <ellipse cx="220" cy="134" rx="205" ry="9" fill="url(#rw-shade)" />
          <g transform={`rotate(${cabPitch.toFixed(2)} 220 130)`}>
            <CarBody spin={(cabRun / 30) * (180 / Math.PI)} cab grey={!withT} />
          </g>
        </g>

        {/* the ambulance */}
        <g transform={`translate(${ambMid.toFixed(2)} -170) scale(${(Math.abs(ambDir) < 0.06 ? 0.06 : ambDir).toFixed(3)} 1) translate(-240 0)`}>
          <ellipse cx="240" cy="174" rx="228" ry="10" fill="url(#rw-shade)" />
          <g transform={`rotate(${ambPitch.toFixed(2)} 240 170)`}>
            <Ambulance spin={(ambMid / 32) * (180 / Math.PI)} beacon={beacon} />
          </g>
        </g>
        {searching > 0 && (
          <g fill="none" stroke={soft(45)} strokeWidth={2 / z} opacity={searching}>
            {[0, 1].map((i) => {
              const o = (clock / 1800 + i / 2) % 1;
              return <circle key={i} cx={ambMid} cy="-190" r={30 + o * 150} opacity={1 - o} />;
            })}
          </g>
        )}

        {/* the vehicle: its shadow, the warm patch once it has crashed, its lamp and the wind while it rides */}
        <ellipse cx={vl + len / 2} cy="5" rx={len * 0.52} ry="10" fill="url(#rw-shade)" />
        {step >= 1 && (
          <g opacity={c.toFixed(3)}>
            <path d={`M${(vl - 560).toFixed(1)} 3 L${(vl + len * 0.35).toFixed(1)} 3`} stroke={soft(26)} strokeWidth="6" strokeDasharray="90 10 40 8" strokeLinecap="round" />
            <path d={`M${(vl - 430).toFixed(1)} 9 L${(vl + len * 0.2).toFixed(1)} 9`} stroke={soft(16)} strokeWidth="5" strokeDasharray="60 14" strokeLinecap="round" />
            <ellipse cx={(nose.x - 80).toFixed(1)} cy="7" rx={(120 * phase(P(1), 0.3, 0.95)).toFixed(1)} ry={(9 * phase(P(1), 0.3, 0.95)).toFixed(1)} fill={soft(20)} />
          </g>
        )}
        {step >= 1 && <ellipse cx={nose.x - 40} cy="6" rx={170 + 12 * Math.sin(clock / 500)} ry="15" fill={ORANGE} opacity={(withT ? 0.18 : 0.09) * c * victimO} />}
        {moving && (
          <g opacity={Math.min(1, p * 8, (1 - p) * 8)}>
            <path d={`M${nose.x - 30} ${-nose.h - 26} L${nose.x + 250} ${-nose.h - 70} L${nose.x + 250} ${-4} Z`} fill="url(#rw-beam)" opacity="0.5" />
            <g stroke={soft(28)} strokeWidth="2.5" strokeLinecap="round">
              {[0, 1, 2].map((i) => {
                const o = ((clock / 6 + i * 70) % 150) / 150;
                return <line key={i} x1={vl - 16 - o * 90} y1={-base + 44 + i * 26} x2={vl - 60 - o * 90} y2={-base + 44 + i * 26} opacity={1 - o} />;
              })}
            </g>
          </g>
        )}
        <g transform={`translate(${vl.toFixed(2)} ${(-base + bob).toFixed(2)}) rotate(${tilt.toFixed(2)} ${pivot[0]} ${pivot[1]})`}>
          {car ? <CarBody spin={spin} hero withT={withT} pulse={pulse} feel={feel} broken={c} /> : <Bike spin={spin} withT={withT} pulse={pulse} feel={feel} seated={1 - c} broken={c} />}
        </g>
        {/* what the crash leaves: pieces thrown onto the road, and smoke rising from the front */}
        {step >= 1 && (
          <>
            <Debris x={nose.x} h={car ? 44 : 92} t={lin(P(1), 0, 0.5)} />
            <g fill={soft(22)}>
              {[0, 1, 2, 3, 4].map((i) => {
                const o = (clock / 3000 + i / 5) % 1;
                return <circle key={i} cx={(nose.x - (car ? 40 : 50) + 12 * Math.sin(o * 5 + i * 2)).toFixed(1)} cy={(-(car ? 70 : 110) - o * 190).toFixed(1)} r={(10 + o * 34).toFixed(1)} opacity={(0.6 * (1 - o) * Math.min(1, o * 5) * c).toFixed(3)} />;
              })}
            </g>
          </>
        )}
        {/* the rider, thrown clear of the bike */}
        {!car && c > 0 && victimO > 0 && (
          <g transform={`translate(${riderX.toFixed(1)} ${(-70 * Math.sin(Math.PI * c) - 14 * hop(lin(P(1), 0.2, 0.36))).toFixed(1)}) rotate(${(-40 * (1 - c) - 5 * hop(lin(P(1), 0.2, 0.36))).toFixed(1)})`} opacity={c * victimO}>
            <RiderDown />
          </g>
        )}

        {/* the impact: two rings and a few short strokes, once */}
        {step === 1 && p < 0.62 && (
          <g fill="none" stroke={ORANGE}>
            <circle cx={nose.x} cy={-nose.h} r={10 + q1 * 100} strokeWidth="2" opacity={1 - q1} />
            <circle cx={nose.x} cy={-nose.h} r={6 + q2 * 64} strokeWidth="1.5" opacity={0.8 * (1 - q2)} />
            <g strokeWidth="2" strokeLinecap="round" opacity={1 - q1}>
              {[-64, -34, -8, 20, 46].map((a) => {
                const r0 = 18 + q1 * 20;
                const r1 = 31 + q1 * 47;
                const t = (a * Math.PI) / 180;
                return <line key={a} x1={nose.x + r0 * Math.cos(t)} y1={-nose.h + r0 * Math.sin(t)} x2={nose.x + r1 * Math.cos(t)} y2={-nose.h + r1 * Math.sin(t)} />;
              })}
            </g>
          </g>
        )}

        {/* someone who happens to pass (without TRATA) */}
        {walkerO > 0 && (
          <g transform={`translate(${walkerX.toFixed(1)} 0)`} opacity={walkerO}>
            <Walker stride={step === 3 && p < 0.62 ? walkerX / 26 : 0} calling={callO} clock={clock} />
          </g>
        )}
      </g>

      {/* ---------------- signals, drawn over the world ---------------- */}
      {withT && send > 0 && beamO > 0 && (
        <g fill="none" stroke={ORANGE} strokeLinecap="round" opacity={beamO}>
          {[0, 1, 2].map((i) => {
            const o = (clock / 2600 + i / 3) % 1;
            return <circle key={i} cx={box.x} cy={box.y} r={16 + o * 74} strokeWidth="1.6" opacity={0.55 * (1 - o) * send} />;
          })}
          <line x1={box.x} y1={box.y - 14} x2={box.x} y2={lerp(box.y - 14, compact ? 18 : 40, send)} strokeWidth="2" opacity="0.9" />
          <circle cx={box.x} cy={lerp(box.y - 14, compact ? 18 : 40, send < 0.98 ? send : (clock / 1900) % 1)} r="4.5" fill={ORANGE} stroke="none" />
        </g>
      )}

      {withT && step >= 2 && (
        <g opacity={chainO}>
          <Arc a={box} b={phone} bend={-0.5} t={a1} clock={clock} />
          <Arc a={phone} b={tower} bend={0.22} t={a2} clock={clock} />
          <Arc a={tower} b={{ x: sky.x - 50, y: sky.y + 22 }} bend={-0.2} t={a3} clock={clock} />
          {a1 > 0 && victimO > 0 && (
            <g opacity={a1 * victimO}>
              <rect x={phone.x - 7} y={phone.y - 12} width="14" height="24" rx="3.5" fill={PAGE} stroke={INK} strokeWidth="2" />
              <circle cx={phone.x} cy={phone.y + 7} r="1.6" fill={INK} />
            </g>
          )}
        </g>
      )}

      {/* the link: one location, shared with the ambulance, the family and the cab */}
      {withT && step >= 3 && (
        <g>
          <Arc a={{ x: sky.x + 44, y: sky.y + 24 }} b={ambTop} bend={-0.16} t={lAmb} clock={clock} />
          <Arc a={{ x: sky.x - 58, y: sky.y + 12 }} b={famPt} bend={0.3} t={lFam} clock={clock} />
          <Arc a={{ x: sky.x - 8, y: sky.y + 34 }} b={cabTop} bend={0.1} t={lCab} clock={clock} o={1 - 0.86 * closed} dash={closed > 0.5} />
          {step >= 6 && <Arc a={{ x: sky.x + 52, y: sky.y + 12 }} b={hospTop} bend={-0.12} t={lHosp} clock={clock} />}
          {/* the home, kept in the picture once the camera has left it */}
          {away > 0 && <HomeBadge x={bx} y={by} o={away * famShown} lit />}
          {/* the victim passes from the cab to the ambulance */}
          {step === 5 && transfer > 0 && transfer < 1 && (
            <circle cx={lerp(S(cabNose - 150, 0).x, S(ambMid - 120, 0).x, transfer)} cy={S(0, 96).y - 26 * Math.sin(Math.PI * transfer)} r="6" fill={ORANGE} stroke={PAGE} strokeWidth="2" />
          )}
        </g>
      )}

      {/* the exact spot */}
      {pin > 0 && victimO > 0 && <Pin at={S(car ? vl + len / 2 : victim.x, (car ? 190 : 120) + 70 * (1 - Math.min(1, pin / 0.75)))} o={Math.min(1, pin * 2) * victimO} land={lin(pin, 0.75, 1)} />}

      {/* TRATA, up in the sky; today there is only time passing */}
      {cloudO > 0 && <Cloud at={sky} o={cloudO} lit={a3} F={F} />}
      {clockO > 0 && <Clock at={sky} o={clockO} clock={clock} />}

      {/* a call that cannot say where (without TRATA) */}
      {!withT && step >= 4 && (
        <g>
          <Arc a={S(walkerX + 26, 150)} b={tower} bend={0.2} t={call1} clock={clock} grey dash />
          <Arc a={tower} b={{ x: W - 30, y: compact ? 40 : 60 }} bend={-0.18} t={call2} clock={clock} grey dash />
        </g>
      )}

      {/* ---------------- names ---------------- */}
      <g fontSize={F} fontWeight="500" textAnchor="middle" fill={tone(72)} stroke={PAGE} strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
        {step >= 2 && <Name W={W} at={{ x: tower.x, y: tower.y - 16 }} o={phase(P(2), 0.3, 0.5) * (1 - phase(P(withT ? 3 : 5), 0, 0.3))} text="Cell tower" />}
        {withT ? (
          <>
            <Name W={W} at={{ x: houseTop.x, y: houseTop.y - 19 - F }} o={famShown * (1 - away)} text="Family member" tick={lFam >= 1} />
            <Name W={W} at={{ x: houseTop.x, y: houseTop.y - 14 }} o={famNoteO * (1 - away)} text={famNote} />
            {away > 0 && (
              <g textAnchor="start" opacity={away * famShown}>
                <text x={bx + 30} y={by - 15}>
                  {lFam >= 1 && <tspan fill={OK}>✓ </tspan>}Family member
                </text>
                <text x={bx + 30} y={by - 11 + F} fill={ORANGE} opacity={famNoteO}>
                  {famNote}
                </text>
              </g>
            )}
            <Name W={W} at={{ x: Math.min(ambTop.x, W - 125), y: lerp(cap, sky.y + (compact ? 64 : 58), lin(ambTop.x, W - 10, W + 60)) }} o={phase(P(3), 0.1, 0.26)} text={transfer >= 1 ? "Victim on board" : ambTop.x > W + 25 ? "Ambulance ›" : "Ambulance"} tick={lAmb >= 1} />
            <Name W={W} at={{ x: cabTop.x, y: cap }} o={phase(P(3), 0.8, 0.88)} text={closed > 0.5 ? "Cab: link closed" : "Cab driver"} tick={lCab >= 1 && closed <= 0.5} />
            <Name W={W} at={{ x: S(L.decl, 0).x, y: cap }} o={declined * (1 - phase(P(4), 0, 0.2))} text="Declined" />
            <Name W={W} at={{ x: hospTop.x, y: hospTop.y - 14 }} o={phase(P(3), 0.1, 0.26)} text={lHosp >= 1 ? "Record received" : "Hospital"} tick={lHosp >= 1} />
          </>
        ) : (
          <>
            <Name W={W} at={{ x: sky.x, y: sky.y + 62 }} o={clockO} text="Time passing" />
            <Name W={W} at={{ x: S(walkerX, 0).x, y: cap }} o={phase(P(3), 0.62, 0.8) * (1 - phase(P(5), 0, 0.2))} text="Passer-by" />
            <Name W={W} at={{ x: ambTop.x, y: cap }} o={phase(P(5), 0.05, 0.25)} text="Ambulance" />
            <Name W={W} at={{ x: cabTop.x, y: cap }} o={phase(P(5), 0.2, 0.4) * (1 - phase(P(6), 0, 0.2))} text="Never asked" />
            <Name W={W} at={{ x: houseTop.x, y: houseTop.y - 14 }} o={phase(P(5), 0.2, 0.4) * (1 - phase(P(6), 0, 0.2))} text="Family: not told" />
            {/* on a phone the home is out of this view, so the same small home stands in for it, unlit */}
            {houseTop.x < 40 && (
              <g opacity={phase(P(5), 0.2, 0.4) * (1 - phase(P(6), 0, 0.2))}>
                <HomeBadge x={bx} y={by} o={1} />
                <text x={bx + 30} y={by - 6} textAnchor="start">
                  Family: not told
                </text>
              </g>
            )}
            <Name W={W} at={{ x: hospTop.x, y: hospTop.y - 14 }} o={phase(P(6), 0.4, 0.6)} text="No record ahead" />
          </>
        )}
      </g>

      </g>

      {/* one sourced line, and one plain sentence: what is happening right now */}
      {info && (
        <text x={W / 2} y={H - (compact ? 44 : 56)} textAnchor="middle" fontSize={compact ? 19 : 20} fontWeight="600" fill={withT ? ORANGE : RED} opacity={phase(p, 0.3, 0.6)}>
          {info}
        </text>
      )}
      <text x={W / 2} y={H - (compact ? 16 : 24)} textAnchor="middle" fontSize={compact ? 22 : 23} fontWeight="600" fill={soft(88)}>
        {note}
      </text>
    </svg>
  );
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

// ---------------------------------------------------------------------------------------
// pieces
// ---------------------------------------------------------------------------------------

function Skyline({ cam, W, GY, zs, o }: { cam: Cam; W: number; GY: number; zs: number; o: number }) {
  const x0 = cam.x * 0.12; // the far layer moves an eighth as fast as the road
  const half = W / 2 / zs;
  return (
    <g transform={`translate(${(W / 2 - x0 * zs).toFixed(2)} ${GY}) scale(${zs.toFixed(4)})`} fill={soft(4.5)} opacity={o}>
      {range(Math.floor((x0 - half) / SKY_SPAN), Math.floor((x0 + half) / SKY_SPAN)).map((r) => SKYLINE.map(([x, w, h]) => <rect key={`${r}-${x}`} x={x + r * SKY_SPAN} y={-h} width={w} height={h} />))}
    </g>
  );
}

const TREES: [number, number, number][] = [[70, 42, 100], [300, 30, 74], [520, 50, 118], [760, 34, 82]];
const TREE_SPAN = 940;
function Trees({ cam, W, GY, zs, o }: { cam: Cam; W: number; GY: number; zs: number; o: number }) {
  const x0 = cam.x * 0.4; // slower than the road, quicker than the skyline
  const half = W / 2 / zs;
  return (
    <g transform={`translate(${(W / 2 - x0 * zs).toFixed(2)} ${GY}) scale(${zs.toFixed(4)})`} fill={soft(5)} opacity={o}>
      {range(Math.floor((x0 - half) / TREE_SPAN) - 1, Math.floor((x0 + half) / TREE_SPAN)).map((r) =>
        TREES.map(([x, rad, h]) => (
          <g key={`${r}-${x}`}>
            <rect x={x + r * TREE_SPAN - 3} y={-(h - rad)} width="6" height={h - rad} />
            <circle cx={x + r * TREE_SPAN} cy={-h} r={rad} />
          </g>
        )),
      )}
    </g>
  );
}

/** A name set in the drawing, with a tick once that person has the link. */
function Name({ at, o, text, tick, W }: { at: { x: number; y: number }; o: number; text: string; tick?: boolean; W: number }) {
  // a name fades as it nears the edge of the picture, so it is never cut in half
  const edge = Math.max(0, Math.min(1, (at.x - 50) / 50, (W - 50 - at.x) / 50));
  if (o * edge <= 0.01) return null;
  return (
    <text x={at.x} y={at.y + 8 * (1 - Math.min(1, o))} opacity={o * edge}>
      {tick && <tspan fill={OK}>✓ </tspan>}
      {text}
    </text>
  );
}

/** A signal: a fine curve drawn from a to b, then a mark that keeps travelling along it. */
function Arc({ a, b, bend, t, clock, o = 1, grey, dash }: { a: { x: number; y: number }; b: { x: number; y: number }; bend: number; t: number; clock: number; o?: number; grey?: boolean; dash?: boolean }) {
  if (t <= 0 || o <= 0) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const cx = (a.x + b.x) / 2 + dy * bend;
  const cy = (a.y + b.y) / 2 - Math.abs(dx) * Math.abs(bend) - 20;
  const at = (u: number) => ({ x: (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * cx + u * u * b.x, y: (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * cy + u * u * b.y });
  const col = grey ? soft(45) : ORANGE;
  const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  const head = at(t);
  const u = (clock / 2200) % 1;
  const live = Math.sin(Math.PI * u);
  const got = lin(u, 0, 0.3);
  return (
    <g opacity={o}>
      {dash ? (
        // a dashed line cannot also be drawn by its dash, so it fades in
        <path d={d} fill="none" stroke={col} strokeWidth="2" strokeDasharray="7 7" strokeLinecap="round" opacity={t} />
      ) : (
        <path d={d} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - t} />
      )}
      {t < 1 ? (
        <circle cx={head.x} cy={head.y} r="4.5" fill={col} />
      ) : (
        !dash &&
        [3, 2, 1, 0].map((i) => {
          const q = at(Math.max(0, u - i * 0.016));
          return <circle key={i} cx={q.x.toFixed(1)} cy={q.y.toFixed(1)} r={4 - i * 0.7} fill={col} opacity={(live * (1 - i / 4)).toFixed(3)} />;
        })
      )}
      {t >= 1 && !dash && got < 1 && <circle cx={b.x} cy={b.y} r={(4 + 11 * got).toFixed(1)} fill="none" stroke={col} strokeWidth="1.5" opacity={(0.7 * (1 - got)).toFixed(3)} />}
      {t >= 1 && <circle cx={b.x} cy={b.y} r="4" fill={PAGE} stroke={col} strokeWidth="2" />}
    </g>
  );
}

/** A small home pinned in the picture while the real one is out of view; its window is lit when the family has the link. */
function HomeBadge({ x, y, o, lit }: { x: number; y: number; o: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={o} stroke="none">
      <path d="M-20 0 V-13 L0 -26 L20 -13 V0 Z" fill={tone(13)} />
      <path d="M-24 -11 L0 -27 L24 -11" stroke={tone(34)} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-14" y="-12" width="9" height="8" rx="1.5" fill={lit ? AMBER : PAGE} />
      <rect x="3" y="-11" width="9" height="11" fill={tone(26)} />
    </g>
  );
}

function Pin({ at, o, land }: { at: { x: number; y: number }; o: number; land: number }) {
  const sq = Math.sin(Math.PI * land);
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`} opacity={o}>
      {land > 0 && land < 1 && <ellipse rx={(6 + 30 * land).toFixed(1)} ry={((6 + 30 * land) * 0.3).toFixed(1)} fill="none" stroke={ORANGE} strokeWidth="1.6" opacity={(1 - land).toFixed(3)} />}
      <g transform={`scale(${(1 + 0.1 * sq).toFixed(3)} ${(1 - 0.14 * sq).toFixed(3)})`}>
        <path d="M0 0 C-14 -18 -17 -26 -17 -33 A17 17 0 1 1 17 -33 C17 -26 14 -18 0 0 Z" fill={ORANGE} stroke={PAGE} strokeWidth="2.5" />
        <circle cy="-33" r="6" fill={PAGE} />
      </g>
    </g>
  );
}

function Cloud({ at, o, lit, F }: { at: { x: number; y: number }; o: number; lit: number; F: number }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`} opacity={o}>
      <path
        d="M-48 26 C-68 26 -74 4 -56 -4 C-58 -24 -34 -34 -22 -22 C-12 -42 22 -42 28 -18 C50 -24 68 -2 54 14 C60 22 54 26 46 26 Z"
        fill={PAGE}
        stroke={ORANGE}
        strokeWidth={2 + lit}
        strokeLinejoin="round"
      />
      <text y="9" textAnchor="middle" fontSize={F * 0.86} fontWeight="700" letterSpacing="1.5" fill={INK}>
        TRATA
      </text>
    </g>
  );
}

function Clock({ at, o, clock }: { at: { x: number; y: number }; o: number; clock: number }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`} opacity={o} stroke={tone(70)} strokeLinecap="round" fill="none">
      <circle r="30" fill={PAGE} strokeWidth="2.5" />
      <line y2="-20" strokeWidth="2.5" transform={`rotate(${(clock / 22) % 360})`} />
      <line y2="-13" strokeWidth="3" transform={`rotate(${(clock / 260) % 360})`} />
      <circle r="2.5" fill={tone(70)} stroke="none" />
    </g>
  );
}

// the cells of a hexagon grid out to ring 2, as [q, r, ring] (pointy-top, axial)
const CELLS: [number, number, number][] = [];
for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) CELLS.push([q, r, Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))]);

/**
 * The hexagon-ring search, lying flat on the ground around x: the cell of the crash, then the
 * six cells of ring 1, then the twelve of ring 2. The cell of the cab that declines goes grey;
 * the cell of the cab that is found fills. (The owner could not make out the earlier thin ovals.)
 */
function Honey({ x, R, r1, r2, bad, found, z, o }: { x: number; R: number; r1: number; r2: number; bad: number; found: number; z: number; o: number }) {
  const Q = 0.22; // how flat the ground is seen
  const sw = 1.7 / z;
  let n1 = 0;
  let n2 = 0;
  return (
    <g opacity={o} strokeLinejoin="round">
      {CELLS.map(([q, r, ring]) => {
        const i = ring === 1 ? n1++ : ring === 2 ? n2++ : 0;
        const t = ring === 0 ? phase(r1, 0, 0.3) : ring === 1 ? phase(r1, 0.2 + i * 0.08, 0.6 + i * 0.08) : phase(r2, i * 0.05, 0.45 + i * 0.05);
        if (t <= 0) return null;
        const cx = x + R * Math.sqrt(3) * (q + r / 2);
        const cy = 1.5 * R * r;
        const g = R * (0.8 + 0.2 * backOut(t));
        const pts = [0, 1, 2, 3, 4, 5].map((k) => {
          const a = ((30 + 60 * k) * Math.PI) / 180;
          return `${(cx + g * Math.cos(a)).toFixed(1)},${(30 + (cy + g * Math.sin(a)) * Q).toFixed(1)}`;
        });
        const no = q === 1 && r === 0 ? bad : 0; // the cab here declines
        const yes = q === -2 && r === 0 ? found : 0; // the cab here is the one
        return (
          <polygon
            key={`${q},${r}`}
            points={pts.join(" ")}
            fill={no > 0.5 ? soft(10) : ORANGE}
            fillOpacity={no > 0.5 ? 1 : ring === 0 ? 0.16 : 0.05 + 0.2 * yes}
            stroke={no > 0.5 ? soft(45) : ORANGE}
            strokeWidth={sw * (1 + 0.6 * yes)}
            opacity={t * (ring === 2 ? 0.8 : 1)}
          />
        );
      })}
    </g>
  );
}

/** A wheel: tyre, an alloy rim with five split spokes that turn, a brake disc, a hub. */
export function Wheel({ cx, cy, r, spin, grey, moto }: { cx: number; cy: number; r: number; spin: number; grey?: boolean; moto?: boolean }) {
  const ink = grey ? tone(55) : INK;
  const rim = r * (moto ? 0.74 : 0.66);
  const at = (rad: number, deg: number) => `${(rad * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(rad * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} fill={ink} />
      <circle r={r * 0.87} fill="none" stroke={PAGE} strokeOpacity="0.16" strokeWidth={r * 0.035} />
      <circle r={rim} fill={PAGE} />
      <circle r={rim} fill="none" stroke={ink} strokeOpacity="0.4" strokeWidth={r * 0.05} />
      <circle r={r * 0.36} fill="none" stroke={ink} strokeOpacity="0.28" strokeWidth={r * 0.11} />
      <g transform={`rotate(${spin.toFixed(1)})`} stroke={ink} strokeWidth={r * (moto ? 0.06 : 0.075)} strokeLinecap="round" fill="none">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={`M${at(rim * 0.94, a - 11)} L${at(r * 0.13, a)} L${at(rim * 0.94, a + 11)}`} />
        ))}
      </g>
      <circle r={r * 0.18} fill={ink} />
      <circle r={r * 0.065} fill={PAGE} />
    </g>
  );
}

// pieces broken off in the crash: [how far, how high, width, height, turns, kind]; kind 1 is lamp glass, 2 is window glass
const BITS: [number, number, number, number, number, number][] = [
  [150, 70, 16, 7, 220, 0], [240, 110, 10, 10, 400, 1], [90, 40, 22, 5, -160, 0], [310, 60, 8, 6, 520, 0],
  [-70, 50, 12, 6, -300, 0], [200, 30, 7, 7, 260, 2], [380, 90, 9, 5, 640, 0], [40, 90, 6, 6, 300, 2],
  [120, 130, 30, 9, 150, 0], [270, 80, 24, 6, -420, 0], [450, 120, 12, 7, 700, 0], [-140, 70, 18, 6, 380, 0],
  [340, 40, 9, 9, -260, 2], [70, 60, 9, 8, 440, 1], [520, 70, 7, 5, 800, 0], [170, 150, 10, 10, -500, 2],
];
function Debris({ x, h, t }: { x: number; h: number; t: number }) {
  if (t <= 0) return null;
  const e = 1 - Math.pow(1 - Math.min(1, t / 0.7), 3); // thrown fast, landing on the road
  const again = hop((t - 0.7) / 0.3); // and bouncing once more
  return (
    <g opacity={Math.min(1, t * 8).toFixed(3)}>
      {BITS.map(([dx, up, w, ht, rot, kind], i) => (
        <polygon
          key={i}
          points={`${-w / 2},${ht / 2} ${w / 2},${ht / 3} ${w / 4},${-ht / 2}`}
          transform={`translate(${(x + dx * (e + 0.07 * lin(t, 0.7, 1))).toFixed(1)} ${(-lerp(h, 3, e * e) - up * Math.sin(Math.PI * e) - up * 0.16 * again).toFixed(1)}) rotate(${(rot * (e + 0.1 * lin(t, 0.7, 1))).toFixed(1)})`}
          fill={kind === 1 ? "#ffe2a6" : kind === 2 ? PAGE : tone(70)}
          stroke={kind === 2 ? tone(60) : "none"}
          strokeWidth="1.2"
        />
      ))}
    </g>
  );
}

// a sensor point: the one orange, with a ring that spreads once the crash is felt
function Dot({ x, y, pulse }: { x: number; y: number; pulse: number }) {
  return (
    <g>
      {pulse > 0 && <circle cx={x} cy={y} r={6 + pulse * 16} fill="none" stroke={ORANGE} strokeWidth="2" opacity={1 - pulse} />}
      <circle cx={x} cy={y} r="6" fill={ORANGE} stroke={PAGE} strokeWidth="2" />
    </g>
  );
}

// the struck sensor tells the box: one line drawn from the point of impact to the box
function Wire({ d, feel }: { d: string; feel: number }) {
  if (feel <= 0) return null;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={PAGE} strokeWidth="5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - feel} />
      <path d={d} stroke={ORANGE} strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - feel} />
    </g>
  );
}
function BoxGlow({ x, y, feel }: { x: number; y: number; feel: number }) {
  const k = phase(feel, 0.8, 1);
  return k > 0 ? <rect x={x - 21} y={y - 14} width="42" height="28" rx="8" fill="none" stroke={ORANGE} strokeWidth="2" opacity={0.7 * k} /> : null;
}

/**
 * A car from the side, 440 x 130, standing on y = 130 and facing right. One solid shape with
 * tinted glass, a light along the shoulder and alloy wheels. `hero` is the crashed car (with a
 * driver and, with TRATA, the box and sensor points); `cab` adds a roof sign and a belt line.
 */
export function CarBody({ spin, hero, cab, grey, withT, pulse = 0, feel = 0, broken = 0 }: { spin: number; hero?: boolean; cab?: boolean; grey?: boolean; withT?: boolean; pulse?: number; feel?: number; broken?: number }) {
  const ink = grey ? tone(55) : INK;
  return (
    <g>
      {cab && <rect x="196" y="15" width="44" height="14" rx="4" fill={grey ? tone(40) : AMBER} />}
      {/* the body: a fastback with a short tail, a long bonnet and arches cut round the wheels */}
      <path
        fill={ink}
        d="M18 106 C14 98 15 88 20 80 L34 68 C40 63 50 61 62 60 C90 42 120 30 156 27 L238 26 C264 27 288 35 310 48 L336 64 C368 66 398 72 414 80 C424 85 429 92 429 100 L428 107 C428 110 425 112 421 112 L365.7 112 A33 33 0 1 0 304.3 112 L135.7 112 A33 33 0 1 0 74.3 112 L24 112 C20 112 18 110 18 106 Z"
      />
      {/* glass: rear and front side windows, a pillar between them */}
      <path fill="url(#rw-glass)" d="M100 62 C114 46 134 36 158 33 L194 33 L194 62 Z" />
      <path fill="url(#rw-glass)" d="M202 33 L238 33 C260 34 280 40 298 50 L318 62 L202 62 Z" />
      {/* someone at the wheel */}
      {(hero || cab) && (
        <g fill={ink} opacity="0.85">
          <circle cx="252" cy="50" r="9.5" />
          <path d="M237 62 C239 56 265 56 268 62 Z" />
        </g>
      )}
      {/* the door mirror */}
      <ellipse cx="313" cy="61" rx="9" ry="5.5" fill={ink} />
      {/* a light along the shoulder, the door lines, the handles, the sill, the lower grille */}
      <path d="M30 76 C120 70 250 68 340 70 C376 72 404 78 420 88" stroke={PAGE} strokeOpacity="0.22" strokeWidth="1.6" fill="none" />
      <path stroke={PAGE} strokeWidth="1.4" fill="none" d="M198 64 V108 M294 66 C298 80 298 96 296 110 M146 64 C142 78 142 96 146 110" opacity="0.38" />
      <rect x="206" y="73" width="16" height="3.4" rx="1.7" fill={PAGE} opacity="0.55" />
      <rect x="154" y="73" width="16" height="3.4" rx="1.7" fill={PAGE} opacity="0.55" />
      <path d="M146 106 L294 106" stroke={PAGE} strokeOpacity="0.18" strokeWidth="2" />
      <path d="M408 103 L426 103" stroke={PAGE} strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
      {cab && <path d="M148 88 L292 87" stroke={grey ? tone(40) : AMBER} strokeWidth="5" strokeLinecap="round" />}
      {/* lamps */}
      <path fill="#ffe2a6" d="M400 77 C411 79 421 84 426 91 L409 90 C405 86 402 82 400 77 Z" opacity={(grey ? 0.5 : 1) * (1 - 0.85 * broken)} />
      {/* the crash: the bonnet buckles up, the nose is torn, the screen cracks, the bumper hangs */}
      {broken > 0 && (
        <g>
          <path d="M336 64 C368 66 398 72 414 80 L409 86 C392 78 364 72 337 70 Z" fill={ink} transform={`rotate(${(-19 * broken).toFixed(2)} 336 66)`} />
          <path d="M432 78 L408 86 L420 92 L402 98 L416 104 L404 109 L432 111 Z" fill={PAGE} opacity={broken.toFixed(3)} />
          {/* the screen shatters, the side glass cracks, the airbag fills the window */}
          <path d="M270 44 L262 36 M270 44 L258 48 M270 44 L266 58 M230 40 L222 50 M230 40 L240 46 M300 52 L312 50 M286 56 L280 60" stroke={ink} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity={broken.toFixed(3)} />
          <circle cx="274" cy="52" r={(12 * broken).toFixed(1)} fill={PAGE} stroke={ink} strokeWidth="1.5" />
          {/* a dent pressed into the front wing */}
          <path d="M372 78 C384 84 392 92 394 102" stroke={PAGE} strokeOpacity="0.5" strokeWidth="2" fill="none" strokeLinecap="round" opacity={broken.toFixed(3)} />
          <path d="M300 52 L288 44 M300 52 L286 56 M300 52 L296 40 M300 52 L308 58 M292 47 L284 50" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity={broken.toFixed(3)} />
          <path d="M398 104 L430 106 L428 113 L400 112 Z" fill={ink} transform={`rotate(${(34 * broken).toFixed(2)} 398 108)`} />
        </g>
      )}
      <path fill={RED} d="M20 81 L33 69 C36 70 38 71 39 73 L27 86 C23 86 20 84 20 81 Z" opacity={grey ? 0.5 : 1} />
      <Wheel cx={105} cy={100} r={30} spin={spin} grey={grey} />
      {/* the front wheel is driven back into its arch */}
      <g transform={`translate(${(-9 * broken).toFixed(2)} ${(3 * broken).toFixed(2)}) translate(335 100) scale(${(1 - 0.1 * broken).toFixed(3)} 1) translate(-335 -100)`}>
        <Wheel cx={335} cy={100} r={30} spin={spin} grey={grey} />
      </g>
      {/* sensor points at the vehicle's pain points, and the box (with TRATA only) */}
      {hero && withT && (
        <>
          <Wire d="M420 98 C392 66 300 70 262 88" feel={feel} />
          <rect x="236" y="84" width="30" height="16" rx="4" fill={ORANGE} stroke={PAGE} strokeWidth="2" />
          <BoxGlow x={251} y={92} feel={feel} />
          <Dot x={420} y={98} pulse={pulse} />
          <Dot x={24} y={100} pulse={pulse} />
          <Dot x={170} y={92} pulse={pulse} />
          <Dot x={330} y={76} pulse={pulse} />
        </>
      )}
    </g>
  );
}

/** A motorcycle and its rider from the side, 300 x 170, standing on y = 170 and facing right. */
export function Bike({ spin, withT, pulse, seated, feel, broken }: { spin: number; withT: boolean; pulse: number; seated: number; feel: number; broken: number }) {
  return (
    <g>
      <Wheel cx={62} cy={134} r={36} spin={spin} moto />
      {/* the crash buckles the front wheel and bends the guard and the bars; the lamp and the mirror are lost */}
      <g transform={`translate(238 134) rotate(${(-17 * broken).toFixed(2)}) scale(${(1 - 0.3 * broken).toFixed(3)} 1) translate(-238 -134)`}>
        <Wheel cx={238} cy={134} r={36} spin={spin} moto />
      </g>
      {/* over the wheels: swingarm, rear shock, both guards, the fork and its lower leg */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M134 122 L62 134" stroke={INK} strokeWidth="7" />
        <path d="M102 88 L78 124" stroke={tone(50)} strokeWidth="4.5" />
        <path d="M28.4 110.5 A41 41 0 0 1 76 95.5" stroke={INK} strokeWidth="5" />
        <path d="M203.6 110 A42 42 0 0 1 274.4 113" stroke={INK} strokeWidth="6" transform={`rotate(${(-30 * broken).toFixed(2)} 238 134)`} />
        <path d="M205 64 L238 134" stroke={INK} strokeWidth="6" />
        <path d="M225 107 L238 134" stroke={tone(45)} strokeWidth="10" />
        {/* the frame under the tank and the seat */}
        <path d="M204 70 L188 112 M112 96 L136 116" stroke={INK} strokeWidth="6" />
      </g>
      {/* the engine: a finned cylinder on a round case */}
      <path d="M150 92 L188 92 L183 116 L146 116 Z" fill={tone(52)} />
      <path d="M150 98 H186 M149 104 H185 M148 110 H184" stroke={PAGE} strokeOpacity="0.4" strokeWidth="2" />
      <path d="M132 112 L190 112 C197 122 191 136 177 138 L138 138 C125 136 124 122 132 112 Z" fill={INK} />
      <circle cx="160" cy="125" r="9" fill={tone(45)} />
      <circle cx="160" cy="125" r="3" fill={INK} />
      {/* the exhaust: a pipe out of the engine into a long silencer */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M176 132 C156 142 130 136 104 124" stroke={tone(45)} strokeWidth="7" />
        <path d="M100 122 L42 107" stroke={tone(36)} strokeWidth="14" />
        <path d="M96 117.5 L46 104.5" stroke={PAGE} strokeOpacity="0.4" strokeWidth="2" />
      </g>
      {/* the tail, the seat and the tank */}
      <path fill={INK} d="M24 80 C40 74 70 70 100 70 L150 72 L152 92 L112 100 L52 94 C40 92 30 88 24 80 Z" />
      <path fill={tone(66)} d="M70 69 C92 60 128 62 152 71 L150 78 L74 77 Z" />
      <path fill={INK} d="M146 76 C150 56 172 44 194 48 C208 51 215 62 211 76 C207 86 197 92 184 94 L150 93 Z" />
      <path d="M156 69 C164 57 180 51 196 56" stroke={PAGE} strokeOpacity="0.32" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* the bars and a mirror, the small screen, the headlamp and the tail lamp */}
      <g stroke={INK} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`rotate(${(32 * broken).toFixed(2)} 204 62)`}>
        <path d="M204 62 L200 51 L215 46" strokeWidth="5" />
        <path d="M210 47 L213 37" strokeWidth="2.5" opacity={(1 - broken).toFixed(3)} />
        <ellipse cx="214.5" cy="33.5" rx="6" ry="4.5" fill={INK} stroke="none" opacity={(1 - broken).toFixed(3)} />
      </g>
      <path d="M211 58 L222 45 L226.5 47 L219 60 Z" fill={tone(50)} />
      <ellipse cx="221" cy="69" rx="12" ry="14" fill={INK} />
      <path fill="#ffe2a6" d="M226 58 C234 62 235 77 226 81 Z" opacity={(1 - 0.85 * broken).toFixed(3)} />
      {/* the tank is scraped and dented, the seat is knocked loose */}
      {broken > 0 && (
        <g opacity={broken.toFixed(3)} fill="none" strokeLinecap="round">
          <path d="M160 62 L182 56 M164 70 L192 62 M172 78 L196 72" stroke={PAGE} strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M196 60 C190 66 190 74 198 80" stroke={PAGE} strokeOpacity="0.6" strokeWidth="2" />
          <path d="M70 64 L118 58" stroke={tone(66)} strokeWidth="6" />
        </g>
      )}
      {broken > 0 && <path d="M212 62 L222 68 L214 72 L224 78" stroke={PAGE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={broken.toFixed(3)} />}
      <rect x="21" y="78" width="9" height="7" rx="2" fill={RED} />
      {/* the rider, until the crash throws them clear */}
      {seated > 0.02 && (
        <g opacity={seated}>
          {/* leg and boot */}
          <path d="M120 76 L160 94 L148 126" stroke={tone(58)} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M138 130 h22" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          {/* jacket */}
          <path d="M102 76 C104 52 124 28 152 21 C163 18 174 23 176 32 C172 47 158 62 148 80 Z" fill={tone(74)} />
          {/* arm and glove */}
          <path d="M164 34 L184 54 L204 52" stroke={tone(66)} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="206" cy="52" r="5.5" fill={INK} />
          {/* helmet and visor */}
          <circle cx="180" cy="15" r="15.5" fill={INK} />
          <path d="M186 8 C193 10 197 15 197 21 L187 21 Z" fill={PAGE} opacity="0.8" />
        </g>
      )}
      {/* the TRATA box under the tail (with TRATA only) */}
      {withT && (
        <>
          <Wire d="M238 96 C216 78 182 71 150 73 S104 78 88 82" feel={feel} />
          <rect x="60" y="76" width="30" height="14" rx="4" fill={ORANGE} stroke={PAGE} strokeWidth="2" />
          <BoxGlow x={75} y={83} feel={feel} />
          <Dot x={238} y={96} pulse={pulse} />
        </>
      )}
    </g>
  );
}

/** The rider on the road: drawn lying to the right of (0, 0), which is on the ground. */
function RiderDown() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M-2 -12 L-44 -10 L-76 -8" stroke={tone(58)} strokeWidth="14" />
      <path d="M0 -15 L56 -15" stroke={tone(74)} strokeWidth="26" />
      <path d="M40 -16 L62 -6 L84 -5" stroke={tone(66)} strokeWidth="10" />
      <circle cx="80" cy="-19" r="15.5" fill={INK} />
    </g>
  );
}

/** An ambulance from the side, 480 x 170, standing on y = 170 and facing right. */
export function Ambulance({ spin, beacon }: { spin: number; beacon: number }) {
  const body = tone(6);
  return (
    <g>
      {/* the light on the roof */}
      <rect x="300" y="26" width="34" height="14" rx="5" fill={tone(40)} />
      {beacon >= 0 && (
        <>
          <rect x="300" y="26" width="34" height="14" rx="5" fill={RED} opacity={(0.25 + 0.75 * beacon).toFixed(3)} />
          <circle cx="317" cy="33" r={(22 + 8 * beacon).toFixed(1)} fill={RED} opacity={(0.2 * beacon).toFixed(3)} />
        </>
      )}
      <path
        d="M12 150 L12 58 C12 46 22 38 34 38 L334 38 C356 38 376 50 394 72 L444 96 C460 102 468 112 468 126 L468 150 L426 150 A40 40 0 0 0 346 150 L150 150 A40 40 0 0 0 70 150 Z"
        fill={body}
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* cab glass, the stripe and the cross */}
      <path d="M344 52 L370 54 C384 62 394 74 400 86 L344 86 Z" fill={INK} opacity="0.85" />
      <rect x="14" y="104" width="318" height="12" fill={RED} />
      <path d="M176 52 h22 v15 h15 v22 h-15 v15 h-22 v-15 h-15 v-22 h15 Z" fill={RED} stroke={body} strokeWidth="3" />
      <path d="M332 44 V148" stroke={INK} strokeOpacity="0.25" strokeWidth="2" />
      <path fill="#ffe2a6" d="M452 104 C460 107 465 113 466 120 L452 120 Z" />
      <Wheel cx={110} cy={138} r={32} spin={spin} />
      <Wheel cx={386} cy={138} r={32} spin={spin} />
    </g>
  );
}

/** A cell tower standing at x, 420 high. */
function Tower({ x, live }: { x: number; live: number }) {
  return (
    <g transform={`translate(${x} 0)`} stroke={tone(34)} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-46 0 L-6 -410 M46 0 L6 -410" />
      <path d="M-40 -60 L33 -130 M40 -60 L-33 -130 M-33 -130 L26 -205 M33 -130 L-26 -205 M-26 -205 L19 -285 M26 -205 L-19 -285 M-19 -285 L13 -350 M19 -285 L-13 -350" strokeWidth="2.5" />
      <path d="M0 -410 V-440" />
      <circle cy="-420" r="9" fill={live > 0 ? ORANGE : tone(34)} stroke={PAGE} strokeWidth="3" />
    </g>
  );
}

/** A home, 260 wide; its window lights when the family has the link. */
function House({ x, lit }: { x: number; lit: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-130 0 V-150 L0 -240 L130 -150 V0 Z" fill={tone(13)} />
      <path d="M-150 -140 L0 -244 L150 -140" stroke={tone(34)} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-28" y="-84" width="56" height="84" fill={tone(26)} />
      <rect x="-96" y="-124" width="50" height="50" rx="4" fill={lit > 0 ? AMBER : PAGE} opacity={lit > 0 ? 0.5 + 0.5 * lit : 0.8} />
      <rect x="46" y="-124" width="50" height="50" rx="4" fill={PAGE} opacity="0.8" />
    </g>
  );
}

/** A hospital, 420 wide and 380 high, with its sign. */
function Hospital({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="-210" y="-380" width="420" height="380" fill={tone(13)} />
      <rect x="-210" y="-380" width="420" height="10" fill={tone(34)} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((k) => <rect key={`${r}-${k}`} x={-176 + k * 74} y={-340 + r * 82} width="48" height="52" rx="3" fill={PAGE} opacity={r === 0 && k === 2 ? 0 : 0.75} />))}
      {/* the sign */}
      <rect x="-34" y="-348" width="68" height="68" rx="8" fill={PAGE} stroke={tone(34)} strokeWidth="3" />
      <path d="M-9 -340 h18 v17 h17 v18 h-17 v17 h-18 v-17 h-17 v-18 h17 Z" fill={RED} />
      {/* the entrance */}
      <rect x="-70" y="-96" width="140" height="96" fill={tone(26)} />
      <rect x="-96" y="-108" width="192" height="14" rx="4" fill={tone(40)} />
    </g>
  );
}

/** Someone on foot, standing on (0, 0), about 170 high, facing left (toward the crash). */
function Walker({ stride, calling, clock }: { stride: number; calling: number; clock: number }) {
  const s = Math.sin(stride) * 22;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M0 -78 L${-s} 0`} stroke={tone(50)} strokeWidth="13" />
      <path d={`M0 -78 L${s} 0`} stroke={tone(58)} strokeWidth="13" />
      <path d="M0 -84 L-3 -136" stroke={tone(70)} strokeWidth="26" />
      {/* the arm: at the side, or raised with a phone */}
      <path d={calling > 0.5 ? "M-4 -132 L-22 -112 L-14 -146" : `M-4 -132 L${-8 + s * 0.4} -86`} stroke={tone(62)} strokeWidth="10" />
      <circle cx="-5" cy="-158" r="14" fill={tone(78)} />
      {calling > 0 && (
        <g stroke={soft(50)} strokeWidth="2.5" opacity={calling}>
          {[0, 1].map((i) => {
            const o = (clock / 1500 + i / 2) % 1;
            return <path key={i} d={`M${-26 - o * 22} ${-170 - o * 6} q${-8 - o * 6} 14 0 28`} opacity={1 - o} />;
          })}
        </g>
      )}
    </g>
  );
}
