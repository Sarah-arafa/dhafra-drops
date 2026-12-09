"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/**
 * Counts up to `to` once visible, then animates from the last value on later changes.
 * Writes to the DOM directly (no re-render per frame). Screen readers get the final value.
 */
export function CountUp({ to, from = 0, duration = 0.9, delay = 0, decimals = 0, className = "" }: { to: number; from?: number; duration?: number; delay?: number; decimals?: number; className?: string }) {
  const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(from);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce) {
      el.textContent = fmt(to);
      prev.current = to;
      return;
    }
    const c = animate(prev.current, to, { duration, delay, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = fmt(v)) });
    prev.current = to;
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, to, duration, delay, reduce, decimals]);
  return (
    <>
      <span ref={ref} aria-hidden className={`tabular-nums ${className}`}>
        {fmt(from)}
      </span>
      <span className="sr-only">{fmt(to)}</span>
    </>
  );
}
