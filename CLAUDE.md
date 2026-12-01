# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: static export into `out/` (`output: "export"`, `trailingSlash: true`, unoptimized images)
- `npm run lint`: ESLint (flat config)
- `npx tsc --noEmit -p .`: typecheck
- No test suite. Check changes by building and viewing `out/`, for example `python -m http.server 8731 --bind 127.0.0.1 --directory out`. On Windows, stop that server before rebuilding, or the build fails with EBUSY on `out/`.

## Deploy

`wrangler.jsonc` deploys to Cloudflare: it runs `npm run build` and serves `./out` as static assets. The live domain is thetrata.com, and pushing to `main` may redeploy it. Ask before committing or pushing.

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
- **Tablet and phone:** check at 390px and about 820px. The header menu is the hamburger below 1024px. `body` has `overflow-x: clip` so tilted or flying elements cannot cause sideways scroll.
- **Look (the user asked for apple.com's style):** on light pages, backgrounds are only white or `#f5f5f7`, ink is `#1d1d1f`, cards are flat tiles (no border or shadow), and there are no orange glows (those are `hidden dark:block`). Buttons are Apple's: a filled blue pill (`bg-cta`) and an outlined blue pill; text links are blue with a `›` (`text-link hover:underline`). Use `Button` from `ui.tsx`. Orange is the accent for eyebrows and one headline word, not for buttons. Dark product screens (`.screen`) keep their orange controls.
- **Page tones:** every page wrapper is `className="tone tone-<page>"`. Each tone defines its own `--page`/`--fg`/`--sub`/`--surface` for both modes, so pages differ but stay one brand.
- **Colours in code:** use the token utilities (`bg-page`, `text-fg`, `text-fg/60`, `border-fg/10`, `text-accent`, `text-sub`, `bg-surface`), not hard-coded hex or `text-white`/`bg-white`. Inside SVG, use `var(--fg)` and friends.
- **Shared classes:**
  - `.hairline` is the standard card (glass on dark, paper on light).
  - `.text-gradient` / `.text-gradient-orange` style headline text.
  - `.scene` is for animated scenes (the walkthrough and hero console): it follows the mode, a grey-and-white tile on light pages and a navy screen in dark mode. Inside it use `var(--fg)`, `var(--page)`, `var(--surface)`, `var(--ok)`, `var(--bad)` and the `fg`/`page` utilities, never fixed white (the user asked that animations not be black on a white page).
  - `.screen` forces the dark token set inside it. Nothing uses it now: the user wants no dark blocks on light pages, so panels are translucent glass (`border-fg/10 bg-surface/50 backdrop-blur-md`) and line-art images take `ink-on-light`.
- **Recognition:** `recognition` in `site.ts` (Nirmaan pre-incubation, UpScale 2027) renders through `Recognition.tsx` on Home (slim band under the hero) and Team. Only founder-confirmed facts go there.
  - The header has its own colour (`--nav`), a shade apart from the page in both modes.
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
- **Fieldnotes screenshots:** `FieldnotesShots.tsx` on Discovery shows four real screens from `public/fieldnotes/`, each in a light and a `-dark` version that follows the site's mode. They were taken from the local Fieldnotes copy (`../CD website`) with a throwaway account, so they show only the built-in example customers. Never publish screens with real interviewees.
- **Naming:** the `/team/` page is called "About" in the header and footer; it holds the team and the recognition.
- **Particle car (`ParticleImage.tsx`):** the dots are grouped into irregular panels that break away as rigid pieces when touched, like bodywork in a crash, then rebuild.
- **On every page:** `ScrollProgress` is the orange line under the header. Also `RoadCar` on the Roadmap rail (it parks just before the current phase, so it follows `status: "now"` in `site.ts`), and `Ticker` on the Problem figures. The AI / ML panel on Detect is translucent glass, not a dark screen.
- **three.js:** used in one place only, `ParticleImage.tsx` (the car drawn in dots in the How it works hero). It is loaded with a dynamic `import("three")`, and falls back to the still image for reduced motion, slow phones, no WebGL, or a slow first second. Keep that fallback for any further 3D. `Jelly` (a slight lean with scroll speed) wraps the Roadmap expansion grid and the Discovery sticky notes.
- **Header:** the current page's link is an orange pill (the user wants the selected page clearly visible), on desktop and in the phone menu.
- **Card size:** the user prefers compact cards, especially on Team. Keep padding at `p-5`/`p-6` and avoid large photos.
- **Phones:** check every page at about 390px. Tables become stacked cards (see Market), and nothing should scroll sideways. `Cylinder` and `Flythrough` show on wide screens only; the plain list stays for phones and screen readers. They are light CSS/canvas versions, with no WebGL. Each stops for reduced motion, and cursor effects run only for a mouse. Reuse these rather than adding a new library.
- **Lint rule:** ESLint enforces `react-hooks/set-state-in-effect`. Avoid calling setState synchronously inside effects.
