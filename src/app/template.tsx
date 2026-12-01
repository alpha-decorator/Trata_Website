"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

// Every page fades in softly when you arrive on it. Opacity only: a transform or a filter here
// would trap fixed layers (the Home opening) inside this wrapper.
export default function Template({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}
