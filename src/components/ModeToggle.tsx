"use client";

import { useSyncExternalStore, type MouseEvent } from "react";

type Mode = "light" | "dark";

// The edge of the spreading mode is a soft, uneven shape, like water let onto a table, and it
// is different on every switch: a few waves of random size, count and drift are laid round the
// circle, and they slide as it grows, so the edge swells and pulls in while it spreads. Returns
// the clip shapes for the animation, from a dot at (x, y) to past the furthest corner.
const POINTS = 84;
const FRAMES = 22;
const WOBBLE = 0.3; // the waves together never pull the edge in by more than this share
function waterFrames(x: number, y: number, reach: number) {
  const raw = Array.from({ length: 5 }, () => ({
    lobes: 2 + Math.floor(Math.random() * 6),
    size: 0.3 + Math.random(),
    at: Math.random() * Math.PI * 2,
    drift: (Math.random() * 2 - 1) * 5,
  }));
  const sum = raw.reduce((n, w) => n + w.size, 0);
  const waves = raw.map((w) => ({ ...w, size: (w.size / sum) * WOBBLE }));
  const full = (reach / (1 - WOBBLE)) * 1.03; // even the deepest dip clears the far corner
  const frames: string[] = [];
  for (let k = 0; k <= FRAMES; k++) {
    const t = k / FRAMES;
    const grown = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; // gentle start and finish
    const pts: string[] = [];
    for (let i = 0; i < POINTS; i++) {
      const a = (i / POINTS) * Math.PI * 2;
      const push = waves.reduce((n, w) => n + w.size * Math.sin(w.lobes * a + w.at + w.drift * t), 0);
      const r = full * grown * (1 + push);
      pts.push(`${(x + r * Math.cos(a)).toFixed(1)}px ${(y + r * Math.sin(a)).toFixed(1)}px`);
    }
    frames.push(`polygon(${pts.join(", ")})`);
  }
  return frames;
}

// The mode lives on <html data-mode>, set before paint by the inline script in the layout.
function read(): Mode {
  return document.documentElement.dataset.mode === "dark" ? "dark" : "light";
}
function subscribe(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => obs.disconnect();
}

export default function ModeToggle({ className = "" }: { className?: string }) {
  const mode = useSyncExternalStore<Mode>(subscribe, read, () => "light");
  const next: Mode = mode === "dark" ? "light" : "dark";

  function apply() {
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem("trata-mode", next);
    } catch {}
  }

  // The new mode spreads out from this button like water, with a different edge every time. It uses the browser's view transition
  // (a picture of the old page under the live new one, uncovered in a growing circle). Where
  // that is missing, or for reduced motion, the mode simply switches.
  function flip(e: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("mode-wipe");
    const vt = doc.startViewTransition(apply);
    vt.ready
      .then(() => {
        root.animate({ clipPath: waterFrames(x, y, reach) }, { duration: 1250, easing: "linear", pseudoElement: "::view-transition-new(root)" });
      })
      .catch(() => {});
    vt.finished.catch(() => {}).then(() => root.classList.remove("mode-wipe"));
  }

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`press grid h-11 w-11 place-items-center lg:h-8 lg:w-8 rounded-full text-fg/75 transition-colors hover:text-fg ${className}`}
    >
      {/* both marks are always there; the one not in use is small, blurred and clear, so a
          switch is a soft crossfade instead of one icon replacing the other (.icon-x) */}
      <span className="icon-x">
        <svg data-off={mode === "dark" ? undefined : ""} viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
        <svg data-off={mode === "dark" ? "" : undefined} viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </svg>
      </span>
    </button>
  );
}
