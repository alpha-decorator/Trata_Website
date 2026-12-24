/*
  The site's dot pictures share this: one canvas loop that runs only while its picture is on screen,
  follows the pointer (mouse or finger) with a little lag, repaints on a size or light / dark change,
  and rests as one still frame for reduced motion. Dots are small squares: at this size they read as
  round and cost far less than circles, which is what keeps phones smooth.
*/
export type Pointer = { x: number; y: number; k: number; on: boolean }; // k eases 0 to 1 as it arrives
export type Frame = (o: { ctx: CanvasRenderingContext2D; w: number; h: number; t: number; dt: number; ink: string; still: boolean; ptr: Pointer }) => void;

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
// the same "random" number for the same seed, every time
export const rnd = (n: number) => Math.abs(Math.sin(n * 12.9898 + 4.137) * 43758.5453) % 1;

export function runDots(cv: HTMLCanvasElement, make: (w: number, h: number) => Frame, threshold = 0) {
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ptr: Pointer = { x: 0, y: 0, k: 0, on: false };
  let frame: Frame | null = null;
  let ink = getComputedStyle(cv).color;
  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;
  let t = 0;
  let visible = false;
  let goal = { x: 0, y: 0 };

  const paint = (dt: number) => {
    ctx.clearRect(0, 0, w, h);
    frame?.({ ctx, w, h, t, dt, ink, still, ptr });
    ctx.globalAlpha = 1;
  };
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    t += dt;
    const e = 1 - Math.exp(-dt * 11);
    ptr.x += (goal.x - ptr.x) * e;
    ptr.y += (goal.y - ptr.y) * e;
    ptr.k += ((ptr.on ? 1 : 0) - ptr.k) * (1 - Math.exp(-dt * 5));
    paint(dt);
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  const size = () => {
    if (!cv.clientWidth || (cv.clientWidth === w && cv.clientHeight === h)) return;
    w = cv.clientWidth;
    h = cv.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame = make(w, h);
    paint(0);
  };
  size();

  const move = (e: PointerEvent) => {
    const b = cv.getBoundingClientRect();
    goal = { x: e.clientX - b.left, y: e.clientY - b.top };
    if (!ptr.on) Object.assign(ptr, goal); // arrives where it is, not from the last place
    ptr.on = true;
  };
  const gone = () => {
    ptr.on = false;
  };
  const up = (e: PointerEvent) => e.pointerType !== "mouse" && gone();
  cv.addEventListener("pointermove", move, { passive: true });
  cv.addEventListener("pointerdown", move, { passive: true });
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", gone);
  cv.addEventListener("pointerleave", gone);
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  const mode = new MutationObserver(() => {
    ink = getComputedStyle(cv).color;
    paint(0);
  });
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !still) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    },
    { threshold },
  );
  io.observe(cv);
  return () => {
    visible = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    mode.disconnect();
    io.disconnect();
    cv.removeEventListener("pointermove", move);
    cv.removeEventListener("pointerdown", move);
    cv.removeEventListener("pointerup", up);
    cv.removeEventListener("pointercancel", gone);
    cv.removeEventListener("pointerleave", gone);
  };
}
