"use client";

// The opening of the Home page, once per visit, the same on every screen size: a plain screen
// (black on the light site, white on the dark site) with the word TRATA as a window onto the page.
// The word grows until the whole page is on show. Plain CSS (see .intro in globals.css).
// The letters are drawn as SVG text with thick round-joined outlines, which is what gives them
// soft corners; stacked outlines in different greys make the glass edge.
// A script in layout.tsx marks <html data-intro="done"> when the visit has already seen it, and
// reduced motion hides it.

// one copy of the word; `w` is the outline width, so a wider copy shows as a band around a narrower one
function Word({ paint, w }: { paint: string; w: number }) {
  return (
    <text x="500" y="262" fill={paint} stroke={paint} strokeWidth={w}>
      TRATA
    </text>
  );
}

export default function Intro() {
  return (
    <>
      <div
        aria-hidden
        className="intro"
        onAnimationEnd={(e) => {
          if (e.animationName === "intro-out") document.documentElement.dataset.intro = "done";
        }}
      >
        {/* the clear letters, with a smoky band just inside their edge */}
        <svg className="intro-word" viewBox="0 0 1000 340">
          <Word paint="var(--intro-band-2)" w={15} />
          <Word paint="var(--intro-band-1)" w={12.5} />
          <Word paint="var(--intro-glass)" w={10} />
        </svg>
      </div>
      {/* a thin lit rim just outside the letters, and a faint sheen across the screen */}
      <div aria-hidden className="intro-rim">
        <svg className="intro-word" viewBox="0 0 1000 340">
          <Word paint="var(--intro-lit)" w={16.5} />
          <Word paint="var(--intro-clear)" w={15} />
        </svg>
      </div>
    </>
  );
}
