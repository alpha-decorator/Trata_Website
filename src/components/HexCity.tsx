"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { stages } from "@/data/site";
import Reveal from "./Reveal";
import { rnd } from "./dots";
import { Tilt } from "./fx";

/*
  Home, "One system, three stages": the three stage cards and a small neighbourhood that acts them
  out, drawn in fine dots. The ground is the hexagon grid the cab search uses, spread wide behind
  the section; the town on it is dots too, and only what carries the story is solid (the crash, the
  cab, the ambulance, the home, the hospital). Before this came a honeycomb globe (absurd) and a
  model in solid blocks (the owner liked its hexagon ground and asked for the rest in dots).

  One clock (seconds) runs the story and everything drawn is a function of it:
    Detect   the crash cell lights and a ripple runs through the ground
    Respond  rings of cells light as the search spreads to a cab; one link goes to the ambulance, the
             cab and the family; both vehicles then set off together and the cab arrives first
    Care     the ambulance takes over, the cab's link closes, the family's link follows the
             ambulance to the hospital
  A mouse over a card (or focus on it) plays that stage and holds its end; the dots make way for the
  pointer; a drag turns the scene; a click or tap goes to the next stage. 2D canvas, no library;
  drawn only while on screen; reduced motion gets a finished still.
*/

type P3 = [number, number, number]; // x to the right, y up, z toward the reader; a tile's side is 1
type RGB = [number, number, number];
const ORANGE: RGB = [243, 146, 0];
const RAD = Math.PI / 180;

// ---------- the timeline ----------
const START = [0, 4.5, 13]; // each stage begins
const HOLD = [4.4, 12.9, 20.8]; // and rests, finished, while its card is held
const END = 21.8;
const STILL = 9.2; // the frame shown for reduced motion: the link has reached all three
const SEARCH = 5;
const STEP = 0.5; // seconds a ring
const REACH = 3; // the cab stands three rings out
const FOUND = SEARCH + REACH * STEP + 0.15;
const LINK = FOUND + 0.35;
const TOLD = LINK + 1.3;
const GO = TOLD + 0.45;
const CAB_IN = GO + 2.5;
const AMB_IN = 14.1;
const LEAVE = 15.2;
const HOME = 18.8;
const stageAt = (t: number) => (t >= START[2] ? 2 : t >= START[1] ? 1 : 0);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const inOut = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const out = (x: number) => 1 - (1 - x) ** 3;
const pop = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2); // passes its size a little, then settles
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: RGB, a = 1) => `rgba(${c[0].toFixed(0)},${c[1].toFixed(0)},${c[2].toFixed(0)},${a.toFixed(3)})`;

// ---------- the plan ----------
const FIELD = 12; // rings of ground cells; they fade with distance
const TOWN = 6; // rings that carry buildings
const W3 = Math.sqrt(3);
const place = (q: number, r: number): [number, number] => [W3 * (q + r / 2), 1.5 * r];
const far = (q: number, r: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
// two streets cross at the crash: one along the row, one down to the left
const isRoad = (q: number, r: number) => r === 0 || q === -r;
const CAB = place(-3, 3);
const HOSP_GATE = place(5, 0);
const HOSP = place(5, -1);
const HOUSE = place(-1, -3);

type Cell = { q: number; r: number; x: number; z: number; d: number };
type Block = Cell & { l: number; w: number; h: number; seed: number };
const CELLS: Cell[] = [];
const BLOCKS: Block[] = [];
for (let r = -FIELD; r <= FIELD; r++)
  for (let q = -FIELD; q <= FIELD; q++) {
    const d = far(q, r);
    if (d > FIELD) continue;
    const [x, z] = place(q, r);
    CELLS.push({ q, r, x, z, d });
    const seed = rnd(q * 7.31 + r * 78.233);
    // open ground here and there; low in front so nothing hides the streets; the home and the
    // hospital have their own cells and nothing stands in front of the home
    if (d > TOWN || isRoad(q, r) || seed < 0.5 || d === 1 || (d === 2 && r > 0) || (q === 5 && r === -1) || (r <= -1 && r >= -3 && q >= -2 && q <= 0)) continue;
    BLOCKS.push({ q, r, x, z, d, seed, l: 0.95 + rnd(seed * 9) * 0.5, w: 0.9 + rnd(seed * 31) * 0.45, h: r < 0 ? 0.6 + (seed - 0.5) * 4.2 : 0.22 + (seed - 0.5) * 0.9 });
  }
const HEX: [number, number][] = Array.from({ length: 6 }, (_, k) => [Math.cos((60 * k + 30) * RAD), Math.sin((60 * k + 30) * RAD)]);

// what each stage looks at: turn, zoom, and the point held in the middle
const VIEW = [
  { yaw: -20, zoom: 1.12, x: 0, z: 0.1 },
  { yaw: -13, zoom: 1.02, x: 0.3, z: 0 },
  { yaw: -26, zoom: 1.06, x: 1.2, z: -0.3 },
];

function runCity(cv: HTMLCanvasElement, tell: (stage: number, part: number) => void) {
  const ctx = cv.getContext("2d");
  if (!ctx) return { pick: () => {}, stop: () => {} };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0;
  let H = 0;
  let clock = still ? STILL : 0;
  let held = -1;
  const cam = still ? { ...VIEW[1] } : { yaw: -58, zoom: 0.9, x: 0, z: 0 };
  let sway = 0;
  let drag = 0;
  let grab: { x: number; from: number; moved: boolean } | null = null;
  let over: { x: number; y: number } | null = null;
  const ptr = { x: 0, y: 0, k: 0 }; // the pointer as the dots feel it: a little late, and soft
  // Slow devices get fewer dots: if frames keep coming late, the scene steps down once or twice.
  let detail = 1;
  let slow = 0;
  let visible = false;
  let raf = 0;
  let last = 0;
  const PITCH = 37 * RAD;
  const sinP = Math.sin(PITCH);
  const cosP = Math.cos(PITCH);
  const LENS = 38; // how far the eye stands off: nearer dots are larger and wider apart

  const parse = (s: string): RGB => {
    // the build shortens colours, so both #fff and #ffffff arrive here
    const hex = s.trim().replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3").match(/^#(..)(..)(..)$/);
    if (hex) return [parseInt(hex[1], 16), parseInt(hex[2], 16), parseInt(hex[3], 16)];
    const m = s.match(/[\d.]+/g);
    return m ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
  };

  const draw = () => {
    if (!W) return;
    const t = clock;
    const small = W < 560;
    const st = getComputedStyle(cv);
    const ink = parse(st.color);
    const page = parse(st.getPropertyValue("--page"));
    const dark = page[0] < 100;
    const white: RGB = [255, 255, 255];
    const S = Math.min(W / (small ? 22.5 : 25), H / 12) * cam.zoom;
    const yaw = (cam.yaw + Math.sin(sway * 0.3) * 1.6 + drag) * RAD;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const depth = (x: number, z: number) => (x - cam.x) * -s + (z - cam.z) * c;
    const at = (x: number, y: number, z: number): [number, number, number] => {
      const d = depth(x, z);
      const f = LENS / (LENS - d);
      return [W / 2 + ((x - cam.x) * c + (z - cam.z) * s) * S * f, H * 0.57 + (d * sinP - y * cosP) * S * f, f];
    };
    const see = (p: P3): [number, number] => {
      const q = at(p[0], p[1], p[2]);
      return [q[0], q[1]];
    };
    const scene = still ? 1 : 1 - ramp(t, END - 0.9, END - 0.1); // the story's own marks fade before it begins again

    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const poly = (pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
    };
    // one dot; those near the pointer make way for it
    const REACHED = small ? 46 : 84;
    const edgeX = W * (small ? 0.006 : 0.03);
    const edgeY = H * 0.04;
    const dot = (x: number, y: number, z: number) => {
      if (x < edgeX || x > W - edgeX || y < edgeY || y > H - edgeY) return;
      if (ptr.k > 0.01) {
        const dx = x - ptr.x;
        const dy = y - ptr.y;
        if (dx < REACHED && dx > -REACHED && dy < REACHED && dy > -REACHED) {
          const l = Math.hypot(dx, dy) || 1;
          const push = l < REACHED ? (1 - l / REACHED) ** 2 * REACHED * 0.42 * ptr.k : 0;
          x += (dx / l) * push;
          y += (dy / l) * push;
        }
      }
      ctx.fillRect(x - z / 2, y - z / 2, z, z);
    };
    const fine = small ? 1.25 : 1.6;

    // An upright solid from its footprint: only the sides that face the reader, then the top.
    // Used for the few things that carry the story, so they stand out crisp from the dots.
    const solid = (foot: [number, number][], y0: number, y1: number, body: RGB, a: number, crisp = false) => {
      const n = foot.length;
      const top = foot.map((f) => see([f[0], y1, f[1]]));
      const low = foot.map((f) => see([f[0], y0, f[1]]));
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ex = foot[j][0] - foot[i][0];
        const ez = foot[j][1] - foot[i][1];
        // the side's outward normal is (ez, -ex); it is drawn when that points toward the reader
        if (ez * s + ex * c < 0) {
          const side = (ez * c - ex * s) / Math.hypot(ex, ez); // how far it turns to the right
          const shade = dark ? 0.42 - side * 0.16 : (crisp ? 0.24 : 0.13) + side * (crisp ? 0.1 : 0.07);
          ctx.fillStyle = css(dark ? mix(body, page, shade) : mix(body, ink, shade), a);
          poly([top[i], top[j], low[j], low[i]]);
          ctx.fill();
        }
      }
      ctx.fillStyle = css(body, a);
      poly(top);
      ctx.fill();
      ctx.strokeStyle = dark ? css(white, 0.13 * a) : crisp ? css(ink, 0.3 * a) : css(white, 0.95 * a);
      ctx.lineWidth = small ? 0.8 : 1;
      ctx.stroke();
    };
    const box = (x: number, z: number, along: number, l: number, w: number): [number, number][] => {
      const u = Math.cos(along);
      const v = Math.sin(along);
      return ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).map(([a, b]) => [x + (a * l * u - b * w * v) / 2, z + (a * l * v + b * w * u) / 2]);
    };
    const flat = (pts: P3[], fill: string) => {
      poly(pts.map(see));
      ctx.fillStyle = fill;
      ctx.fill();
    };
    const cross = (x: number, y: number, z: number, along: number, size: number) => {
      for (const turn of [0, 90]) flat(box(x, z, along + turn * RAD, size, size * 0.32).map((p) => [p[0], y, p[1]] as P3), "#d93a2b");
    };

    // the two vehicles, each on its own street
    const cabP = inOut(ramp(t, GO, CAB_IN)) * 0.66;
    const cab: P3 = [CAB[0] * (1 - cabP), 0, CAB[1] * (1 - cabP)];
    const cabOn = pop(ramp(t, FOUND - 0.1, FOUND + 0.45)) * (1 - ramp(t, LEAVE - 0.4, LEAVE + 0.5)) * scene;
    const back = inOut(ramp(t, LEAVE, HOME));
    const ambP = inOut(ramp(t, GO, AMB_IN)) * 0.79 * (1 - back);
    const amb: P3 = [HOSP_GATE[0] * (1 - ambP), 0, 0];
    const house: P3 = [HOUSE[0], 1.4, HOUSE[1]];
    const hosp: P3 = [HOSP[0], 2.1, HOSP[1]];
    const crashOn = ramp(t, 0.9, 1.4) * (1 - ramp(t, LEAVE + 0.3, LEAVE + 1.6)) * scene;

    // How warm a cell is. Respond: the search goes out ring by ring and each ring stays faintly lit
    // until a cab is found.
    const heatOf = (k: Cell) => {
      if (k.d === 0) return crashOn;
      let heat = 0;
      if (k.d <= REACH) {
        const when = SEARCH + k.d * STEP;
        heat = ramp(t, when - 0.25, when) * (1 - 0.55 * ramp(t, when, when + 0.9)) * (1 - ramp(t, LINK + 0.2, LINK + 1.5));
      }
      if (k.q === -3 && k.r === 3) heat = Math.max(heat, ramp(t, FOUND, FOUND + 0.3) * (1 - ramp(t, GO + 0.3, GO + 1.5)));
      if (k.q === -1 && k.r === -3) heat = Math.max(heat, 0.8 * ramp(t, TOLD - 0.1, TOLD + 0.3));
      if (k.q === 5 && k.r === -1) heat = Math.max(heat, 0.8 * ramp(t, HOME - 0.2, HOME + 0.4));
      return heat * scene;
    };
    // the ground is never quite still: a slow swell, and one ripple from the impact and from each arrival
    const ripples = still ? [] : [[0, 0, 1, 0.5], [0, 0, CAB_IN, 0.22], [HOSP[0], HOSP[1], HOME, 0.3]].filter((v) => t > v[2] && t < v[2] + 3.2);
    const swell = (x: number, z: number) => {
      let y = still ? 0 : 0.075 * Math.sin(x * 0.55 + sway * 0.75) * Math.cos(z * 0.5 - sway * 0.5);
      for (const [rx, rz, when, high] of ripples) {
        const age = t - when;
        const gap = Math.hypot(x - rx, z - rz) - age * 5.2;
        if (gap > -2.4 && gap < 1.2) y += high * Math.sin(gap * 2.6) * Math.exp(-gap * gap * 0.8) * (1 - age / 3.2);
      }
      return y;
    };
    // the dots arrive loose and settle into the ground and the town, from the middle outward
    const grow = (d: number) => (still ? 1 : out(ramp(sway, 0.1 + d * 0.07, 1.5 + d * 0.07)));
    const orange = css(ORANGE);
    const inkCss = css(ink);

    // ---------- the ground: every hexagon drawn in dots ----------
    for (const k of CELLS) {
      const g = grow(k.d);
      if (g <= 0) continue;
      const mid = at(k.x, 0, k.z);
      const room = S * 1.3 * mid[2];
      if (mid[0] < -room || mid[0] > W + room || mid[1] < -room || mid[1] > H + room) continue;
      const heat = heatOf(k);
      const hop = k.d && k.d <= REACH ? 0.3 * Math.sin(Math.PI * ramp(t, SEARCH + k.d * STEP - 0.25, SEARCH + k.d * STEP + 0.75)) * scene : 0;
      if (heat > 0.02) flat(HEX.map((h) => [k.x + h[0] * 0.93, hop + swell(k.x, k.z), k.z + h[1] * 0.93] as P3), css(ORANGE, heat * (k.d === 0 ? 0.9 : 0.2)));
      const n = Math.round((small ? 5 : k.d > 7 ? 5 : 7) * detail);
      ctx.fillStyle = heat > 0.08 ? orange : inkCss;
      ctx.globalAlpha = g * (heat > 0.08 ? 0.5 + heat * 0.5 : (dark ? 0.5 : 0.42) * (1 - k.d / (FIELD + 2)) ** 0.8);
      const z = fine * mid[2] * (1 + heat * 0.6);
      const loose = (1 - g) * 150;
      for (let e = 0; e < 6; e++) {
        const a = HEX[e];
        const b = HEX[(e + 1) % 6];
        for (let i = 0; i < n; i++) {
          const f = i / n;
          const x = k.x + (a[0] + (b[0] - a[0]) * f) * 0.93;
          const zz = k.z + (a[1] + (b[1] - a[1]) * f) * 0.93;
          const p = at(x, hop + swell(x, zz), zz);
          if (loose > 0.5) {
            const id = k.x * 3.1 + k.z * 17 + e * 9 + i;
            p[0] += (rnd(id) - 0.5) * loose;
            p[1] += (rnd(id + 0.5) - 0.7) * loose;
          }
          dot(p[0], p[1], z);
        }
      }
    }
    // the two streets: a broken line of dots down the middle of each
    ctx.fillStyle = inkCss;
    for (const [ux, uz] of [[1, 0], [-0.5, W3 / 2]])
      for (let v = -17; v < 17; v += small ? 0.24 : 0.15) {
        if (((v % 0.9) + 0.9) % 0.9 > 0.5 || Math.abs(v) < 0.9) continue;
        const x = ux * v;
        const zz = uz * v;
        const p = at(x, swell(x, zz), zz);
        ctx.globalAlpha = 0.85 * (1 - Math.abs(v) / 17) * grow(Math.abs(v) / 1.7);
        dot(p[0], p[1], fine * 1.25 * p[2]);
      }
    ctx.globalAlpha = 1;

    // everything upright is drawn from the back to the front
    const things: { at: number; paint: () => void }[] = [];
    // A building: each face hides what is behind it, then carries a lattice of dots. Shade is the
    // size of the dots, as in a printed halftone, and a slow light climbs the walls.
    const sheet = (a: [number, number], b: [number, number], e: [number, number], f: [number, number], nu: number, nv: number, z: number, seed: number, g: number, climb: boolean) => {
      const loose = (1 - g) * 120;
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const u = (i + 0.5) / nu;
          const v = (j + 0.5) / nv;
          let x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (f[0] * (1 - u) + e[0] * u) * v;
          let y = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (f[1] * (1 - u) + e[1] * u) * v;
          if (loose > 0.5) {
            x += (rnd(seed + i * 3.7 + j * 11) - 0.5) * loose;
            y += (rnd(seed + i * 5.3 + j * 7) - 0.8) * loose;
          }
          dot(x, y, climb && !still ? z * (0.82 + 0.34 * Math.sin(j * 0.5 + i * 0.12 + sway * 1.5 + seed * 40)) : z);
        }
    };
    const pitch = (small ? 0.21 : 0.15) / detail; // between the dots of a wall
    for (const k of BLOCKS) {
      const g = grow(k.d);
      if (g <= 0) continue;
      things.push({
        at: depth(k.x, k.z),
        paint: () => {
          const heat = heatOf(k);
          const high = k.h * g;
          const foot = box(k.x, k.z, 0, k.l, k.w);
          const y0 = swell(k.x, k.z);
          const top = foot.map((f) => see([f[0], y0 + high, f[1]]));
          const low = foot.map((f) => see([f[0], y0, f[1]]));
          const z = fine * at(k.x, 0, k.z)[2];
          const back = css(mix(page, dark ? white : ink, dark ? 0.05 : 0.012), 0.95 * g);
          const wall = css(mix(page, dark ? white : ink, dark ? 0.025 : 0.045), 0.95 * g);
          ctx.fillStyle = back;
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            const ex = foot[j][0] - foot[i][0];
            const ez = foot[j][1] - foot[i][1];
            if (ez * s + ex * c >= 0) continue;
            const long = Math.hypot(ex, ez);
            const side = (ez * c - ex * s) / long;
            poly([top[i], top[j], low[j], low[i]]);
            ctx.fillStyle = wall;
            ctx.fill();
            ctx.fillStyle = heat > 0.08 ? orange : inkCss;
            ctx.globalAlpha = g * (heat > 0.08 ? 0.9 : dark ? 0.62 : 0.55);
            // as many columns as its width on screen has room for
            const nu = Math.max(1, Math.min(Math.round(long / pitch), Math.floor(Math.hypot(top[j][0] - top[i][0], top[j][1] - top[i][1]) / (small ? 3 : 4.2))));
            sheet(top[i], top[j], low[j], low[i], nu, Math.max(1, Math.round(high / pitch)), z * (dark ? 0.98 - side * 0.25 : 1 + side * 0.2), k.seed + i, g, true);
            ctx.globalAlpha = 1;
          }
          poly(top);
          ctx.fillStyle = back;
          ctx.fill();
          ctx.fillStyle = heat > 0.08 ? orange : inkCss;
          ctx.globalAlpha = g * (heat > 0.08 ? 0.7 : dark ? 0.8 : 0.3);
          sheet(top[0], top[1], top[2], top[3], Math.round(k.l / pitch), Math.round(k.w / pitch), z * 0.85, k.seed, g, false);
          ctx.globalAlpha = 1;
        },
      });
    }
    const paper = dark ? mix(page, white, 0.86) : white;
    const built = still ? 1 : out(ramp(sway, 0.7, 1.6));
    // the hospital: a tower and a wing, with the cross on the roof
    things.push({
      at: depth(HOSP[0], HOSP[1]) + 0.2,
      paint: () => {
        solid(box(HOSP[0], HOSP[1], 0, 1.35, 1.05), 0, 1.7 * built, paper, 1, true);
        const front = trim(HOSP[0], HOSP[1], 0, 1.055);
        const pane = css(dark ? mix(paper, page, 0.62) : mix(paper, ink, 0.42), built);
        for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) if (row || i < 1 || i > 2) front.quad(-0.54 + i * 0.29, -0.54 + i * 0.29 + 0.2, (0.24 + row * 0.47) * built, (0.5 + row * 0.47) * built, pane);
        front.quad(-0.2, 0.2, 0, 0.5 * built, css(mix(ink, page, dark ? 0.75 : 0.25), built));
        if (built > 0.9) cross(HOSP[0], 1.7, HOSP[1], 0, 0.66);
      },
    });
    // the home: walls, a pitched roof with its gable to the reader, and a door
    things.push({
      at: depth(HOUSE[0], HOUSE[1]) + 0.2,
      paint: () => {
        const [x, z] = HOUSE;
        const y = 0.72 * built;
        const p = 1.36 * built;
        solid(box(x, z, 0, 1.2, 1.1), 0, y, paper, 1, true);
        const front = dark ? mix(paper, page, 0.32) : mix(paper, ink, 0.12);
        const roof = dark ? mix(page, white, 0.42) : mix(ink, page, 0.3);
        const slope = (side: 1 | -1) => flat([[x, p, z - 0.66], [x, p, z + 0.66], [x + 0.76 * side, y - 0.08, z + 0.66], [x + 0.76 * side, y - 0.08, z - 0.66]], css(side * s > 0 ? roof : mix(roof, page, 0.22)));
        const near = s > 0 ? 1 : -1;
        slope(near === 1 ? -1 : 1);
        flat([[x - 0.6, y, z + 0.55], [x + 0.6, y, z + 0.55], [x, p, z + 0.55]], css(front));
        flat([[x - 0.6, 0, z + 0.55], [x + 0.6, 0, z + 0.55], [x + 0.6, y, z + 0.55], [x - 0.6, y, z + 0.55]], css(front));
        flat([[x - 0.15, 0, z + 0.56], [x + 0.15, 0, z + 0.56], [x + 0.15, 0.46 * built, z + 0.56], [x - 0.15, 0.46 * built, z + 0.56]], css(roof));
        slope(near);
      },
    });
    const size = small ? 1.3 : 1;
    // detail on the side of a solid that faces the reader: a quad or a wheel, in its own length and height
    const trim = (x: number, z: number, along: number, w: number) => {
      const u = Math.cos(along);
      const v = Math.sin(along);
      const o = ((Math.cos(along - yaw) > 0 ? 1 : -1) * w) / 2;
      const on = (a: number, y: number): P3 => [x + a * u - o * v, y, z + a * v + o * u];
      return {
        quad: (a: number, b: number, y0: number, y1: number, fill: string, slope = 0) => flat([on(a, y0), on(b, y0), on(b - slope, y1), on(a, y1)], fill),
        wheel: (a: number, r: number) => {
          for (const [k, fill] of [[1, "#1b1b1d"], [0.45, "#a9abb0"]] as const) flat(Array.from({ length: 14 }, (_, i) => on(a + Math.cos(i * 0.4488) * r * k, r + Math.sin(i * 0.4488) * r * k)), fill);
        },
      };
    };
    const shadow = (x: number, z: number, along: number, l: number, w: number, a: number) => flat(box(x, z, along, l * 1.14, w * 1.3).map((p) => [p[0], 0.01, p[1]] as P3), css([0, 0, 0], (dark ? 0.5 : 0.2) * a));
    // A vehicle: its side outline, drawn once from the back bumper round to the front and over the
    // roof, pushed out to its width. Faces turned away are left out; `glass` lists the window faces.
    const GLASS: RGB = [44, 48, 56];
    const vehicle = (x: number, z: number, along: number, w: number, k: number, line: [number, number][], paint: RGB, glass: number[], a: number) => {
      const u = Math.cos(along);
      const v = Math.sin(along);
      const ahead = v * c - u * s; // how far its nose points at the reader
      const at3 = (p: [number, number], o: number): P3 => [x + p[0] * k * u - o * v, p[1] * k, z + p[0] * k * v + o * u];
      const half = (w * k) / 2;
      line
        .map((p, i) => {
          const q = line[(i + 1) % line.length];
          const du = q[0] - p[0];
          const dy = q[1] - p[1];
          return { i, p, q, up: -du / Math.hypot(du, dy), seen: dy * ahead * cosP - du * sinP, far: ((p[0] + q[0]) / 2) * ahead * cosP + ((p[1] + q[1]) / 2) * sinP };
        })
        .filter((f) => f.seen > 0)
        .sort((f, g) => f.far - g.far)
        .forEach((f) => {
          const pane = glass.includes(f.i);
          flat([at3(f.p, half), at3(f.q, half), at3(f.q, -half), at3(f.p, -half)], css(pane ? GLASS : mix(paint, dark ? page : ink, (dark ? 0.3 : 0.17) * (1 - f.up)), a));
          ctx.strokeStyle = css(ink, (dark ? 0.12 : 0.2) * a);
          ctx.lineWidth = 0.7;
          ctx.stroke();
        });
      const near = Math.cos(along - yaw) > 0 ? half : -half;
      flat(line.map((p) => at3(p, near)), css(mix(paint, dark ? page : ink, dark ? 0.16 : 0.075), a));
      ctx.strokeStyle = css(ink, (dark ? 0.16 : 0.32) * a);
      ctx.lineWidth = small ? 0.7 : 0.9;
      ctx.stroke();
    };
    if (cabOn > 0.02) {
      const way = -60 * RAD;
      things.push({
        at: depth(cab[0], cab[2]) + 0.5,
        paint: () => {
          const k = size * cabOn;
          const [x, , z] = cab;
          const shell: RGB = dark ? [92, 94, 100] : [58, 60, 66];
          shadow(x, z, way, 1.36 * k, 0.6 * k, cabOn);
          vehicle(x, z, way, 0.6, k, [[-0.66, 0.09], [0.66, 0.09], [0.7, 0.18], [0.67, 0.29], [0.3, 0.35], [0.1, 0.54], [-0.32, 0.55], [-0.52, 0.37], [-0.67, 0.34], [-0.7, 0.2]], shell, [4, 6], cabOn);
          const side = trim(x, z, way, 0.606 * k);
          const pane = css(dark ? [30, 32, 37] : [176, 182, 192], cabOn);
          side.quad(-0.08 * k, 0.24 * k, 0.36 * k, 0.5 * k, pane, 0.15 * k);
          side.quad(-0.38 * k, -0.12 * k, 0.36 * k, 0.5 * k, pane);
          side.quad(-0.64 * k, 0.65 * k, 0.215 * k, 0.24 * k, css(ORANGE, cabOn));
          for (const w of [-0.42, 0.42]) side.wheel(w * k, 0.125 * k);
          // the taxi sign
          solid(box(x - Math.cos(way) * 0.1 * k, z - Math.sin(way) * 0.1 * k, way, 0.1 * k, 0.26 * k), 0.545 * k, 0.63 * k, ORANGE, cabOn);
        },
      });
    }
    things.push({
      at: depth(amb[0], amb[2]) + 0.5,
      paint: () => {
        const k = size * 1.16 * built;
        // it faces the crash on the way out, turns round there, and turns back at the hospital
        const way = Math.PI * (1 - inOut(ramp(t, LEAVE - 1, LEAVE)) + inOut(ramp(t, END - 0.95, END)));
        const u = Math.cos(way);
        const v = Math.sin(way);
        const x = amb[0];
        shadow(x, 0, way, 1.46 * k, 0.62 * k, built);
        // a high-roofed van: bonnet, raked windscreen, one long roof
        vehicle(x, 0, way, 0.62, k, [[-0.73, 0.1], [0.75, 0.1], [0.79, 0.18], [0.78, 0.34], [0.72, 0.41], [0.53, 0.47], [0.34, 0.77], [0.26, 0.81], [-0.69, 0.82], [-0.73, 0.77]], paper, [5], built);
        const side = trim(x, 0, way, 0.626 * k);
        const red = css([217, 58, 43], built);
        const seam = css(mix(paper, dark ? page : ink, 0.32), built);
        side.quad(-0.73 * k, 0.78 * k, 0.1 * k, 0.15 * k, css(GLASS, built));
        side.quad(-0.725 * k, 0.77 * k, 0.29 * k, 0.36 * k, css(ORANGE, built));
        side.quad(0.17 * k, 0.49 * k, 0.48 * k, 0.72 * k, css(GLASS, built), 0.15 * k); // the driver's window
        for (const line of [0.12, -0.52]) side.quad(line * k, (line + 0.012) * k, 0.16 * k, 0.75 * k, seam); // doors
        side.quad(-0.235 * k, -0.165 * k, 0.45 * k, 0.71 * k, red);
        side.quad(-0.33 * k, -0.07 * k, 0.545 * k, 0.615 * k, red);
        side.quad(0.71 * k, 0.775 * k, 0.3 * k, 0.345 * k, css([255, 226, 170], built)); // headlamp
        for (const w of [-0.46, 0.5]) side.wheel(w * k, 0.135 * k);
        // the light bar swells and fades while it is on its way
        const drive = Math.max(ramp(t, GO, GO + 0.3) * (1 - ramp(t, AMB_IN, AMB_IN + 0.3)), ramp(t, LEAVE, LEAVE + 0.3) * (1 - ramp(t, HOME, HOME + 0.3)));
        const lit = 0.5 + 0.5 * Math.sin(sway * 7);
        solid(box(x + u * 0.2 * k, v * 0.2 * k, way, 0.1 * k, 0.44 * k), 0.81 * k, 0.88 * k, mix(ORANGE, white, still ? 0 : 0.55 * drive * lit), built);
        cross(x - u * 0.27 * k, 0.825 * k, -v * 0.27 * k, way, 0.4 * k);
      },
    });
    things.sort((a, b) => a.at - b.at).forEach((x) => x.paint());

    // ---------- the story's own marks, over the model ----------
    const victim: P3 = t < LEAVE ? [0, 0.1, 0] : [amb[0], 0.98 * size, 0]; // the link starts from the victim, wherever they are
    const arc = (to: P3, k: number): P3 => {
      const l = Math.hypot(to[0] - victim[0], to[2] - victim[2]);
      return [victim[0] + (to[0] - victim[0]) * k, victim[1] + (to[1] - victim[1]) * k + Math.sin(Math.PI * k) * Math.min(3.1, l * 0.36), victim[2] + (to[2] - victim[2]) * k];
    };
    const link = (to: P3, gone: number, turn: number) => {
      const on = (1 - gone) * scene;
      const drawn = inOut(ramp(t, LINK, TOLD));
      if (drawn <= 0 || on <= 0) return;
      // the link is a run of dots; once it has arrived, a pulse keeps travelling along it
      const n = small ? 34 : 56;
      const f = ((t - TOLD) / 2.2 + turn) % 1;
      ctx.fillStyle = orange;
      for (let k = 0; k <= n * drawn; k++) {
        const q = see(arc(to, k / n));
        const lead = drawn < 1 ? Math.exp(-(((k / n - drawn) / 0.05) ** 2)) : still ? 0 : Math.exp(-(((k / n - f) / 0.045) ** 2)) * Math.sin(Math.PI * f);
        const z = (small ? 1.9 : 2.5) + lead * 3;
        ctx.globalAlpha = on * (0.75 + 0.25 * lead);
        ctx.beginPath();
        ctx.arc(q[0], q[1], z / 2, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const cabTop: P3 = [cab[0], 0.6 * size, cab[2]];
    const ambTop: P3 = [amb[0], 0.98 * size, 0];
    link(house, 0, 0);
    link(cabTop, ramp(t, CAB_IN - 0.9, CAB_IN - 0.1), 0.35);
    link(ambTop, ramp(t, AMB_IN - 1, AMB_IN - 0.2), 0.7);

    // whoever is reached answers once: a ring that lies on the ground
    const answer = (x: number, z: number, when: number) => {
      const p = ramp(t, when, when + 1.2);
      if (p <= 0 || p >= 1) return;
      const r = 0.7 + out(p) * 1.7;
      ctx.strokeStyle = css(ORANGE, (1 - p) * 0.85 * scene);
      ctx.lineWidth = 1.8;
      poly(HEX.map((h) => see([x + h[0] * r, 0.05, z + h[1] * r])));
      ctx.stroke();
    };
    answer(0, 0, 1);
    answer(HOUSE[0], HOUSE[1], TOLD);
    answer(CAB[0], CAB[1], TOLD);
    answer(HOSP_GATE[0], 0, TOLD);
    answer(0, 0, CAB_IN);
    answer(HOSP[0], HOSP[1], HOME);
    answer(HOUSE[0], HOUSE[1], HOME + 0.35);

    // the crash: a pin that drops, lands and settles
    const pin = ramp(t, 0.7, 1.15) * (1 - ramp(t, LEAVE, LEAVE + 0.5)) * scene;
    const foot = see([0, 0.05, 0]);
    if (pin > 0) {
      const fall = (1 - pop(ramp(t, 0.7, 1.35))) * 34;
      const k = small ? 0.8 : 1;
      ctx.save();
      ctx.globalAlpha = pin;
      ctx.translate(foot[0], foot[1] - fall);
      ctx.scale(k, k);
      ctx.fillStyle = orange;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-3, -9, -11, -13, -11, -22);
      ctx.arc(0, -22, 11, Math.PI, 0);
      ctx.bezierCurveTo(11, -13, 3, -9, 0, 0);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(0, -22, 4.2, 0, 7);
      ctx.fill();
      ctx.restore();
    }

    // names: they rise a few pixels as they appear, on a halo of the page colour
    ctx.font = `600 ${small ? 13 : 14.5}px ${st.fontFamily}`;
    const name = (text: string, q: [number, number], on: number, dy: number, dx = 0, align: CanvasTextAlign = "center") => {
      if (on <= 0) return;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.globalAlpha = on * scene;
      const y = q[1] + dy + (1 - on) * 6;
      // a name never runs into the faded edge of the picture
      const wide = ctx.measureText(text).width;
      const edge = small ? 18 : 60;
      const left = align === "left" ? 0 : align === "right" ? wide : wide / 2;
      const x = Math.max(edge + left, Math.min(W - edge - (wide - left), q[0] + dx));
      ctx.strokeStyle = css(page, 0.9);
      ctx.lineWidth = 5;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = css(ink);
      ctx.fillText(text, x, y);
      ctx.globalAlpha = 1;
    };
    const below = small ? 20 : 27;
    name("Crash", foot, ramp(t, 1.3, 1.8) * (1 - ramp(t, LEAVE - 0.4, LEAVE)), small ? -20 : -23, small ? 14 : 18, "left");
    name("Family", see(house), ramp(t, TOLD, TOLD + 0.5), small ? -10 : -13, small ? -10 : -14, "right");
    name("Nearest cab", see([cab[0], 0, cab[2]]), ramp(t, FOUND + 0.1, FOUND + 0.6) * (1 - ramp(t, LEAVE - 0.5, LEAVE)), below, small ? 16 : 22, "right"); // the two names open away from each other, so they never meet at the crash
    name("Ambulance", see([amb[0], 0, 0]), ramp(t, TOLD, TOLD + 0.5) * (1 - ramp(t, HOME - 0.9, HOME - 0.4)), below, small ? -16 : -22, "left");
    name("Hospital", see(hosp), ramp(t, LEAVE, LEAVE + 0.5), small ? -8 : -10);
  };

  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (sway > 1) slow = Math.max(0, slow + (dt > 0.024 ? 1 : -1));
    if (slow > 45 && detail > 0.65) {
      detail -= 0.18;
      slow = 0;
    }
    sway += dt;
    clock += dt;
    if (held >= 0) clock = Math.min(clock, HOLD[held]);
    else if (clock >= END) clock = 0;
    const st = stageAt(clock);
    // the view is the heaviest thing here: it turns slowly and never overshoots
    const k = 1 - Math.exp(-dt * 1.1);
    for (const key of ["yaw", "zoom", "x", "z"] as const) cam[key] += (VIEW[st][key] - cam[key]) * k;
    const near = 1 - Math.exp(-dt * 10);
    if (over) {
      if (ptr.k < 0.02) Object.assign(ptr, over);
      ptr.x += (over.x - ptr.x) * near;
      ptr.y += (over.y - ptr.y) * near;
    }
    ptr.k += ((over ? 1 : 0) - ptr.k) * (1 - Math.exp(-dt * 5));
    if (!grab) drag *= Math.exp(-dt * 1.3);
    tell(st, ramp(clock, START[st], HOLD[st]));
    draw();
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  const size = () => {
    if (!cv.clientWidth || (cv.clientWidth === W && cv.clientHeight === H)) return;
    W = cv.clientWidth;
    H = cv.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };
  size();
  const pick = (i: number) => {
    held = i;
    if (i < 0) return;
    if (still) {
      clock = HOLD[i];
      Object.assign(cam, VIEW[i]);
      tell(i, 1);
      draw();
    } else if (stageAt(clock) !== i) clock = START[i];
  };

  const move = (e: PointerEvent) => {
    const b = cv.getBoundingClientRect();
    over = { x: e.clientX - b.left, y: e.clientY - b.top };
    if (!grab) return;
    if (Math.abs(e.clientX - grab.x) > 6) grab.moved = true;
    drag = Math.max(-55, Math.min(55, grab.from - ((e.clientX - grab.x) / W) * 95));
  };
  const down = (e: PointerEvent) => {
    if (still) return;
    move(e);
    grab = { x: e.clientX, from: drag, moved: false };
    if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") over = null;
    if (grab && !grab.moved) clock = START[(stageAt(clock) + 1) % 3];
    grab = null;
  };
  const cancel = () => {
    grab = null;
    over = null;
  };
  const leave = () => {
    over = null;
  };
  cv.addEventListener("pointermove", move, { passive: true });
  cv.addEventListener("pointerdown", down);
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", cancel);
  cv.addEventListener("pointerleave", leave);
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  const mode = new MutationObserver(() => draw());
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !still) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    },
    { threshold: 0.25 }, // the story waits until the model can be seen
  );
  io.observe(cv);
  if (still) tell(1, 1);

  return {
    pick,
    stop: () => {
      visible = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      mode.disconnect();
      io.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", cancel);
      cv.removeEventListener("pointerleave", leave);
    },
  };
}

export default function HexCity({ icons }: { icons: ReactNode[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const city = useRef<ReturnType<typeof runCity> | null>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = runCity(cv, (s, part) => {
      setStage(s); // React ignores it while the stage is the same
      bars.current.forEach((b, i) => {
        if (b) b.style.transform = `scaleX(${i === s ? part.toFixed(4) : 0})`;
      });
    });
    city.current = g;
    return () => {
      g.stop();
      city.current = null;
    };
  }, []);

  return (
    <div className="mt-6 md:mt-8">
      <canvas
        ref={ref}
        role="img"
        aria-label="A small neighbourhood drawn in dots on a grid of hexagons. A crash lights one tile. A search spreads ring by ring to the nearest cab, and one location link goes to the ambulance, the cab and the family. The cab and the ambulance drive in together, the cab arrives first and hands over, and the ambulance takes the victim to the hospital while the family follows."
        className="hex-town relative left-1/2 -mt-6 md:-mt-8 block h-[23rem] w-screen -translate-x-1/2 cursor-grab touch-pan-y text-fg active:cursor-grabbing sm:h-[clamp(28rem,37vw,36rem)]"
      />
      <div className="relative -mt-2 grid gap-4 md:grid-cols-3">
        {stages.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.08}>
            <Tilt className="h-full">
              <Link
                href={s.href}
                onPointerEnter={(e) => e.pointerType === "mouse" && city.current?.pick(i)}
                onPointerLeave={() => city.current?.pick(-1)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && city.current?.pick(i)}
                onBlur={() => city.current?.pick(-1)}
                className="hairline group flex h-full flex-col rounded-3xl p-6"
              >
                <span className="flex items-center gap-3">
                  <span className={`transition-colors duration-700 [&>svg]:h-6 [&>svg]:w-6 ${stage === i ? "text-accent" : "text-fg/35"}`}>{icons[i]}</span>
                  <h3 className="text-xl font-semibold tracking-tight">{s.name}</h3>
                </span>
                <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-fg/60">{s.line}</p>
                {/* the rule fills as the model plays this stage */}
                <span className="relative mt-5 flex items-center justify-between border-t border-fg/[0.08] pt-3.5 text-[15px] text-fg/55">
                  <span
                    aria-hidden
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    className="absolute inset-x-0 -top-px h-px origin-left bg-brand-orange"
                    style={{ transform: "scaleX(0)" }}
                  />
                  {s.status}
                  <span className="text-base text-link transition-transform group-hover:translate-x-1">›</span>
                </span>
              </Link>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
