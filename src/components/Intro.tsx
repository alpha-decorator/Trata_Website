"use client";

// The opening of the Home page, once per visit: a plain screen (black on the light site, white on
// the dark site) with the word TRATA as a window onto the page.
// Two builds of the same picture, chosen by screen width in globals.css (.intro):
//   - laptops: the word is blended with the page and grows until the page fills the screen;
//   - phones and tablets: the word is cut out with an SVG mask, eases forward, and the screen dissolves.
//     (Blending a full-screen fixed layer did not paint reliably at phone size, and nothing zooms
//     there, so the mask costs nothing.)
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
      <span className="intro-word intro-blend">TRATA</span>
      <svg className="intro-cut" width="100%" height="100%">
        <defs>
          <mask id="intro-cut">
            <rect width="100%" height="100%" fill="#fff" />
            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="intro-word intro-hole" fill="#000">
              TRATA
            </text>
          </mask>
        </defs>
        <rect width="100%" height="100%" className="intro-fill" mask="url(#intro-cut)" />
      </svg>
    </div>
  );
}
