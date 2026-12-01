"use client";

import { useSyncExternalStore } from "react";

type Mode = "light" | "dark";

// The mode lives on <html data-mode>, set before paint by the inline script in the layout.
function read(): Mode {
  return document.documentElement.dataset.mode === "light" ? "light" : "dark";
}
function subscribe(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => obs.disconnect();
}

export default function ModeToggle({ className = "" }: { className?: string }) {
  const mode = useSyncExternalStore<Mode>(subscribe, read, () => "dark");
  const next: Mode = mode === "dark" ? "light" : "dark";

  function flip() {
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem("trata-mode", next);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`grid h-8 w-8 place-items-center rounded-full border border-fg/15 text-fg/75 transition-colors hover:border-fg/30 hover:text-fg ${className}`}
    >
      {mode === "dark" ? (
        // moon
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      ) : (
        // sun
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </svg>
      )}
    </button>
  );
}
