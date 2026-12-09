"use client";

import { m } from "motion/react";
import { spring } from "@/lib/motion";

/** Al Sadu band (teeth + eyes) in the shared Pass/Drops colours. Once per screen, as a divider. */
export function SaduBand({ className = "" }: { className?: string }) {
  return (
    <svg className={`block w-full h-[20px] ${className}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id="sadu-drops" width="24" height="20" patternUnits="userSpaceOnUse">
          <rect width="24" height="20" fill="#121A44" />
          <path d="M0 0 H24 V3 L18 6.5 L12 3 L6 6.5 L0 3 Z" fill="#A3242B" />
          <rect y="6.5" width="24" height="7" fill="#FFF4DC" />
          <path d="M6 7 L9.5 10 L6 13 L2.5 10 Z M18 7 L21.5 10 L18 13 L14.5 10 Z" fill="#19B3B1" />
          <path d="M12 8.5 L13.5 10 L12 11.5 L10.5 10 Z" fill="#F2A900" />
          <path d="M0 20 H24 V17 L18 13.5 L12 17 L6 13.5 L0 17 Z" fill="#A3242B" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#sadu-drops)" />
    </svg>
  );
}

/** The week's seal: a turquoise wax stamp with the litres saved in saffron. */
export function WeekSeal({ litres, label, size = 220, animate = true, over = false }: { litres: string; label: string; size?: number; animate?: boolean; over?: boolean }) {
  const seal = (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`${litres} ${label}`}>
      {/* wavy wax edge */}
      <path
        d={Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          const r = i % 2 ? 92 : 98;
          return `${i ? "L" : "M"}${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`;
        }).join(" ") + "Z"}
        fill={over ? "#A3242B" : "#19B3B1"}
      />
      <circle cx="100" cy="100" r="80" fill="none" stroke="#FFF4DC" strokeWidth="2" strokeDasharray="2 5" />
      <circle cx="100" cy="100" r="70" fill={over ? "#7A1A20" : "#0B7472"} />
      <text x="100" y="112" textAnchor="middle" fill="#F2A900" fontSize="46" style={{ fontFamily: "var(--font-display)" }}>
        {litres}
      </text>
      <text x="100" y="140" textAnchor="middle" fill="#FFF4DC" fontSize="15" fontWeight="600" style={{ fontFamily: "var(--font-ui)" }}>
        {label}
      </text>
      <path d="M100 52c-6 9-10 14-10 19a10 10 0 0 0 20 0c0-5-4-10-10-19z" fill="#FFF4DC" />
    </svg>
  );
  if (!animate) return seal;
  return (
    <m.div initial={{ scale: 1.35, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }} transition={{ ...spring.soft, stiffness: 420, damping: 18, delay: 0.3 }}>
      {seal}
    </m.div>
  );
}

/** Step illustrations: chunky, filled, specific (no thin generic line icons). */
export function StepArt({ n }: { n: 1 | 2 | 3 }) {
  if (n === 1)
    return (
      <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden>
        <rect x="30" y="8" width="44" height="76" rx="8" fill="#1B2559" />
        <rect x="35" y="16" width="34" height="56" rx="3" fill="#FFF4DC" />
        {/* water meter on the phone screen */}
        <circle cx="52" cy="40" r="13" fill="#fff" stroke="#141B3D" strokeWidth="2.5" />
        <rect x="44" y="36" width="16" height="7" rx="1.5" fill="#141B3D" />
        <path d="M52 46 L58 52" stroke="#A3242B" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="44" y="60" width="16" height="6" rx="3" fill="#19B3B1" />
        <circle cx="90" cy="26" r="12" fill="#F2A900" />
        <path d="M84 26h12M90 20v12" stroke="#1B2559" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (n === 2)
    return (
      <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden>
        <rect x="18" y="30" width="30" height="50" rx="4" fill="none" stroke="#1B2559" strokeWidth="3" strokeDasharray="5 4" />
        <rect x="64" y="42" width="30" height="38" rx="4" fill="#19B3B1" />
        <path d="M10 82h100" stroke="#1B2559" strokeWidth="3" strokeLinecap="round" />
        <text x="33" y="22" textAnchor="middle" fontSize="12" fill="#1B2559" fontWeight="700" style={{ fontFamily: "var(--font-ui)" }}>
          usual
        </text>
        <path d="M79 18c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z" fill="#19B3B1" />
      </svg>
    );
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden>
      <rect x="30" y="8" width="44" height="76" rx="8" fill="#1B2559" />
      <rect x="35" y="16" width="34" height="56" rx="3" fill="#E7F7EE" />
      <rect x="39" y="22" width="26" height="30" rx="3" fill="#1B2559" />
      <circle cx="52" cy="37" r="9" fill="#19B3B1" />
      <rect x="39" y="56" width="20" height="4" rx="2" fill="#141B3D" fillOpacity=".5" />
      <rect x="39" y="63" width="14" height="4" rx="2" fill="#141B3D" fillOpacity=".3" />
      <circle cx="90" cy="28" r="13" fill="#1F7A4D" />
      <path d="M84 28l4 4 8-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
