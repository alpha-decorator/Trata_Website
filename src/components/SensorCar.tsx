"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

// The pitch-deck sensor render, recoloured into the blueprint, with live hotspots on top.
// Coordinates are in the image's own pixel space (1220 x 690).
const W = 1220;
const H = 690;
const CENTRAL = { x: 480, y: 345 };

const NODES = [
  { id: "front-a", x: 270, y: 290, name: "Front sensor node", what: "IMU: accelerometer + gyroscope", why: "Pain-point node at the front impact point." },
  { id: "front-b", x: 190, y: 425, name: "Front sensor node", what: "IMU: accelerometer + gyroscope", why: "Pain-point node at the front impact point." },
  { id: "central", x: CENTRAL.x, y: CENTRAL.y, name: "Central control unit", what: "Main MCU / processor, GNSS / GPS, communication (BLE / cellular), local memory, power management, backup battery", why: "Time-syncs and fuses every node, runs crash detection, and creates the event with probability and severity." },
  { id: "side-a", x: 695, y: 405, name: "Side sensor node", what: "IMU: accelerometer + gyroscope", why: "Pain-point node at the side impact points." },
  { id: "side-b", x: 905, y: 325, name: "Side sensor node", what: "IMU: accelerometer + gyroscope", why: "Pain-point node at the side impact points." },
  { id: "rear", x: 1080, y: 150, name: "Rear sensor node", what: "IMU: accelerometer + gyroscope", why: "Pain-point node at the rear impact point." },
] as const;

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function SensorCar() {
  const [active, setActive] = useState<string>("central");
  const [auto, setAuto] = useState(true);

  // gently cycle through the nodes until the visitor takes over
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => {
      setActive((a) => NODES[(NODES.findIndex((n) => n.id === a) + 1) % NODES.length].id);
    }, 2800);
    return () => clearInterval(t);
  }, [auto]);

  const node = NODES.find((n) => n.id === active)!;
  const pick = (id: string) => {
    setAuto(false);
    setActive(id);
  };

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.7fr_1fr]">
      <div className="relative overflow-hidden rounded-[28px] border border-fg/10 bg-surface/50 backdrop-blur-md">
        {/* soft blue floor glow so the car sits in the page */}
        <div aria-hidden className="absolute inset-x-[10%] bottom-[8%] h-1/3 rounded-[50%] bg-[#1d4fa3]/15 blur-3xl dark:bg-[#1d4fa3]/25" />
        <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
          <Image src="/detect/sensor-car.png" alt="Concept render of a car with TRATA sensor nodes at the front, sides and rear, wired to a central control unit" fill sizes="(min-width: 1024px) 700px, 100vw" className="ink-on-light object-contain" priority />

          {/* data flowing from every node into the central unit */}
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            {NODES.filter((n) => n.id !== "central").map((n) => (
              <line
                key={n.id}
                x1={n.x}
                y1={n.y}
                x2={CENTRAL.x}
                y2={CENTRAL.y}
                stroke="var(--orange)"
                strokeWidth={n.id === active ? 3 : 1.5}
                strokeOpacity={n.id === active ? 0.95 : 0.45}
                className="trace-flow"
              />
            ))}
          </svg>

          {NODES.map((n) => {
            const on = n.id === active;
            const big = n.id === "central";
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => pick(n.id)}
                onMouseEnter={() => pick(n.id)}
                onFocus={() => pick(n.id)}
                aria-label={n.name}
                aria-pressed={on}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                style={{ left: pct(n.x, W), top: pct(n.y, H) }}
              >
                <span className={`relative grid place-items-center rounded-full ${big ? "h-9 w-9" : "h-7 w-7"}`}>
                  <span className={`absolute inset-0 rounded-full ${on ? "animate-ping bg-brand-orange/60" : ""}`} />
                  <span
                    className={`relative rounded-full border-2 transition-all ${
                      on ? "border-surface bg-brand-orange" : "border-brand-orange bg-surface/80"
                    } ${big ? "h-5 w-5" : "h-3.5 w-3.5"}`}
                  />
                </span>
              </button>
            );
          })}

          {/* floating label next to the active node */}
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-none absolute hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-brand-orange/60 bg-page/90 px-2.5 py-1 font-mono text-[11px] text-accent sm:block"
            style={{ left: pct(node.x, W), top: `calc(${pct(node.y, H)} + 22px)` }}
          >
            {node.name}
          </motion.div>
        </div>
        <p className="mt-2 text-center font-mono text-[11px] text-sub/60">Concept render (illustrative) · tap a node</p>
      </div>

      {/* detail panel */}
      <div className="bp-card rounded-xl p-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-sub">{node.id === "central" ? "The hub" : "Pain-point node"}</p>
        <motion.div key={node.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h3 className="mt-2 text-2xl font-semibold text-fg">{node.name}</h3>
          <p className="mt-3 text-fg/80">{node.what}</p>
          <p className="mt-3 text-sm text-fg/60">{node.why}</p>
        </motion.div>
        <ul className="mt-6 grid grid-cols-2 gap-2">
          {NODES.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => pick(n.id)}
                className={`w-full rounded-md border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors ${
                  n.id === active ? "border-brand-orange bg-brand-orange/15 text-accent" : "border-sub/25 text-fg/70 hover:text-fg"
                }`}
              >
                {n.name.replace(" sensor node", "").replace("Central control unit", "Central unit")}
                {n.id.endsWith("-b") ? " 2" : n.id.endsWith("-a") ? " 1" : ""}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-sub/22 pt-4 font-mono text-[11px] leading-5 text-sub/80">
          Multiple strategically placed sensors → one central control unit → unified crash intelligence.
        </p>
      </div>
    </div>
  );
}
