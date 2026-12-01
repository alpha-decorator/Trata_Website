"use client";

// The opening of the Home page, once per visit, the same on every screen size: a plain screen
// (black on the light site, white on the dark site) with the word TRATA as a window onto the page.
// The word grows until the whole page is on show. Plain CSS (see .intro in globals.css).
// A script in layout.tsx marks <html data-intro="done"> when the visit has already seen it, and
// reduced motion hides it.
export default function Intro() {
  return (
    <div
      aria-hidden
      className="intro"
      onAnimationEnd={(e) => {
        if (e.animationName === "intro-out") document.documentElement.dataset.intro = "done";
      }}
    >
      <span className="intro-word">TRATA</span>
    </div>
  );
}
