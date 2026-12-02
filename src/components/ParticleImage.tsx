"use client";

import { useEffect, useRef, useState } from "react";

/*
  Particle picture (three.js). A picture is redrawn as tens of thousands of dots, grouped into
  irregular panels. Touch it with the cursor (or a finger) and the panels nearby break away as
  rigid pieces, spinning off in the direction of the hit, the way bodywork does in a crash.
  Then they drift back and the picture rebuilds. It also assembles from pieces on arrival.

  It stays a plain still image when that is the better experience:
    - the visitor asks for reduced motion,
    - the device is a slow phone, or has no WebGL,
    - or the first frames turn out to be too slow (then it switches back by itself).
  three.js is loaded only when the effect is actually going to run.
*/

type Mode = "still" | "live";

// `hot` marks spots in the picture (in its own pixel coordinates, "x,y;x,y;...") that light up orange
// while the picture is being touched: here, the car's sensors switching on at the moment of impact.
export default function ParticleImage({
  src,
  width,
  height,
  alt,
  className = "",
  hot = "",
  hotRadius = 30,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  className?: string;
  hot?: string;
  hotRadius?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("still");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const phone = window.matchMedia("(pointer: coarse)").matches;
    // only truly weak phones are ruled out up front; any other device is judged by its first second of frames
    const slowPhone = phone && ((nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || slowPhone) return;

    let dead = false;
    let stop = () => {};

    (async () => {
      // 1. read the picture into dots
      const img = new Image();
      img.src = src;
      try {
        await img.decode();
      } catch {
        return;
      }
      const gw = phone ? 300 : 520; // sample grid: about 30,000 dots on a phone, up to 90,000 on a computer
      const gh = Math.round((gw * height) / width);
      const off = document.createElement("canvas");
      off.width = gw;
      off.height = gh;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.drawImage(img, 0, 0, gw, gh);
      const px = o.getImageData(0, 0, gw, gh).data;
      const aspect = width / height;
      const tx: number[] = [];
      const ty: number[] = [];
      const col: number[] = [];
      const alp: number[] = [];
      for (let y = 0; y < gh; y++)
        for (let x = 0; x < gw; x++) {
          const i = (y * gw + x) * 4;
          const a = px[i + 3] / 255;
          if (a < 0.16 || tx.length >= 90000) continue;
          tx.push((x / gw - 0.5) * 2 * aspect);
          ty.push((0.5 - y / gh) * 2);
          col.push(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
          alp.push(a);
        }
      const n = tx.length;
      if (!n || dead) return;
      // which dots belong to a sensor
      const spots = hot
        .split(";")
        .filter(Boolean)
        .map((q) => q.split(",").map(Number));
      const sens = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const ix = (tx[i] / (2 * aspect) + 0.5) * width;
        const iy = (0.5 - ty[i] / 2) * height;
        for (const [sx, sy] of spots) {
          const d = Math.hypot(ix - sx, iy - sy);
          if (d < hotRadius) sens[i] = Math.max(sens[i], Math.min(1, (hotRadius - d) / (hotRadius * 0.3)));
        }
      }

      // 2. three.js scene: one Points object, drawn with a tiny shader
      const THREE = await import("three");
      if (dead) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
      } catch {
        return; // no WebGL: keep the still image
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 0);
      const cv = renderer.domElement;
      cv.className = "absolute inset-0 h-full w-full";
      cv.setAttribute("aria-hidden", "true");
      el.appendChild(cv);

      const scene = new THREE.Scene();
      const cam = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0, 10);
      cam.position.z = 1;
      const pos = new Float32Array(n * 3);

      // Panels: jittered seed points, each dot belongs to its nearest seed, so the pieces are
      // irregular like broken bodywork. A panel moves as one rigid piece: an offset and a turn.
      const cols = phone ? 18 : 30;
      const rows = phone ? 10 : 17;
      const F = cols * rows;
      const seedX = new Float32Array(F);
      const seedY = new Float32Array(F);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          seedX[r * cols + c] = ((c + 0.5 + (Math.random() - 0.5) * 0.85) / cols - 0.5) * 2 * aspect;
          seedY[r * cols + c] = (0.5 - (r + 0.5 + (Math.random() - 0.5) * 0.85) / rows) * 2;
        }
      const owner = new Uint16Array(n);
      const cx = new Float32Array(F);
      const cy = new Float32Array(F);
      const count = new Float32Array(F);
      for (let i = 0; i < n; i++) {
        const gc = Math.min(cols - 1, Math.max(0, Math.floor((tx[i] / (2 * aspect) + 0.5) * cols)));
        const gr = Math.min(rows - 1, Math.max(0, Math.floor((0.5 - ty[i] / 2) * rows)));
        let best = 0;
        let bestD = Infinity;
        for (let r = Math.max(0, gr - 1); r <= Math.min(rows - 1, gr + 1); r++)
          for (let c = Math.max(0, gc - 1); c <= Math.min(cols - 1, gc + 1); c++) {
            const k = r * cols + c;
            const d = (tx[i] - seedX[k]) ** 2 + (ty[i] - seedY[k]) ** 2;
            if (d < bestD) {
              bestD = d;
              best = k;
            }
          }
        owner[i] = best;
        cx[best] += tx[i];
        cy[best] += ty[i];
        count[best]++;
      }
      for (let k = 0; k < F; k++)
        if (count[k]) {
          cx[k] /= count[k];
          cy[k] /= count[k];
        }
      // each panel's state: offset (ox, oy), turn (ang) and their speeds; they start thrown apart
      const ox = new Float32Array(F);
      const oy = new Float32Array(F);
      const ang = new Float32Array(F);
      const vx = new Float32Array(F);
      const vy = new Float32Array(F);
      const va = new Float32Array(F);
      const spin = new Float32Array(F);
      for (let k = 0; k < F; k++) {
        ox[k] = (Math.random() - 0.5) * 1.8;
        oy[k] = (Math.random() - 0.5) * 1.4;
        ang[k] = (Math.random() - 0.5) * 2.4;
        spin[k] = Math.random() - 0.5;
      }
      const geo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute("position", posAttr);
      geo.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(col), 3));
      geo.setAttribute("aAlpha", new THREE.BufferAttribute(new Float32Array(alp), 1));
      geo.setAttribute("aHot", new THREE.BufferAttribute(sens, 1));
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        uniforms: { uSize: { value: 2 }, uInk: { value: new THREE.Color(0x0b2a55) }, uTint: { value: 1 }, uHot: { value: 0 } },
        vertexShader: `
          attribute vec3 aColor; attribute float aAlpha; attribute float aHot;
          uniform float uSize; uniform vec3 uInk; uniform float uTint; uniform float uHot;
          varying vec4 vCol;
          void main() {
            // orange sensor marks keep their colour; the line art takes the page's ink on light pages
            float warm = step(aColor.b * 1.25, aColor.r);
            vec3 c = mix(mix(aColor, uInk, uTint), vec3(0.953, 0.573, 0.0), warm);
            // sensors glow orange while the picture is being hit
            float lit = aHot * uHot;
            c = mix(c, vec3(0.953, 0.573, 0.0), lit);
            vCol = vec4(c, mix(aAlpha, max(aAlpha, 0.95), lit));
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = uSize * (1.0 + lit * 0.55);
          }`,
        fragmentShader: `
          varying vec4 vCol;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            gl_FragColor = vec4(vCol.rgb, vCol.a * smoothstep(0.5, 0.2, d));
          }`,
      });
      scene.add(new THREE.Points(geo, mat));

      const fit = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        mat.uniforms.uSize.value = Math.max(1.4, (w / gw) * 1.25) * dpr;
      };
      const ink = () => {
        mat.uniforms.uTint.value = document.documentElement.dataset.mode === "dark" ? 0 : 1;
      };
      fit();
      ink();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      const mo = new MutationObserver(ink);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

      // 3. the cursor pushes; every dot is on a spring back to its place
      const mouse = { x: 99, y: 99 };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const b = el.getBoundingClientRect();
        mouse.x = ((e.clientX - b.left) / b.width - 0.5) * 2 * aspect;
        mouse.y = (0.5 - (e.clientY - b.top) / b.height) * 2;
      };
      const leave = () => {
        mouse.x = 99;
        mouse.y = 99;
      };
      // a finger: a tap is a hit of its own, and a drag keeps hitting, also while the page scrolls
      let burst = 0;
      let lift = 0;
      const finger = (e: TouchEvent) => {
        const t = e.touches[0];
        if (!t) return;
        const b = el.getBoundingClientRect();
        mouse.x = ((t.clientX - b.left) / b.width - 0.5) * 2 * aspect;
        mouse.y = (0.5 - (t.clientY - b.top) / b.height) * 2;
        if (e.type === "touchstart") burst = 0.2;
        clearTimeout(lift);
      };
      const fingerUp = () => {
        clearTimeout(lift);
        lift = window.setTimeout(leave, 500); // the sensors stay lit for a moment after the finger lifts
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("touchstart", finger, { passive: true });
      el.addEventListener("touchmove", finger, { passive: true });
      el.addEventListener("touchend", fingerUp, { passive: true });
      el.addEventListener("touchcancel", fingerUp, { passive: true });

      const HIT = 0.2; // how close the cursor must come to a panel to knock it loose
      const prev = { x: 99, y: 99 };
      let raf = 0;
      let lit = 0;
      let visible = false;
      let frames = 0;
      let slowMs = 0;
      let last = 0;
      const frame = (now: number) => {
        if (dead) return;
        const dt = last ? now - last : 16;
        last = now;
        // watch the first second: if this device cannot keep up, go back to the still image
        if (frames < 60) {
          frames++;
          slowMs += dt;
          if (frames === 60 && slowMs / 60 > 34) {
            stop();
            setMode("still");
            return;
          }
        }
        // how fast the cursor is travelling: a faster hit throws the panels further
        const active = mouse.x < 50;
        const mvx = active && prev.x < 50 ? mouse.x - prev.x : 0;
        const mvy = active && prev.y < 50 ? mouse.y - prev.y : 0;
        prev.x = mouse.x;
        prev.y = mouse.y;
        const speed = Math.max(burst, Math.min(0.25, Math.hypot(mvx, mvy)));
        burst *= 0.8;
        // sensors switch on quickly under the cursor and fade slowly after it leaves, with a soft pulse
        lit += ((active ? 1 : 0) - lit) * (active ? 0.14 : 0.02);
        mat.uniforms.uHot.value = lit * (0.82 + 0.18 * Math.sin(now / 170));
        for (let k = 0; k < F; k++) {
          if (active) {
            const dx = cx[k] + ox[k] - mouse.x;
            const dy = cy[k] + oy[k] - mouse.y;
            const d = Math.hypot(dx, dy) || 0.001;
            if (d < HIT) {
              const s = 1 - d / HIT;
              const kick = 0.006 + speed * 0.45;
              vx[k] += ((dx / d) * kick + mvx * 0.3) * s;
              vy[k] += ((dy / d) * kick + mvy * 0.3) * s;
              va[k] += spin[k] * (0.04 + speed * 1.2) * s;
            }
          }
          // a weak spring home, so pieces hang apart for a moment before the picture rebuilds
          vx[k] = (vx[k] - ox[k] * 0.011) * 0.93;
          vy[k] = (vy[k] - oy[k] * 0.011) * 0.93;
          va[k] = (va[k] - ang[k] * 0.011) * 0.93;
          ox[k] += vx[k];
          oy[k] += vy[k];
          ang[k] += va[k];
        }
        // every dot rides on its panel
        for (let i = 0; i < n; i++) {
          const k = owner[i];
          const lx = tx[i] - cx[k];
          const ly = ty[i] - cy[k];
          const co = Math.cos(ang[k]);
          const si = Math.sin(ang[k]);
          pos[i * 3] = cx[k] + ox[k] + co * lx - si * ly;
          pos[i * 3 + 1] = cy[k] + oy[k] + si * lx + co * ly;
        }
        posAttr.needsUpdate = true;
        renderer.render(scene, cam);
        if (visible) raf = requestAnimationFrame(frame);
      };
      // Phones take the graphics context away under memory pressure or after a long time in the
      // background. The canvas would then stay blank, so go back to the still picture.
      const lost = (e: Event) => {
        e.preventDefault();
        stop();
        setMode("still");
      };
      cv.addEventListener("webglcontextlost", lost);
      const io = new IntersectionObserver(([e]) => {
        const was = visible;
        visible = e.isIntersecting;
        if (visible && !was) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(el);

      stop = () => {
        dead = true;
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        mo.disconnect();
        clearTimeout(lift);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("touchstart", finger);
        el.removeEventListener("touchmove", finger);
        el.removeEventListener("touchend", fingerUp);
        el.removeEventListener("touchcancel", fingerUp);
        cv.removeEventListener("webglcontextlost", lost);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        // dispose() alone keeps the context alive until the browser collects it; a phone allows only
        // a few, so coming back to this page several times could run out and crash the tab
        renderer.forceContextLoss();
        cv.remove();
      };
      setMode("live");
    })();

    return () => {
      dead = true;
      stop();
    };
  }, [src, width, height, hot, hotRadius]);

  return (
    <div ref={host} data-no-fluid className={`relative touch-pan-y ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      {/* the still image: shown on its own when the effect is off, and kept for screen readers when it is on */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={width} height={height} className={`ink-on-light h-full w-full object-contain transition-opacity duration-500 ${mode === "live" ? "opacity-0" : "opacity-100"}`} />
    </div>
  );
}
