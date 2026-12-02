# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: static export into `out/` (`output: "export"`, `trailingSlash: true`, unoptimized images)
- `npm run lint`: ESLint (flat config)
- `npx tsc --noEmit -p .`: typecheck
- Python's server cannot find the page-data files Next asks for when a link is tapped (`__next.<page>.__PAGE__.txt`, stored as `__next.<page>/__PAGE__.txt`), so every link does a full reload there and the console fills with 404s. That is local only: Cloudflare serves them. Ignore those 404s, or use a server that maps the name, when testing link-to-link behaviour.
- No test suite. Check changes by building and viewing `out/`, for example `python -m http.server 8731 --bind 127.0.0.1 --directory out`. On Windows, stop that server before rebuilding, or the build fails with EBUSY on `out/`.

## Deploy

`wrangler.jsonc` deploys to Cloudflare: it runs `npm run build` and serves `./out` as static assets. The live domain is thetrata.com, and pushing to `main` may redeploy it. Ask before committing or pushing.

## Security and robustness

- `public/_headers` sets the security headers Cloudflare sends with every file (Content-Security-Policy, no framing, no sniffing, HSTS, `X-Robots-Tag: noindex`). The policy allows only the site's own files. If you ever load anything from another site (a font, a script, an embed, analytics), add it there or the browser will block it. `'unsafe-inline'` for scripts and styles has to stay: the static export and the animations write them into the page.
- `src/app/error.tsx` replaces a page that fails while running, so a visitor never gets a blank screen.
- **Phones (the user reported occasional crashes and animations not showing, Dec 2026):** on touch devices (`@media (pointer: coarse)` at the end of `globals.css`) backdrop blur is switched off for panels (`.bp-card`, `.backdrop-blur*`) and `Reveal` skips its blur; only the header and `.glass-pill` keep real blur. Do not add more blurred layers for phones. `ParticleImage` must call `renderer.forceContextLoss()` when it stops and must fall back to the still picture on `webglcontextlost`; without these, returning to How it works several times can exhaust a phone's WebGL contexts.

## Content rules

- **All copy lives in `src/data/site.ts`** (team and faculty are in `src/data/team.ts`). Pages render from these data files.
- **Patent limit:** until the IIT Madras provisional patent is filed, keep every claim at pitch-deck level. Never describe node wiring, bus layout, the fusion method, thresholds or model internals. `robots: noindex` in `src/app/layout.tsx` must stay.
- **Facts:** ask the user before adding or changing any uncertain fact: names, roles, designations, numbers or sources.
- **Response architecture** (all copy and animations follow it):
  1. The crash is detected.
  2. One live location link goes first to the ambulance, the nearest verified cab driver (found by a hexagon-ring search) and one family member.
  3. The ambulance and the cab move in parallel. There is no "primary/secondary".
  4. The cab reaches the victim first and hands over to the ambulance; its link then closes and its location access is removed.
  5. The ambulance takes the victim to the hospital.

## Architecture

**Pages** (`src/app/*/page.tsx`): one route per stage of the story.
- Each page ends with a `NextPanel` that points to the next page, so the site reads as a sequence. Under its buttons, `PageTrail.tsx` adds Previous and Next links (the user asked for both), in the order Home, then `pages` from `site.ts`.
- `pages` in `site.ts` drives the header and the footer. Entries with `header: false` (Discovery) appear only in the footer and are reached from links inside pages.

**Shared frame** (`src/components/ui.tsx`): `PageHero`, `SectionHeader`, `Button` and `NextPanel`. Use these rather than hand-rolled heroes or CTAs, so every page looks like the same company.

**Light/dark mode and per-page tones** (`src/app/globals.css`):
- **Mode switch:** `<html data-mode="dark|light">` holds the mode. Light is the default (the user asked for this; the device setting is ignored). An inline script in `layout.tsx` sets it before first paint from localStorage `trata-mode`. `ModeToggle.tsx` flips it.
- **Dark mode:** Apple's dark: black or near-black pages (`#000` / `#0b0b0c`), flat graphite tiles (`#161617` / `#1c1c1e`) with a one-pixel hairline, near-white ink, and only faint glows. No navy, brown or tinted pages.
- **Touch:** every cursor effect must also answer a finger, because the user checks the site on a phone. `FluidCursor` follows a touch, `ParticleText` plays one light sweep on a tap, the particle car breaks on a tap or drag, `Tilt` and `Flip3D` follow a finger, and `Cylinder` and `Flythrough` run on phones too (they use `useCompact` for sizing). When adding an effect, give it a touch path.
- **Tablet and phone:** check at 390px and about 820px, every time; the user insists every change works on phone and tablet. Watch large figures in multi-column rows at tablet width (the Problem figures crowded each other until they were given a `clamp()` size). The header menu is the hamburger below 1024px. `body` has `overflow-x: clip` so tilted or flying elements cannot cause sideways scroll.
- **Look:** apple.com's calm layout and its glass. Pages are white or `#f5f5f7` (black or near-black in dark mode) with a very faint coloured light at the top (`--ambient` on `.tone`). The palette is black, white, greys and one flat orange (`--accent`). There is NO blue: the user said blue made the site look worse (Dec 2026), so buttons are solid ink (`bg-cta text-cta-ink`: black on light pages, white on dark) and links are ink with a `›`. Use `Button` from `ui.tsx`.
- **Glass:** tiles (`.hairline`, `.hairline-light`) are translucent with a lit top edge (`--glass-hi`), a hairline border and a soft shadow. Real backdrop blur is kept to the floating header (`.glass-bar`, a rounded bar detached from the top that opens into the phone menu) and the second button (`.glass-pill`), so phones stay fast.
- **No template look (the user asked in Dec 2026 to remove everything that reads as AI-made):** no gradient text (`.text-gradient*` are now flat colours), no pill badges in heroes (`Pill` is a line of text), no icons in tinted squares, no shouting uppercase labels (`.eyebrow` is sentence case), no glows on light pages, modest corner radii (`--radius-2xl`/`3xl` are reduced in `@theme`). The typeface is Geist with Geist Mono (`--font-body`, `--font-code`), set large and tight in headings; not Inter. Labels over headings (`.eyebrow`) are quiet grey, not orange. Keep every motion effect; the user likes those.
- **3D market model (`MarketStack.tsx`):** on Market, TAM, SAM and SOM are three solid plates in CSS 3D, each with area in proportion to its number. It turns with scroll and follows the cursor or a finger.
- **Page tones:** every page wrapper is `className="tone tone-<page>"`. Each tone defines its own `--page`/`--fg`/`--sub`/`--surface` for both modes, so pages differ but stay one brand.
- **Colours in code:** use the token utilities (`bg-page`, `text-fg`, `text-fg/60`, `border-fg/10`, `text-accent`, `text-sub`, `bg-surface`), not hard-coded hex or `text-white`/`bg-white`. Inside SVG, use `var(--fg)` and friends.
- **Shared classes:**
  - `.hairline` is the standard card (glass on dark, paper on light).
  - `.text-gradient` / `.text-gradient-orange` are flat ink and flat orange (the names are historical).
  - `.scene` is for animated scenes (the walkthrough and hero console): it follows the mode, a grey-and-white tile on light pages and a navy screen in dark mode. Inside it use `var(--fg)`, `var(--page)`, `var(--surface)`, `var(--ok)`, `var(--bad)` and the `fg`/`page` utilities, never fixed white (the user asked that animations not be black on a white page).
  - `.screen` forces the dark token set inside it. Nothing uses it now: the user wants no dark blocks on light pages, so panels are translucent glass (`border-fg/10 bg-surface/50 backdrop-blur-md`) and line-art images take `ink-on-light`.
- **Recognition:** `recognition` in `site.ts` (Nirmaan pre-incubation, UpScale 2026) renders through `Recognition.tsx` on Home (slim band under the hero) and Team. Only founder-confirmed facts go there.
  - The `dark:` variant is bound to `data-mode`, not to `prefers-color-scheme`.

**Animations:**
- **`useStepClock`:** one requestAnimationFrame clock returning `{ step, p, clock }`. Scenes (`HowItWorks.tsx`, the 7-step walkthrough used on Home and /how-it-works/) are pure functions of that state, so Pause freezes everything exactly.
- **Rules for the clock:**
  - It ticks only while in view.
  - Reduced motion starts it paused.
  - `?step=N` deep-links a paused step.
  - Use `phase`, `along` and `pathD` from the same file for motion.
- **`ParallelDemo.tsx`** (Respond page) is a separate click-through version of the same story.
- **Phones:** `useCompact()` (`useCompact.ts`, true below 640px) switches scenes to a readable framing. `HowItWorks` keeps one 1000 x 600 scene and moves a portrait camera (`CAM_W` x `CAM_H` viewBox) over it step by step, with text scaled by `k`; `ParallelDemo` swaps its `WIDE` layout for `TALL`. When adding scene elements, check both framings.
- **Section effects (`src/components/fx.tsx`):** one distinct effect per section, so no two feel the same: `CursorReveal` (Home hero), `ParticleText` (Home numbers), `ClipReveal` (walkthrough), `Tilt` (link cards), `Flip3D` (Detect box), `Cylinder` (Market USP), `Genie` (`NextPanel`), `Flythrough` (Problem, the seven gaps) and `Hyperspace` (the black tile at the end of Home). The tenth, the "agentic build", is `SerialMonitor.tsx` on Detect: three cursors type the log together. Smaller touches: `BlurWords` (every `PageHero` headline), `ScrollWords` (Problem quote), `Ticker` (Market sizes), `.fx-beam` (Roadmap current phase); `ClipReveal` is reused on Team cards, `Tilt` on Discovery sticky notes and `Flip3D` on the Respond phone. The small glass "From impact to aid." tile with `Hyperspace` is on Home only. On Detect, every card is wrapped in `AgentBuild` (a labelled cursor fills the card in) instead of `Reveal`.
- **Fluid cursor:** one subtle `FluidCursor` (mounted in `layout.tsx`) follows the mouse over plain page areas only. The user found the orange tint annoying on cards and animations, so it switches off over the header, cards, panels, pictures and scenes (`FLUID_OFF` in `fx.tsx`), and there is no cursor glow on cards. Mark anything else `data-no-fluid`. The old per-hero `CursorReveal` is no longer used.
- **Numbers:** two effects, chosen by the user (Dec 2026). The accident figures (Home and Problem, from `headlineStats`) use `Roll3D`: each character stands up in 3D, one after the other, while the figure counts up from 1; afterwards it only turns in 3D (with a solid edge) under the cursor or finger. The number must never change on a click or tap: the user found that odd, and also rejected spinning digit drums. Every other figure (Market, Roadmap, Discovery) uses `ParticleText`, which despite the name is quiet: it comes into focus from a blur, counts up from 1 with `count`, and one light sweep (`.fx-sheen`) passes on hover or tap. The old particle scatter was removed as too dramatic; do not bring it back.
- **Fieldnotes screenshots:** `FieldnotesShots.tsx` on Discovery shows four real screens from `public/fieldnotes/` (switching tabs dissolves the old screen into small floating pieces, and the first screen drifts together when it scrolls into view; this is where the old floating-particle look lives now, by the user's choice), each in a light and a `-dark` version that follows the site's mode. They were taken from the local Fieldnotes copy (`../CD website`) with a throwaway account, so they show only the built-in example customers. Never publish screens with real interviewees.
- **Home opening (`Intro.tsx`, `.intro` and `.intro-rim` in `globals.css`):** a plain screen with TRATA as a window onto the page; the word grows at an even pace until it is the page. It is the same zoom on phones, tablets and laptops (the user first asked for a calmer phone version, then asked for the zoom everywhere, Dec 2026). The screen is the opposite of the page for contrast: black on the light site, white on the dark site. The user then asked for it to be "glassy" with slightly curved edges: the word is SVG text with thick round-joined outlines (soft corners), stacked outlines in greys make a smoky band inside the edge, and a second layer (`.intro-rim`, the opposite blend) adds a thin lit rim and a faint sheen. Built with `mix-blend-mode` (multiply and screen; the screen itself is pure black or white, or the page ghosts through) and a plain transform, so it stays fluid. The two layers must stay siblings: a shared wrapper with opacity would isolate the blending. `transform-origin` sits on the crossbar of the middle A so the zoom ends fully clear. Keep it brisk (about 2.5 s). The header fades in after it. Plain CSS, once per visit and only when the visit starts on Home (the script in `layout.tsx` sets `html[data-intro="done"]`), off for reduced motion. Check it with real-time captures, not paused animations (pausing gives false blanks at phone size).
- **Home hero card (`HeroConsole.tsx`):** an "incident record" set like a printed log: ink map with small labels, numbered rows, one orange mark. The user called the earlier dashboard look (status badge, pulsing dots, green ticks, glow) AI slop; do not bring those back.
- **Formal motion (`motion-extras.tsx`, `template.tsx`):** `RiseWords` (headings rise word by word from a straight edge; used by `SectionHeader` for string titles and the Home headline), `Stage3D` (the Home console swings up in 3D, rests at a slight angle and flattens on scroll), and a soft fade on every page arrival (`template.tsx`, opacity only so fixed layers are not trapped). `Reveal` now also comes into focus from a slight blur. Link cards lift a little on hover. None of these need a mouse.
- **Header colour:** the glass header is a clear shade apart from the page in both modes (`--nav-solid`); the user asked for that twice.
- **Discovery page (`discovery-fx.tsx`):** the user felt this page looked machine-made, so it has hand-made touches: `Underline` (a pen stroke drawn under heading words), `Tally` (marks drawn stroke by stroke), `TickList` (a checklist ticking itself) and `NoteBoard` (the open questions as pinned notes on a dotted board, `.noteboard`/`.note`/`.pin` in `globals.css`). The Fieldnotes screens dissolve into very small pieces; the user asked for small pieces and a clearly visible dissolve.
- **Exploded box (`ExplodedBox.tsx`, Detect):** drawn in code as an isometric SVG (the old deck cut-out was blurred and had pieces missing). Six layers, the same as the deck and no more detail than that. Each whole part is the control: hover, tap or focus it (or its row in the list) and it slides out and grows smoothly, gets an orange outline and a name tag, while the others step back. No numbered dots. The parts rise apart from a closed box when scrolled into view.
- **Naming:** the `/team/` page is called "About" in the header and footer; it holds the team and the recognition.
- **Particle car (`ParticleImage.tsx`):** the dots are grouped into irregular panels that break away as rigid pieces when touched, like bodywork in a crash, then rebuild.
- **On every page:** `ScrollProgress` is the orange line under the header. Also `RoadCar` on the Roadmap rail (it parks just before the current phase, so it follows `status: "now"` in `site.ts`), and `Ticker` on the Problem figures. The AI / ML panel on Detect is translucent glass, not a dark screen.
- **three.js:** used in one place only, `ParticleImage.tsx` (the car drawn in dots in the How it works hero). It is loaded with a dynamic `import("three")`, and falls back to the still image for reduced motion, slow phones, no WebGL, or a slow first second. Keep that fallback for any further 3D. `Jelly` (a slight lean with scroll speed) wraps the Roadmap expansion grid and the Discovery sticky notes.
- **Header:** the current page's link is an orange pill (the user wants the selected page clearly visible), on desktop and in the phone menu.
- **Card size:** the user prefers compact cards, especially on Team. Keep padding at `p-5`/`p-6` and avoid large photos.
- **Phones:** check every page at about 390px. Tables become stacked cards (see Market), and nothing should scroll sideways. `Cylinder` and `Flythrough` show on wide screens only; the plain list stays for phones and screen readers. They are light CSS/canvas versions, with no WebGL. Each stops for reduced motion, and cursor effects run only for a mouse. Reuse these rather than adding a new library.
- **Lint rule:** ESLint enforces `react-hooks/set-state-in-effect`. Avoid calling setState synchronously inside effects.
