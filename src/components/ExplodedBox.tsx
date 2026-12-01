"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { Flip3D } from "./fx";

// The TRATA box, drawn here as an exploded view (the earlier picture was a small, blurred cut-out
// from the deck with pieces missing). It shows the same six layers as the deck and nothing more:
// no wiring, no part numbers. Each layer is one selectable part: hover, tap or focus it (or its row
// in the list) and the whole part slides out and lights up.

// ---- isometric drawing helpers: x runs right-and-down, y runs left-and-down, z is up ----
const S = 1.3;
const CX = 0.866 * S;
const CY = 0.5 * S;
const OX = 214;
const OY = 640;
const P = (x: number, y: number, z: number) => `${(OX + (x - y) * CX).toFixed(1)},${(OY + (x + y) * CY - z * S).toFixed(1)}`;
const pts = (...p: [number, number, number][]) => p.map((q) => P(...q)).join(" ");

type Tone = { t: string; l: string; r: string };
const CASE: Tone = { t: "#26272b", l: "#111214", r: "#1a1b1e" };
const PCB_DARK: Tone = { t: "#2b3138", l: "#15181c", r: "#1e2227" };
const PCB_GREEN: Tone = { t: "#1f6f4d", l: "#0f3d2a", r: "#17553b" };
const STEEL: Tone = { t: "#d5d8dd", l: "#8f949b", r: "#b1b6bd" };
const CHIP: Tone = { t: "#17181a", l: "#060607", r: "#0d0e0f" };
const CERAMIC: Tone = { t: "#ead9bb", l: "#a88f67", r: "#c9b088" };
const GOLD: Tone = { t: "#e0b040", l: "#9a741c", r: "#bd902c" };

// one solid block; `soft` rounds its corners a little (used for the moulded case)
function Slab({ x, y, w, d, z, h, c, soft = 0 }: { x: number; y: number; w: number; d: number; z: number; h: number; c: Tone; soft?: number }) {
  const join = soft ? { strokeWidth: soft, strokeLinejoin: "round" as const } : {};
  return (
    <>
      <polygon points={pts([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z])} fill={c.l} stroke={soft ? c.l : undefined} {...join} />
      <polygon points={pts([x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z])} fill={c.r} stroke={soft ? c.r : undefined} {...join} />
      <polygon points={pts([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} fill={c.t} stroke={soft ? c.t : undefined} {...join} />
    </>
  );
}
const top = (x: number, y: number, w: number, d: number, z: number) => pts([x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]);

const GAP = 74; // height between the parts in the exploded view

type Part = {
  n: number; // 0 = the lid, which belongs to no layer
  level: number;
  t: string;
  d: string;
  outline: [number, number, number, number, number]; // x, y, w, d, z of the face that lights up
  tag: [number, number, number]; // where the name tag attaches
  draw: (z: number) => ReactNode;
};

const PARTS: Part[] = [
  {
    n: 6,
    level: 0,
    t: "Power",
    d: "Protected 12 V input plus a backup battery that keeps it alive after power loss.",
    outline: [0, 0, 100, 100, 26],
    tag: [166, 34, 14],
    draw: (z) => (
      <>
        {/* mounting ear, tray, the power board inside it */}
        <Slab x={-16} y={36} w={16} d={28} z={z} h={7} c={CASE} soft={3} />
        <Slab x={0} y={0} w={100} d={100} z={z} h={26} c={CASE} soft={5} />
        <polygon points={top(9, 9, 82, 82, z + 26)} fill="#0b0b0c" />
        <Slab x={22} y={20} w={58} d={60} z={z + 20} h={3} c={PCB_GREEN} />
        <Slab x={30} y={28} w={16} d={14} z={z + 23} h={5} c={CHIP} />
        <Slab x={54} y={30} w={14} d={22} z={z + 23} h={7} c={CHIP} />
        <Slab x={30} y={52} w={12} d={18} z={z + 23} h={4} c={STEEL} />
        <Slab x={52} y={60} w={18} d={10} z={z + 23} h={4} c={CHIP} />
        {/* the lead to the battery, then the battery */}
        <polyline points={pts([100, 62, z + 10], [108, 66, z + 4], [120, 70, z + 6])} fill="none" stroke="#c93a2b" strokeWidth="3" strokeLinecap="round" />
        <polyline points={pts([100, 70, z + 10], [108, 74, z + 4], [120, 78, z + 6])} fill="none" stroke="#1a1b1e" strokeWidth="3" strokeLinecap="round" />
        <Slab x={120} y={28} w={46} d={68} z={z} h={12} c={STEEL} soft={3} />
        <Slab x={120} y={88} w={46} d={8} z={z} h={12.4} c={GOLD} />
      </>
    ),
  },
  {
    n: 5,
    level: 1,
    t: "Communication",
    d: "BLE from the box to the phone; the phone is the gateway.",
    outline: [26, 30, 50, 40, 3],
    tag: [76, 30, 3],
    draw: (z) => (
      <>
        <Slab x={26} y={30} w={50} d={40} z={z} h={3} c={PCB_DARK} />
        <Slab x={34} y={40} w={18} d={18} z={z + 3} h={4} c={CHIP} />
        <polyline points={pts([58, 36, z + 3.2], [70, 36, z + 3.2], [70, 44, z + 3.2], [60, 44, z + 3.2], [60, 52, z + 3.2], [70, 52, z + 3.2], [70, 60, z + 3.2], [58, 60, z + 3.2])} fill="none" stroke="#e0b040" strokeWidth="1.6" />
        {/* radio waves leaving the board */}
        {[10, 19, 28].map((r) => {
          const [wx, wy] = P(52, 20, z + 26).split(",").map(Number);
          return <path key={r} d={`M ${wx + r * 0.2} ${wy - r} a ${r} ${r} 0 0 1 ${r} ${r}`} fill="none" stroke="var(--fg)" strokeOpacity="0.6" strokeWidth="2.2" strokeLinecap="round" />;
        })}
      </>
    ),
  },
  {
    n: 4,
    level: 2,
    t: "Event memory",
    d: "Keeps pre- and post-crash data locally.",
    outline: [8, 8, 84, 84, 3],
    tag: [92, 8, 3],
    draw: (z) => (
      <>
        <Slab x={8} y={8} w={84} d={84} z={z} h={3} c={PCB_DARK} />
        <Slab x={50} y={16} w={32} d={30} z={z + 3} h={5} c={STEEL} />
        <polygon points={top(55, 21, 22, 20, z + 8.2)} fill="#2a2c30" />
        <Slab x={20} y={46} w={24} d={20} z={z + 3} h={4} c={CHIP} />
        <Slab x={56} y={62} w={10} d={14} z={z + 3} h={3} c={CHIP} />
        <polygon points={top(14, 14, 5, 5, z + 3.2)} fill="#e0b040" />
      </>
    ),
  },
  {
    n: 3,
    level: 3,
    t: "Edge processing",
    d: "Real-time crash detection, on the box itself.",
    outline: [8, 8, 84, 84, 3],
    tag: [92, 8, 3],
    draw: (z) => (
      <>
        <Slab x={8} y={8} w={84} d={84} z={z} h={3} c={{ t: "#22282e", l: "#111417", r: "#191d21" }} />
        {/* the two pin rows, the shielded processor, a connector */}
        <Slab x={10} y={12} w={5} d={76} z={z + 3} h={5} c={CHIP} />
        <Slab x={85} y={12} w={5} d={76} z={z + 3} h={5} c={CHIP} />
        <Slab x={42} y={14} w={38} d={44} z={z + 3} h={7} c={STEEL} />
        <polygon points={top(47, 19, 28, 34, z + 10.2)} fill="none" stroke="#8f949b" strokeWidth="1" />
        <Slab x={20} y={64} w={18} d={16} z={z + 3} h={7} c={STEEL} />
        <Slab x={22} y={30} w={12} d={12} z={z + 3} h={3} c={CHIP} />
        <Slab x={50} y={68} w={14} d={10} z={z + 3} h={3} c={CHIP} />
      </>
    ),
  },
  {
    n: 2,
    level: 4,
    t: "Location",
    d: "GNSS: the precise accident location.",
    outline: [12, 12, 76, 76, 3],
    tag: [88, 12, 3],
    draw: (z) => (
      <>
        <Slab x={12} y={12} w={76} d={76} z={z} h={3} c={PCB_GREEN} />
        <Slab x={24} y={24} w={44} d={44} z={z + 3} h={8} c={CERAMIC} />
        <polygon points={top(42, 42, 8, 8, z + 11.2)} fill="#d5d8dd" />
        <Slab x={74} y={70} w={8} d={8} z={z + 3} h={3} c={GOLD} />
        {/* a short whip antenna */}
        <polyline points={pts([82, 74, z + 5], [118, 60, z + 20])} fill="none" stroke="#111214" strokeWidth="3" strokeLinecap="round" />
        <polyline points={pts([112, 62, z + 17.5], [122, 58, z + 21.5])} fill="none" stroke="#111214" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  {
    n: 1,
    level: 5,
    t: "Motion sensing",
    d: "6-axis IMU: acceleration and rotation.",
    outline: [24, 24, 52, 52, 3],
    tag: [76, 24, 3],
    draw: (z) => (
      <>
        <Slab x={24} y={24} w={52} d={52} z={z} h={3} c={PCB_DARK} />
        <Slab x={40} y={40} w={20} d={20} z={z + 3} h={5} c={CHIP} />
        <polygon points={top(43, 43, 4, 4, z + 8.2)} fill="#d5d8dd" />
        <Slab x={30} y={30} w={6} d={10} z={z + 3} h={2.5} c={GOLD} />
        <Slab x={64} y={60} w={6} d={10} z={z + 3} h={2.5} c={GOLD} />
        <Slab x={30} y={62} w={10} d={6} z={z + 3} h={2.5} c={CHIP} />
      </>
    ),
  },
  {
    n: 0,
    level: 6,
    t: "",
    d: "",
    outline: [0, 0, 100, 100, 22],
    tag: [0, 0, 0],
    draw: (z) => (
      <>
        <Slab x={0} y={0} w={100} d={100} z={z} h={22} c={CASE} soft={6} />
        <polygon points={top(14, 34, 72, 26, z + 22)} fill="#17181a" />
        <text transform={`matrix(${CX} ${CY} ${-CX} ${CY} ${P(22, 54, z + 22).replace(",", " ")})`} fontSize="17" fontWeight="700" letterSpacing="5" fill="#d5d8dd" fontFamily="var(--font-body), sans-serif">
          TRATA
        </text>
      </>
    ),
  },
];

const LAYERS = PARTS.filter((p) => p.n > 0).sort((a, b) => a.n - b.n);

export default function ExplodedBox() {
  const [active, setActive] = useState(1);
  const reduce = useReducedMotion();

  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
      <div className="relative mx-auto w-full max-w-[440px]" data-no-fluid>
        <Flip3D>
          <svg viewBox="0 0 560 800" className="h-auto w-full overflow-visible" role="group" aria-label="Exploded view of the TRATA box: six layers from motion sensing at the top to power at the bottom">
            <ellipse cx={OX + 22} cy={OY + 108} rx="196" ry="30" fill="var(--fg)" opacity="0.1" />
            {PARTS.map((p) => {
              const z = p.level * GAP;
              const on = p.n === active;
              const [ox, oy, ow, od, oz] = p.outline;
              const [tx, ty, tz] = p.tag;
              const [ax, ay] = P(tx, ty, z + tz).split(",").map(Number);
              return (
                // the parts start stacked as a closed box and rise apart when scrolled into view
                <motion.g
                  key={p.n}
                  initial={reduce ? false : { y: p.level * (GAP - 7) * S, opacity: p.level === 6 || p.level === 0 ? 1 : 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 1.3, delay: 0.25 + (6 - p.level) * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <g
                    {...(p.n
                      ? {
                          role: "button",
                          tabIndex: 0,
                          "aria-label": `Layer ${p.n}: ${p.t}`,
                          "aria-pressed": on,
                          onPointerEnter: () => setActive(p.n),
                          onClick: () => setActive(p.n),
                          onFocus: () => setActive(p.n),
                        }
                      : {})}
                    className={p.n ? "cursor-pointer outline-none" : undefined}
                    style={{
                      // the selected part slides out of the stack and grows a little; the others step back
                      transformBox: "fill-box",
                      transformOrigin: "50% 50%",
                      transform: on ? `translate(${(22 * CX).toFixed(1)}px, ${(-22 * CY).toFixed(1)}px) scale(1.16)` : "translate(0px, 0px) scale(1)",
                      opacity: on || p.n === 0 ? 1 : 0.62,
                      transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease",
                    }}
                  >
                    {p.draw(z)}
                    {on && (
                      <>
                        <polygon points={top(ox, oy, ow, od, z + oz)} fill="var(--orange)" fillOpacity="0.07" stroke="var(--orange)" strokeWidth="2.5" strokeLinejoin="round" />
                        <circle cx={ax} cy={ay} r="4" fill="var(--orange)" />
                        <line x1={ax} y1={ay} x2={ax + 26} y2={ay - 16} stroke="var(--orange)" strokeWidth="1.5" />
                        <text x={ax + 31} y={ay - 13} fontSize="17" fontWeight="600" fill="var(--fg)" fontFamily="var(--font-body), sans-serif">
                          {p.t}
                        </text>
                      </>
                    )}
                  </g>
                </motion.g>
              );
            })}
          </svg>
        </Flip3D>
        <p className="mt-2 text-center font-mono text-[11px] text-sub/60">Exploded view · illustration, not to scale</p>
      </div>

      <ol className="space-y-2">
        {LAYERS.map((l) => (
          <li key={l.n}>
            <button
              type="button"
              onMouseEnter={() => setActive(l.n)}
              onFocus={() => setActive(l.n)}
              onClick={() => setActive(l.n)}
              aria-pressed={active === l.n}
              className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                active === l.n ? "border-brand-orange/70 bg-brand-orange/10" : "border-sub/18 bg-page/60 hover:border-sub/40"
              }`}
            >
              <span className={`font-mono text-xs ${active === l.n ? "text-accent" : "text-sub"}`}>L{l.n}</span>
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
