"use client";

// Shown in place of a page if something on it fails while running, so a visitor never
// lands on a blank screen. No details of the failure are shown.
export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="tone tone-home grid min-h-[70vh] place-items-center px-5 pt-32 pb-24 text-center">
      <div>
        <h1 className="headline text-4xl md:text-5xl">This page did not load properly.</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-fg/55">Please try again. If it keeps happening, reload the site.</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-[22px] py-2 text-[17px] text-cta-ink transition-colors hover:bg-cta-hover active:scale-[0.98]"
          >
            Try again
          </button>
          {/* a full reload on purpose: it clears whatever state caused the failure */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="px-3 py-2 text-[17px] text-link hover:underline">
            Go to Home ›
          </a>
        </div>
      </div>
    </div>
  );
}
