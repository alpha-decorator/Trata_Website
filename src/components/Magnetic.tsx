"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

/*
  A button that leans a few pixels toward the pointer, with its label leaning a little further
  (.magnet and .magnet-label in globals.css). Kept slight on purpose: the site is formal.
  A mouse pulls it while it is over the button; a finger pulls it toward where it presses.
  Only two CSS variables are written, so nothing re-renders. Off for reduced motion (in CSS).
*/

const PULL_X = 5; // px at the button's edge
const PULL_Y = 3.5;

function lean(e: PointerEvent<HTMLAnchorElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
  const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
  el.style.setProperty("--mx", `${(dx * PULL_X).toFixed(2)}px`);
  el.style.setProperty("--my", `${(dy * PULL_Y).toFixed(2)}px`);
}

function rest(e: PointerEvent<HTMLAnchorElement>) {
  e.currentTarget.style.setProperty("--mx", "0px");
  e.currentTarget.style.setProperty("--my", "0px");
}

export default function MagneticLink({
  href,
  external,
  className = "",
  plain = false,
  children,
}: {
  href: string;
  external?: boolean;
  className?: string;
  /* plain: only write --mx / --my. For a button whose own CSS already moves it (.walk-btn),
     which reads the two variables itself and marks its own label with .magnet-label. */
  plain?: boolean;
  children: ReactNode;
}) {
  const handlers = {
    onPointerMove: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === "mouse") lean(e);
    },
    onPointerDown: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== "mouse") lean(e);
    },
    onPointerUp: (e: PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType !== "mouse") rest(e);
    },
    onPointerLeave: rest,
    onPointerCancel: rest,
  };
  const cls = plain ? className : `magnet ${className}`;
  const label = plain ? children : <span className="magnet-label">{children}</span>;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...handlers}>
      {label}
    </a>
  ) : (
    <Link href={href} className={cls} {...handlers}>
      {label}
    </Link>
  );
}
