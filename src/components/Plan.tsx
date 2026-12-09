"use client";

// "The Farm Plan" drawing system. Everything is hand-built SVG: no icon library, no stock art.
// The farm module follows the Liwa resettlement farms (ENHG bulletins): a rectangle edged by a
// thick windbreak (Prosopis / Tamarix), two rows of date palms inside it, and an open centre.

import { useEffect, useId, useRef, useState } from "react";
import { m, useInView, useReducedMotion } from "motion/react";
import { ease, spring } from "@/lib/motion";

export const TANKER_M3 = 10; // 1 water tanker = 10 m³ (stated on every card)
export const JERRYCAN_L = 20;

/* ------------------------------------------------------------------ plot */

export type PlotKind = "report" | "comparison" | "starting" | "vacant";

function rand(seed: number) {
  const x = Math.sin(seed * 999.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * A Liwa farm seen from above: a windbreak of tree crowns (heavier on the north and west,
 * the wind side), a grid of date palms, and the well house (طوي) in a corner.
 * `saved` = fraction less than usual (0.08 = 8% less). Saved water shows as wet, darker
 * soil spreading around the palms (not a pool), proportional to the saving.
 */
export function Plot({
  saved = 0,
  kind = "report",
  mine = false,
  palms = 40,
  className = "",
  delay = 0,
  title,
  seed = 1,
  decorative = false,
  still = false,
}: {
  saved?: number;
  kind?: PlotKind;
  mine?: boolean;
  palms?: number;
  className?: string;
  delay?: number;
  title?: string;
  seed?: number;
  decorative?: boolean;
  /** no animation (for image export) */
  still?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  if (kind === "vacant")
    return (
      <svg viewBox="0 0 120 90" className={className} aria-hidden>
        <rect x="4" y="4" width="112" height="82" fill="none" stroke="#2A2420" strokeOpacity=".4" strokeWidth="1.1" strokeDasharray="4 4" />
      </svg>
    );
  const wet = kind === "report" ? Math.max(0, Math.min(1, saved / 0.15)) : 0;
  const over = kind === "report" && saved < -0.02;
  // palm grid: rows × cols scaled to the farm's palm count (6 m spacing in reality)
  const cols = Math.max(7, Math.min(12, Math.round(Math.sqrt(palms * 1.6))));
  const rows = Math.max(4, Math.min(7, Math.round(palms / cols)));
  const grid: [number, number][] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) grid.push([22 + (c * 82) / (cols - 1), 20 + (r * 54) / (rows - 1)]);
  // windbreak crowns: a double band on the north (top) and west (left) sides
  const crowns: [number, number, number][] = [];
  let k = seed * 17;
  for (let x = 5; x <= 115; x += 5.2) {
    crowns.push([x + rand(k++) * 1.6, 5 + rand(k++) * 1.4, 2.2 + rand(k++) * 1.2]);
    crowns.push([x + 2.4 + rand(k++) * 1.6, 9.6 + rand(k++) * 1.2, 1.8 + rand(k++) * 1.1]);
    crowns.push([x + rand(k++) * 1.6, 85 + rand(k++) * 1.2, 1.8 + rand(k++) * 1]);
  }
  for (let y = 12; y <= 80; y += 5.2) {
    crowns.push([5 + rand(k++) * 1.4, y + rand(k++) * 1.6, 2.2 + rand(k++) * 1.2]);
    crowns.push([9.6 + rand(k++) * 1.2, y + 2.4 + rand(k++) * 1.6, 1.8 + rand(k++) * 1.1]);
    crowns.push([115 + rand(k++) * 1.2, y + rand(k++) * 1.6, 1.8 + rand(k++) * 1]);
  }

  // merged paths: a handful of nodes per plot instead of ~125
  const crownPath = crowns.map(([x, y, r]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`).join("");
  const frondPath = grid
    .map(([x, y], i) =>
      [0, 60, 120, 180, 240, 300]
        .map((a) => {
          const rad = ((a + (i % 3) * 12) * Math.PI) / 180;
          return `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(rad) * 3.3).toFixed(2)} ${(Math.sin(rad) * 3.3).toFixed(2)}`;
        })
        .join(""),
    )
    .join("");
  const corePath = grid.map(([x, y]) => `M${(x - 1).toFixed(1)} ${y.toFixed(1)}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0`).join("");
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": title ?? "Farm plot" };

  return (
    <svg viewBox="0 0 120 90" className={className} {...a11y}>
      <defs>
        <pattern id={`hatch-${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke={over ? "#B5532F" : "#2A2420"} strokeOpacity={over ? 0.5 : 0.25} strokeWidth="1.2" />
        </pattern>
        <radialGradient id={`wet-${id}`}>
          <stop offset="0" stopColor="#2F8FA3" stopOpacity=".95" />
          <stop offset="1" stopColor="#2F8FA3" stopOpacity="0" />
        </radialGradient>
      </defs>
      {mine && <rect x="-1" y="-1" width="122" height="92" fill="none" stroke="#1D6B7B" strokeWidth="1.8" strokeDasharray="4 3" />}
      {/* sandy ground inside the windbreak */}
      <rect x="3" y="3" width="114" height="84" fill="#EAD9B6" />
      {kind === "comparison" && <rect x="13" y="13" width="98" height="68" fill={`url(#hatch-${id})`} />}
      {over && <rect x="13" y="13" width="98" height="68" fill={`url(#hatch-${id})`} />}
      {/* wet soil spreading around each palm: the water saved stays in the ground */}
      {wet > 0 && (
        <m.g
          initial={still ? false : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay, ease: ease.out }}
          style={{ transformOrigin: "60px 47px", transformBox: "view-box" }}
        >
          {grid.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2 + wet * 6.5} fill={`url(#wet-${id})`} />
          ))}
        </m.g>
      )}
      {/* windbreak (Prosopis / Tamarix) crowns */}
      <path d={crownPath} fill="#6E7A45" fillOpacity=".78" />
      {/* date palms: six-frond crowns */}
      <g opacity={kind === "starting" ? 0.55 : 1}>
        <path d={frondPath} stroke="#4F5E32" strokeWidth="1.05" strokeLinecap="round" fill="none" />
        <path d={corePath} fill="#3B4724" />
      </g>
      {/* the well house (طوي) in the south-east corner */}
      <g transform="translate(101 73)">
        <rect x="-5" y="-5" width="10" height="10" fill="#EDE6D6" stroke="#2A2420" strokeWidth="1.1" />
        <circle cx="0" cy="0" r="2.2" fill="none" stroke="#2F8FA3" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------- contours */

/** One barchan (crescent dune) as stacked contour lines; horns point downwind (to the south-east). */
function Barchan({ x, y, s = 1, i = 0 }: { x: number; y: number; s?: number; i?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2, 3].map((k) => {
        const o = k * 9;
        return (
          <m.path
            key={k}
            d={`M${-90 + o} ${40 - o * 0.2} C ${-70 + o} ${-40 + o} ${70 - o} ${-50 + o} ${110 - o} ${30 - o * 0.3} C ${60 - o * 0.6} ${-6 + o * 0.5} ${-40 + o * 0.6} ${-2 + o * 0.5} ${-90 + o} ${40 - o * 0.2}`}
            fill={k === 3 ? "#D49A5C" : "none"}
            fillOpacity={k === 3 ? 0.28 : 0}
            stroke="#B97842"
            strokeOpacity={0.4 + k * 0.1}
            strokeWidth="1.4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.15 + i * 0.12 + k * 0.06, ease: ease.out }}
          />
        );
      })}
    </g>
  );
}

/**
 * Liwa as a plan: barchan dunes rising to the south, a flat corridor (sabkha) where the
 * farms sit, and (for the opening shot) a faint field of many farms along the crescent,
 * which the view zooms into until only the pilot farms remain.
 */
export function Contours({ className = "", zoom = true }: { className?: string; zoom?: boolean }) {
  const reduce = useReducedMotion();
  // faint farms along the arc of the crescent (abstract positions, not real ones)
  const field: [number, number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const t = i / 45;
    const x = 40 + t * 880;
    const y = 300 - Math.sin(t * Math.PI) * 170 + rand(i * 3) * 70 - 35;
    field.push([x, y, 0.6 + rand(i * 7) * 0.5]);
  }
  return (
    <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <m.g
        initial={zoom && !reduce ? { scale: 0.42, opacity: 0.9 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.4, ease: ease.inOut }}
        style={{ transformOrigin: "480px 300px", transformBox: "view-box" }}
      >
        {/* the flats corridor between the dunes */}
        <path d="M-40 250 C 200 120 420 110 520 140 S 820 210 1000 130 L 1000 430 C 820 500 560 480 420 440 S 120 470 -40 520 Z" fill="#E6DCC4" fillOpacity=".6" />
        <Barchan x={150} y={110} s={1.5} i={0} />
        <Barchan x={720} y={80} s={1.35} i={1} />
        <Barchan x={900} y={420} s={1.6} i={2} />
        <Barchan x={420} y={40} s={0.9} i={3} />
        <Barchan x={600} y={590} s={1.2} i={4} />
        {/* Liwa-scale field of farms, fading as the view zooms in */}
        <m.g initial={{ opacity: zoom && !reduce ? 0.55 : 0 }} animate={{ opacity: 0 }} transition={{ duration: 1.6, delay: 1.2 }}>
          {field.map(([x, y, sc], i) => (
            <rect key={i} x={x} y={y} width={36 * sc} height={27 * sc} fill="none" stroke="#4F5E32" strokeWidth="1.6" />
          ))}
        </m.g>
      </m.g>
    </svg>
  );
}

/* ------------------------------------------------------------- odometer */

/** Meter digits that roll into place, like the wheels on a real water meter. Fraction wheels get a red mark. */
export function Odometer({ value, decimals = 0, className = "" }: { value: number; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const text = value.toFixed(decimals);
  const intLen = text.replace("-", "").split(".")[0].length;
  const chars = text.split("");
  return (
    <span ref={ref} className={`inline-flex items-end align-bottom font-meter tabular-nums leading-none ${className}`} dir="ltr">
      <span className="sr-only">{text}</span>
      {chars.map((ch, i) => {
        const key = chars.length - i; // keyed from the right so wheels stay put when digits are added
        if (ch === "." || ch === "-")
          return (
            <span key={key} aria-hidden className="px-[0.04em]">
              {ch}
            </span>
          );
        const fraction = i - (text.startsWith("-") ? 1 : 0) >= intLen;
        return (
          <span key={key} aria-hidden className={`relative inline-block overflow-hidden h-[1em] w-[0.62em] mx-[0.02em] rounded-[2px] bg-ink text-sabkha ${fraction ? "shadow-[inset_0_-3px_0_#B5532F]" : ""}`}>
            <m.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={{ y: "0em" }}
              animate={inView ? { y: `-${Number(ch)}em` } : undefined}
              transition={{ type: "spring", stiffness: 90, damping: 18, delay: 0.15 + i * 0.07 }}
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[1em] leading-[1em]">
                  {d}
                </span>
              ))}
            </m.span>
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(#000a,transparent_28%,transparent_72%,#000a)]" />
          </span>
        );
      })}
    </span>
  );
}

/* --------------------------------------------------------------- tanker */

function TankerGlyph({ fill, outline, ghost = false }: { fill: number; outline: string; ghost?: boolean }) {
  const id = useId().replace(/:/g, "");
  // side view of a water tanker truck: long cylindrical tank, cab at the front (right)
  const tank = "M10 5h40a8.5 8.5 0 0 1 0 17H10a8.5 8.5 0 0 1 0-17z";
  return (
    <svg viewBox="0 0 76 32" className="h-7 w-auto shrink-0 rtl:-scale-x-100" aria-hidden>
      <defs>
        <clipPath id={`t-${id}`}>
          <rect x="0" y="0" width={2 + fill * 56} height="32" />
        </clipPath>
      </defs>
      {fill > 0 && <path d={tank} fill={ghost ? "#9ED3DC" : "#2F8FA3"} clipPath={`url(#t-${id})`} />}
      <path d={tank} fill="none" stroke={outline} strokeWidth="1.5" strokeDasharray={ghost ? "3 2" : undefined} />
      <path d="M5 8v12M3 10h4M3 14h4M3 18h4" stroke={outline} strokeWidth="1" />
      <path d="M60 9h7l6 7v7H60z" fill="#EDE6D6" stroke={outline} strokeWidth="1.5" />
      <path d="M63 11h4l3.5 4H63z" fill={outline} fillOpacity=".25" />
      <path d="M2 23h72" stroke={outline} strokeWidth="1.5" />
      {[12, 20, 66].map((cx) => (
        <circle key={cx} cx={cx} cy="26" r="3.4" fill="#EDE6D6" stroke={outline} strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/** Isotype row: one tanker = 10 m³ (10,000 L), same-size symbols, partial last symbol. */
export function TankerRow({ m3, ghost = false, max = 12, label, drive = false, delay = 0, still = false }: { m3: number; ghost?: boolean; max?: number; label?: string; drive?: boolean; delay?: number; still?: boolean }) {
  const n = m3 / TANKER_M3;
  const whole = Math.floor(n);
  const part = n - whole;
  const shown = Math.min(max, Math.ceil(n));
  return (
    <div className="flex items-center gap-1 flex-wrap" role="img" aria-label={label ?? `${n.toFixed(1)} tankers`}>
      {Array.from({ length: shown }, (_, i) => (
        <m.span
          key={i}
          initial={still ? false : drive ? { opacity: 0, x: -40 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={drive ? { type: "spring", stiffness: 120, damping: 18, delay: delay + i * 0.08 } : { delay: delay + 0.2 + i * 0.05, duration: 0.2, ease: ease.out }}
        >
          <TankerGlyph fill={i < whole ? 1 : part} outline={ghost ? "#1D6B7B" : "#2A2420"} ghost={ghost} />
        </m.span>
      ))}
    </div>
  );
}

/** "7,000 L, about half a tanker" in words (no decimals for owners). */
export function tankerWords(m3: number, lang: "en" | "ar") {
  const t = Math.abs(m3) / TANKER_M3;
  const q = Math.round(t * 4) / 4;
  const whole = Math.floor(q);
  const frac = q - whole;
  if (lang === "ar") {
    const fracAr = frac === 0.25 ? "ربع" : frac === 0.5 ? "نص" : frac === 0.75 ? "ثلاث أرباع" : "";
    const wholeAr = whole === 0 ? "" : whole === 1 ? "تانكر" : whole === 2 ? "تانكرين" : whole <= 10 ? `${whole} تانكرات` : `${whole} تانكر`;
    if (!whole && !fracAr) return "أقل من ربع تانكر";
    if (!whole) return `${fracAr} تانكر`;
    return fracAr ? `${wholeAr} و${fracAr}` : wholeAr;
  }
  const fracEn = frac === 0.25 ? "a quarter" : frac === 0.5 ? "a half" : frac === 0.75 ? "three quarters" : "";
  if (!whole && !fracEn) return "under a quarter of a tanker";
  if (!whole) return `${fracEn} of a tanker`;
  return `${whole}${fracEn ? ` and ${fracEn}` : ""} tanker${whole > 1 ? "s" : ""}`;
}

/* -------------------------------------------------------------- verdict */

export type Tier = "great" | "good" | "close" | "room";

export function tierFor(raw: number): Tier {
  const pct = Math.round(raw * 100) / 100; // decide on the rounded % the owner actually sees
  if (pct <= -0.1) return "great";
  if (pct <= -0.02) return "good";
  if (pct <= 0.05) return "close";
  return "room";
}

export const TIER_TEXT: Record<Tier, { en: string; ar: string }> = {
  great: { en: "Great", ar: "ممتاز" },
  good: { en: "Good", ar: "جيد" },
  close: { en: "Close to usual", ar: "قريب من المعتاد" },
  room: { en: "Room to save", ar: "فرصة للتوفير" },
};

function Face() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden>
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8.5" cy="10" r="1.3" fill="currentColor" />
      <circle cx="15.5" cy="10" r="1.3" fill="currentColor" />
      <path d="M7.5 14.2c2.3 3 6.7 3 9 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Approval, never shame (Schultz et al. 2007): numbers always come with a word,
 * savers get one or two faces, nobody ever gets a frown.
 */
export function Verdict({ pct, lang = "en", className = "", delay = 0.5 }: { pct: number; lang?: "en" | "ar"; className?: string; delay?: number }) {
  const tier = tierFor(pct);
  const faces = tier === "great" ? 2 : tier === "good" ? 1 : 0;
  return (
    <span className={`inline-flex items-center gap-2 ${tier === "great" || tier === "good" ? "text-palm" : "text-ink/80"} ${className}`}>
      {Array.from({ length: faces }, (_, i) => (
        <m.span key={i} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring.snappy, delay: delay + i * 0.1 }}>
          <Face />
        </m.span>
      ))}
      <span className="maplabel text-[22px]">{TIER_TEXT[tier][lang]}</span>
    </span>
  );
}

/* ----------------------------------------------------------- slope chart */

/**
 * Proof chart for judges: each farm from its usual week (100%) to the last 4 weeks.
 * Report farms in water blue, comparison farms in grey; the two group averages are bold
 * and the gap between them is the effect of the reports.
 */
export function SlopeChart({
  report,
  comparison,
}: {
  report: { id: string; pct: number }[];
  comparison: { id: string; pct: number }[];
}) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 1500);
    return () => clearTimeout(t);
  }, []);
  const inView = seen || late || !!reduce;
  const all = [...report, ...comparison].map((x) => x.pct);
  const lo = Math.min(-0.12, ...all) - 0.02;
  const hi = Math.max(0.05, ...all) + 0.02;
  const y = (pct: number) => 30 + ((hi - pct) / (hi - lo)) * 200;
  const avg = (xs: { pct: number }[]) => (xs.length ? xs.reduce((a, b) => a + b.pct, 0) / xs.length : undefined);
  const r = avg(report);
  const c = avg(comparison);
  const X0 = 90;
  const X1 = 330;
  const line = (pct: number, color: string, w: number, i: number, dash?: string) => (
    <m.path
      key={`${color}-${i}`}
      d={`M${X0} ${y(0)} L${X1} ${y(pct)}`}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
      fill="none"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={inView ? { pathLength: 1 } : undefined}
      transition={{ duration: 0.8, delay: i >= 90 ? 0.5 : 0.1 + Math.min(i, 8) * 0.05, ease: ease.inOut }}
    />
  );
  return (
    <svg ref={ref} viewBox="0 0 470 260" className="w-full h-auto" role="img" aria-label={`Report farms ${r !== undefined ? Math.round(r * 100) : "?"}% vs usual; comparison farms ${c !== undefined ? Math.round(c * 100) : "?"}%`}>
      <line x1={X0} x2={X0} y1="20" y2="240" stroke="#2A2420" strokeOpacity=".25" />
      <line x1={X1} x2={X1} y1="20" y2="240" stroke="#2A2420" strokeOpacity=".25" />
      <line x1={X0} x2={X1} y1={y(0)} y2={y(0)} stroke="#2A2420" strokeOpacity=".2" strokeDasharray="3 4" />
      <text x={X0} y="14" textAnchor="middle" className="maplabel" fontSize="13" fill="#2A2420">
        Usual week
      </text>
      <text x={X1} y="14" textAnchor="middle" className="maplabel" fontSize="13" fill="#2A2420">
        Last 4 weeks
      </text>
      <text x={X0 - 10} y={y(0) + 4} textAnchor="end" fontSize="12" fill="#2A2420" fillOpacity=".8" style={{ fontFamily: "var(--font-meter)" }}>
        100%
      </text>
      {comparison.map((f, i) => line(f.pct, "#9C958A", 1.4, i))}
      {report.map((f, i) => line(f.pct, "#9ED3DC", 1.4, i + comparison.length))}
      {/* group averages fade in (a pathLength draw would wipe the comparison line's dashes) */}
      <m.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : undefined} transition={{ delay: 0.6, duration: 0.4 }}>
        {c !== undefined && <path d={`M${X0} ${y(0)} L${X1} ${y(c)}`} stroke="#5F584E" strokeWidth="3.2" strokeDasharray="7 5" fill="none" strokeLinecap="round" />}
        {r !== undefined && <path d={`M${X0} ${y(0)} L${X1} ${y(r)}`} stroke="#1D6B7B" strokeWidth="3.8" fill="none" strokeLinecap="round" />}
      </m.g>
      {r !== undefined && c !== undefined && (
        <m.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : undefined} transition={{ delay: 1 }}>
          <path d={`M${X1 + 8} ${y(c)} h10 V${y(r)} h-10`} fill="none" stroke="#2A2420" strokeWidth="1.4" />
          <text x={X1 + 24} y={(y(c) + y(r)) / 2 - 2} className="maplabel" fontSize="15" fill="#2A2420">
            effect
          </text>
          <text x={X1 + 24} y={(y(c) + y(r)) / 2 + 30} fontSize="34" fill="#1D6B7B" style={{ fontFamily: "var(--font-meter)" }}>
            {Math.round((r - c) * 100)}%
          </text>
        </m.g>
      )}
      {r !== undefined && (
        <text x={X1 - 6} y={y(r) + 20} textAnchor="end" fontSize="15" fill="#1D6B7B" className="maplabel">
          with card {r > 0 ? "+" : ""}{Math.round(r * 100)}%
        </text>
      )}
      {c !== undefined && (
        <text x={X1 - 6} y={y(c) - 10} textAnchor="end" fontSize="15" fill="#5F584E" className="maplabel">
          no card {c > 0 ? "+" : ""}{Math.round(c * 100)}%
        </text>
      )}
    </svg>
  );
}

/* ---------------------------------------------------------------- yihlah */

/**
 * The yihlah (يحلة): the Emirati clay water jar, here filling with AC water.
 * The AC unit's drain line runs straight into its mouth. `fill` 0..1.
 * When empty, one drop falls from the line (the only loop on the screen).
 */
export function Yihlah({ fill, className = "" }: { fill: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const f = Math.max(0, Math.min(1, fill));
  const jar = "M44 40 h12 v6 C72 54 84 70 82 92 C80 118 64 134 50 136 C36 134 20 118 18 92 C16 70 28 54 44 46 Z";
  return (
    <svg viewBox="0 0 100 150" className={className} role="img" aria-label={f ? `Clay jar ${Math.round(f * 100)}% full of AC water` : "Empty clay jar under an AC drain line"}>
      <defs>
        <clipPath id={`y-${id}`}>
          <path d={jar} />
        </clipPath>
      </defs>
      {/* AC unit and its drain line */}
      <rect x="58" y="2" width="38" height="16" rx="1.5" fill="#EDE6D6" stroke="#2A2420" strokeWidth="1.4" />
      <path d="M63 12h28M63 15h28" stroke="#2A2420" strokeWidth=".9" />
      <path d="M62 18 V24 Q62 28 58 28 H54 Q50 28 50 32 V40" fill="none" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
      <path d={jar} fill="#B97842" />
      <path d="M22 84 C40 80 60 80 79 84 L79 90 C60 86 40 86 21 90 Z" fill="#D49A5C" />
      {f > 0 && (
        <g clipPath={`url(#y-${id})`}>
          <m.g initial={{ y: 140 }} animate={{ y: 136 - f * 90 }} transition={{ ...spring.soft, delay: 0.2 }}>
            <g className="animate-wave" style={{ transformBox: "fill-box" }}>
              <path d="M0 4 Q12.5 0 25 4 T50 4 T75 4 T100 4 T125 4 T150 4 T175 4 T200 4 V200 H0Z" fill="#2F8FA3" fillOpacity=".92" />
            </g>
          </m.g>
        </g>
      )}
      <path d={jar} fill="none" stroke="#2A2420" strokeWidth="1.8" />
      <path d="M41 40 h18" stroke="#2A2420" strokeWidth="2.6" strokeLinecap="round" />
      {/* the porous clay "sweats" a little: that is how it keeps water cool */}
      {[
        [28, 76],
        [70, 98],
        [33, 110],
        [64, 120],
      ].map(([x, yy], i) => (
        <circle key={i} cx={x} cy={yy} r="1.3" fill="#EDE6D6" fillOpacity=".6" />
      ))}
      {f === 0 && reduce && <path d="M50 40c-2 3-3.5 5-3.5 6.5a3.5 3.5 0 0 0 7 0c0-1.5-1.5-3.5-3.5-6.5z" fill="#2F8FA3" transform="translate(0 20)" />}
      {f === 0 && !reduce && (
        <m.path
          d="M50 40c-2 3-3.5 5-3.5 6.5a3.5 3.5 0 0 0 7 0c0-1.5-1.5-3.5-3.5-6.5z"
          fill="#2F8FA3"
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: [0, 0, 78], opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, times: [0, 0.35, 1], repeat: Infinity, repeatDelay: 1.6, ease: "easeIn" }}
        />
      )}
    </svg>
  );
}

/** Jerrycans (20 L) as an isotype row for small AC-water amounts. */
export function Jerrycans({ litres, max = 20 }: { litres: number; max?: number }) {
  const n = litres / JERRYCAN_L;
  const shown = Math.min(max, Math.ceil(n));
  return (
    <div className="flex flex-wrap gap-1" role="img" aria-label={`${n.toFixed(1)} jerrycans of 20 litres`}>
      {Array.from({ length: shown }, (_, i) => {
        const part = i < Math.floor(n) ? 1 : n - Math.floor(n);
        return (
          <svg key={i} viewBox="0 0 20 26" className="h-7 w-auto" aria-hidden>
            <rect x="3" y={24 - 18 * part} width="14" height={18 * part} fill="#2F8FA3" />
            <path d="M3 6h14v18H3z M6 6V2h5v4 M12 2h3" fill="none" stroke="#2A2420" strokeWidth="1.4" />
          </svg>
        );
      })}
    </div>
  );
}

/** Small helper: render children only after mount (for things that read the clock or the browser). */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok ? <>{children}</> : null;
}
