"use client";

import Image from "next/image";
import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/*
  A photo that is handed over by its own placeholder (About page). Until the picture has
  loaded and been scrolled to, a plain sheet with a slow shimmer stands in its place; then
  that sheet slides off to the right with a band of light on its trailing edge, uncovering
  the photo, so there is no hard swap. Once only.

  The photo itself is never clipped or hidden: the sheet only lies over it (.photo-veil in
  globals.css), so the picture cannot fail to appear. No sheet at all for reduced motion.
  Fills its parent, which must be positioned and sized.
*/
export default function PhotoReveal({
  src,
  alt,
  sizes,
  className = "",
  delay = 0,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  // once the sheet has slid away it is taken out of the page altogether, so nothing is left
  // moving over the photo (its shimmer used to keep running and flashed on hover)
  const [gone, setGone] = useState(false);

  // wait for both: scrolled to, and the picture decoded (it may have loaded before this ran)
  useEffect(() => {
    if (!seen || open) return;
    const id = setInterval(() => {
      const img = ref.current?.querySelector("img");
      if (!img || img.complete) {
        clearInterval(id);
        setOpen(true);
      }
    }, 120);
    return () => clearInterval(id);
  }, [seen, open]);

  return (
    <span ref={ref} className="absolute inset-0 block overflow-hidden" data-on={open ? "" : undefined}>
      <Image src={src} alt={alt} fill sizes={sizes} className={className} />
      {!reduce && !gone && (
        <span
          aria-hidden
          className="photo-veil"
          style={{ transitionDelay: `${delay}s` }}
          onTransitionEnd={(e) => {
            if (e.propertyName === "transform") setGone(true);
          }}
        />
      )}
    </span>
  );
}
