"use client";

// The opening of the Home page, once per visit: a black screen with the word TRATA cut out of it.
// The page shows through the letters; the word grows until the whole page is on show.
// It is plain CSS (see .intro in globals.css). A script in layout.tsx marks <html data-intro="done">
// when the visit has already seen it, and reduced motion hides it.
export default function Intro() {
  return (
    <div
      aria-hidden
      className="intro"
      onAnimationEnd={(e) => {
        if (e.animationName === "intro-out") document.documentElement.dataset.intro = "done";
      }}
    >
      <svg width="100%" height="100%">
        <defs>
          <mask id="intro-cut">
            <rect width="100%" height="100%" fill="#fff" />
            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="intro-word" fill="#000">
              TRATA
            </text>
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="#000" mask="url(#intro-cut)" />
      </svg>
    </div>
  );
}
