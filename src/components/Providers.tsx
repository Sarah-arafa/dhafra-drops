"use client";

import { LazyMotion, MotionConfig, domMax } from "motion/react";

// domMax (not domAnimation) because the league uses layout animations for re-ranking.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
