"use client";

import Image from "next/image";
import { Flip3D } from "./fx";
import { useState } from "react";

// The exploded TRATA box from the deck, cut out of its background, with numbered layers
// that highlight together with the list. Coordinates are in image pixels (730 x 950).
const W = 730;
const H = 950;

const LAYERS = [
  { n: 1, x: 560, y: 120, t: "Motion sensing", d: "6-axis IMU: acceleration and rotation." },
  { n: 2, x: 440, y: 300, t: "Location", d: "GNSS: the precise accident location." },
  { n: 3, x: 470, y: 430, t: "Edge processing", d: "Real-time crash detection, on the box itself." },
  { n: 4, x: 500, y: 545, t: "Event memory", d: "Keeps pre- and post-crash data locally." },
  { n: 5, x: 570, y: 640, t: "Communication", d: "BLE from the box to the phone; the phone is the gateway." },
  { n: 6, x: 690, y: 820, t: "Power", d: "Protected 12 V input plus a backup battery that keeps it alive after power loss." },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function ExplodedBox() {
  const [active, setActive] = useState(1);

  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
      <div className="relative mx-auto w-full max-w-[420px]">
        <div aria-hidden className="absolute inset-[15%] rounded-full bg-brand-orange/10 blur-3xl" />
        <Flip3D>
        <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
          <Image src="/detect/trata-box-exploded.png" alt="Exploded view of the TRATA box: six layers from motion sensing at the top to the power system at the bottom" fill sizes="420px" className="object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]" />
          {LAYERS.map((l) => (
            <button
              key={l.n}
              type="button"
              onMouseEnter={() => setActive(l.n)}
              onFocus={() => setActive(l.n)}
              onClick={() => setActive(l.n)}
              aria-label={`Layer ${l.n}: ${l.t}`}
              className={`absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-mono text-xs font-semibold transition-all ${
                active === l.n ? "scale-110 bg-brand-orange text-black shadow-[0_0_0_6px_rgba(243,146,0,0.25)]" : "border border-sub/60 bg-page/85 text-fg"
              }`}
              style={{ left: pct(l.x, W), top: pct(l.y, H) }}
            >
              {l.n}
            </button>
          ))}
        </div>
        </Flip3D>
        <p className="mt-2 text-center font-mono text-[11px] text-sub/60">Exploded view · concept render</p>
      </div>

      <ol className="space-y-2">
        {LAYERS.map((l) => (
          <li key={l.n}>
            <button
              type="button"
              onMouseEnter={() => setActive(l.n)}
              onFocus={() => setActive(l.n)}
              onClick={() => setActive(l.n)}
              className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                active === l.n ? "border-brand-orange/70 bg-brand-orange/10" : "border-sub/18 bg-page/60 hover:border-sub/40"
              }`}
            >
              <span className={`font-mono text-xs ${active === l.n ? "text-accent" : "text-sub"}`}>
                L{l.n}
              </span>
              <span>
                <span className="block font-semibold text-fg">{l.t}</span>
                <span className="block text-sm text-fg/65">{l.d}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
