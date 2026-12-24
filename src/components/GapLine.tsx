"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gaps } from "@/data/site";
import { Ambulance, Bike, CarBody, Wheel, tone } from "./RoadWorld";

/*
  Problem: the way from the crash to care, as an Indian road. Quiet traffic goes by on the site's
  one road (the silhouettes of How it works, with an auto-rickshaw, a state bus and a goods truck),
  and the seven gaps are the kilometre stones along its verge. Traffic keeps left: the near lane
  goes left, stop and go, with an ambulance caught in it on its way to the crash; the far lane is
  faint and steady. On phones the road stays on top and the stones run down the page.
  Two versions were turned down: a black road with coloured badges (clip art), and one thin broken
  line ("just a normal line"). A paler one-lane version with slim stones was tried after this one and the owner
  preferred this, but with the slim stones, which are the ones used here. Keep it an Indian road, and keep it quiet. Styles: .gapline.
*/
const INK = "var(--fg)";
const PAGE = "var(--page)";
const still = { spin: 0, pulse: 0, feel: 0, broken: 0 };

// All vehicles face right and stand on y = 170, about 124 units to a metre.
function Auto() {
  return (
    <g>
      <path d="M204 -36 L244 -36 L282 48 L212 48 Z" fill={tone(12)} />
      {/* a passenger and the driver */}
      <path d="M58 96 C56 50 66 26 84 26 S112 50 112 96 Z M154 104 C152 58 160 30 178 30 C192 30 198 42 202 58 L238 60 L238 70 L196 72 L200 104 Z" fill={tone(62)} />
      <circle cx="86" cy="6" r="15" fill={tone(62)} />
      <circle cx="182" cy="10" r="15" fill={tone(62)} />
      {/* the canvas hood, the post and the windscreen frame */}
      <path d="M14 70 V-18 C14 -46 32 -62 60 -62 L206 -60 C228 -59 240 -50 250 -32 L62 -34 C50 -34 45 -28 45 -16 V70 Z" fill={tone(44)} />
      <path d="M134 -34 V74 M245 -34 L285 50" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M14 64 H118 C130 64 134 71 134 82 V106 H204 L213 46 H284 C305 57 319 84 321 110 L304 118 A32 32 0 0 0 262 134 L258 140 H106 A37 37 0 0 0 34 138 L14 134 Z" fill={INK} />
      <path d="M22 84 H124" stroke={PAGE} strokeOpacity="0.45" strokeWidth="5" />
      <path d="M306 74 C314 80 317 90 317 98 L304 98 Z" fill="#ffe2a6" />
      <Wheel cx={70} cy={143} r={27} spin={0} />
      <Wheel cx={288} cy={143} r={27} spin={0} />
    </g>
  );
}

function Bus() {
  return (
    <g>
      <path d="M60 -186 H620 M90 -186 V-202 H600 V-186 M260 -202 V-186 M430 -202 V-186" stroke={tone(50)} strokeWidth="5" fill="none" />
      <path d="M12 132 V-150 C12 -174 24 -186 46 -186 H792 C820 -186 832 -172 838 -146 L856 -10 V132 Z" fill={tone(80)} />
      {/* open windows with their bars */}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${38 + i * 104} -146)`}>
          <rect width="90" height="88" rx="7" fill={tone(12)} />
          {i % 2 === 0 && <path d="M28 88 C28 62 34 56 45 56 S62 62 62 88 Z M45 53 a12 12 0 1 1 0.1 0 Z" fill={tone(56)} />}
          <path d="M0 30 H90 M0 58 H90" stroke={tone(80)} strokeWidth="4" />
        </g>
      ))}
      <rect x="668" y="-146" width="74" height="250" rx="7" fill={tone(66)} stroke={PAGE} strokeOpacity="0.35" strokeWidth="3" />
      <rect x="678" y="-136" width="54" height="96" rx="5" fill={tone(12)} />
      <path d="M760 -146 H800 C808 -146 812 -140 814 -132 L828 -44 H760 Z" fill={tone(12)} />
      <path d="M12 -30 H656 M12 -12 H656" stroke={PAGE} strokeOpacity="0.55" strokeWidth="6" />
      <path d="M836 64 h18 v26 h-18 Z" fill="#ffe2a6" />
      {[168, 604].map((x) => (
        <g key={x}>
          <path d={`M${x - 58} 132 A58 58 0 0 1 ${x + 58} 132 Z`} fill={INK} />
          <Wheel cx={x} cy={125} r={45} spin={0} />
        </g>
      ))}
    </g>
  );
}

function Truck() {
  return (
    <g>
      <rect x="20" y="96" width="700" height="26" fill={INK} />
      {/* a slatted body under a tarpaulin */}
      <path d="M8 -112 C120 -158 440 -158 548 -112 Z" fill={tone(40)} />
      <rect x="8" y="-114" width="540" height="212" rx="5" fill={tone(70)} />
      <path d="M8 -62 H548 M8 -8 H548 M8 46 H548" stroke={PAGE} strokeOpacity="0.32" strokeWidth="4" />
      <path d="M98 -112 V96 M188 -112 V96 M278 -112 V96 M368 -112 V96 M458 -112 V96" stroke={INK} strokeWidth="7" />
      {/* the cab with its painted crown */}
      <path d="M578 -124 L588 -164 C630 -180 680 -180 716 -164 L728 -124 Z" fill={tone(56)} />
      <path d="M606 -138 a8 8 0 1 0 0.1 0 M652 -146 a9 9 0 1 0 0.1 0 M698 -138 a8 8 0 1 0 0.1 0" fill={PAGE} fillOpacity="0.7" />
      <path d="M566 122 V-104 C566 -120 574 -128 590 -128 H718 C734 -128 742 -120 745 -104 L766 14 V122 Z" fill={INK} />
      <path d="M592 -98 H650 V-16 H592 Z M668 -98 H716 C722 -98 725 -95 726 -90 L739 -16 H668 Z" fill={tone(14)} />
      <path d="M600 -16 C600 -44 608 -52 620 -52 S640 -44 640 -16 Z M620 -56 a12 12 0 1 1 0.1 0 Z" fill={tone(60)} />
      <path d="M566 30 H766" stroke={PAGE} strokeOpacity="0.5" strokeWidth="6" />
      <path d="M748 54 h18 v24 h-18 Z" fill="#ffe2a6" />
      {[112, 222, 664].map((x) => (
        <Wheel key={x} cx={x} cy={125} r={45} spin={0} />
      ))}
    </g>
  );
}

const KINDS: Record<string, { w: number; art: ReactNode }> = {
  auto: { w: 325, art: <Auto /> },
  bus: { w: 860, art: <Bus /> },
  truck: { w: 770, art: <Truck /> },
  bike: { w: 280, art: <Bike {...still} withT={false} seated={1} /> },
  car: { w: 480, art: <g transform="translate(0 40)"><CarBody {...still} /></g> },
  ambulance: { w: 470, art: <Ambulance spin={0} beacon={0.5} /> },
};
// one lane: who follows whom, and the room left behind each
const NEAR: [string, number][] = [["auto", 100], ["bike", 130], ["bus", 120], ["bike", 90], ["car", 140], ["auto", 90], ["bike", 120], ["truck", 130], ["car", 100], ["ambulance", 90], ["bike", 70], ["auto", 170]]; // it is mirrored: the last one leads
const FAR: [string, number][] = [["car", 420], ["truck", 380], ["bike", 300], ["auto", 460], ["bus", 520], ["bike", 240], ["car", 500]];
const SCALE = 0.25;

function Lane({ line, className, scale, flip }: { line: [string, number][]; className: string; scale: number; flip?: boolean }) {
  const at: { k: string; x: number }[] = [];
  let long = 0;
  for (const [k, room] of line) {
    at.push({ k, x: long });
    long += KINDS[k].w + room;
  }
  const w = Math.round(long * scale);
  const h = Math.round(385 * scale);
  // the lane twice over, so that it can go round without a seam
  return (
    <div className={`gapline-lane ${className}`} style={{ width: w * 2, height: h }}>
      {[0, 1].map((n) => (
        <svg key={n} viewBox={`0 -210 ${long} 385`} width={w} height={h} className="block shrink-0 overflow-visible">
          <g transform={flip ? `translate(${long} 0) scale(-1 1)` : undefined}>
            {at.map((v, i) => (
              <use key={i} href={`#gl-${v.k}`} x={v.x} />
            ))}
          </g>
        </svg>
      ))}
    </div>
  );
}

// a kilometre stone: slim, pale, with a painted head
function Stone({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 40 58" className="h-[3.3rem] w-[2.2rem] shrink-0 md:h-[3.9rem] md:w-[2.6rem]" aria-hidden>
      <path d="M4 58 V20 C4 8.5 11 2 20 2 S36 8.5 36 20 V58 Z" fill="url(#gl-stone)" />
      <path d="M4 20 C4 8.5 11 2 20 2 S36 8.5 36 20 Z" fill="var(--orange)" />
      <path d="M4.5 58 V20 C4.5 9 11.3 2.5 20 2.5 S35.5 9 35.5 20 V58" fill="none" stroke={INK} strokeOpacity="0.16" />
      <text x="20" y="45" textAnchor="middle" fontSize="16" fontWeight="600" fill="#1d1d1f">
        {n}
      </text>
    </svg>
  );
}

export default function GapLine() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false); // the stones have been set, once
  const [seen, setSeen] = useState(false); // traffic moves only while it is on screen

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setSeen(e.isIntersecting);
        if (e.intersectionRatio >= 0.3) setOn(true);
      },
      { threshold: [0, 0.3] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const at = (i: number) => ({ ["--at" as string]: `${(0.15 + i * 0.14).toFixed(2)}s` });
  const end = "gapline-item headline text-3xl md:pt-3 md:text-2xl lg:pt-4 lg:text-[2.3rem]";
  return (
    <div ref={ref} data-on={on} data-seen={seen} className="gapline mt-12 md:mt-16">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          {/* the car windows, as RoadWorld defines them on its own page */}
          <linearGradient id="rw-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--page)" stopOpacity="0.95" />
            <stop offset="1" stopColor="var(--page)" stopOpacity="0.55" />
          </linearGradient>
          {Object.entries(KINDS).map(([k, v]) => (
            <g key={k} id={`gl-${k}`}>
              {v.art}
            </g>
          ))}
          <linearGradient id="gl-stone" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--gl-a)" />
            <stop offset="0.35" stopColor="var(--gl-b)" />
            <stop offset="1" stopColor="var(--gl-c)" />
          </linearGradient>
        </defs>
      </svg>
      <div aria-hidden className="gapline-road">
        <Lane line={FAR} scale={SCALE * 0.84} className="gapline-far" />
        <Lane line={NEAR} scale={SCALE} className="gapline-near" flip />
      </div>
      <div className="mt-8 flex flex-col gap-5 md:mt-9 md:flex-row md:items-start md:justify-between md:gap-0">
        <p className={end} style={at(0)}>
          Crash
        </p>
        {/* a printed list on phones; above that seven columns, each stone standing on one fine line */}
        <ol className="md:grid md:flex-1 md:grid-cols-7 md:px-3 lg:px-5">
          {gaps.map((g, i) => (
            <li key={g.n} className="gapline-item flex items-end gap-6 border-b border-fg/[0.12] pt-5 first:pt-0 md:flex-col md:items-stretch md:gap-0 md:border-0 md:pt-0 md:text-center" style={at(i + 1)}>
              <span className="flex justify-center md:border-b md:border-fg/[0.18]">
                <Stone n={i + 1} />
              </span>
              <span className="pb-3.5 text-lg font-medium tracking-tight md:mx-auto md:max-w-[5.9rem] md:pb-0 md:pt-4 md:text-[15px] md:leading-snug lg:max-w-[8rem] lg:text-[17px] lg:leading-snug">{g.title}</span>
            </li>
          ))}
        </ol>
        <p className={end} style={at(gaps.length + 1)}>
          Care
        </p>
      </div>
    </div>
  );
}
