"use client";

import { m } from "motion/react";
import { ease, spring } from "@/lib/motion";

/** Young palm (فسيلة) in three growth stages, drawn as line art. */
export function Offshoot({
  stage = 1,
  className = "",
}: {
  stage?: 0 | 1 | 2;
  className?: string;
}) {
  const fronds = [
    [
      "M32 52c-2-8-8-12-14-12 5 2 9 6 12 12",
      "M32 52c2-8 8-12 14-12-5 2-9 6-12 12",
    ],
    [
      "M32 48c-4-10-12-14-20-12 7 2 13 6 18 13",
      "M32 48c4-10 12-14 20-12-7 2-13 6-18 13",
      "M32 48c-1-9 1-16 6-20-3 6-4 13-4 20",
    ],
    [
      "M32 40c-6-10-16-12-24-8 8 0 15 3 21 9",
      "M32 40c6-10 16-12 24-8-8 0-15 3-21 9",
      "M32 40c-2-10 0-18 6-22-3 7-4 14-4 22",
      "M32 40c-8-2-16 2-20 9 5-4 12-6 19-6",
    ],
  ][stage];
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path
        d={
          stage === 2
            ? "M32 60c0-8 0-14 0-20"
            : stage === 1
              ? "M32 60v-12"
              : "M32 60v-8"
        }
      />
      {fronds.map((d) => (
        <path key={d} d={d} />
      ))}
      <path d="M20 60h24" />
    </svg>
  );
}

/** A Liwa date palm: hatched frond-base trunk and a heavy crown. */
function DatePalm({
  x,
  base,
  h = 34,
}: {
  x: number;
  base: number;
  h?: number;
}) {
  const top = base - h;
  return (
    <g stroke="#1A1F1E" strokeLinecap="round" fill="none">
      <path
        d={`M${x} ${base} C${x + 1} ${base - h * 0.5} ${x - 1} ${top + 8} ${x} ${top}`}
        strokeWidth="3"
      />
      {[0.2, 0.38, 0.56, 0.74].map((k) => (
        <path key={k} d={`M${x - 2} ${base - h * k} l4 -2`} strokeWidth="1" />
      ))}
      {[-1, 1].map((sgn) => (
        <g key={sgn} strokeWidth="1.7">
          <path d={`M${x} ${top} q${sgn * 9} -6 ${sgn * 19} 2`} />
          <path d={`M${x} ${top} q${sgn * 7} -10 ${sgn * 15} -9`} />
          <path d={`M${x} ${top} q${sgn * 10} 0 ${sgn * 17} 9`} />
          <path d={`M${x} ${top} q${sgn * 3} -10 ${sgn * 6} -14`} />
        </g>
      ))}
      <circle cx={x - 2} cy={top + 4} r="1.6" fill="#8E5A2B" stroke="none" />
      <circle cx={x + 2} cy={top + 5} r="1.6" fill="#8E5A2B" stroke="none" />
    </g>
  );
}

/**
 * Geological cross-section under a Liwa farm: dune sand, clay, aquifer. The water table sits
 * higher when farms pump less than usual. `savedPct` is e.g. 0.09 for 9% less than usual.
 */
export function Strata({
  savedPct,
  className = "",
}: {
  savedPct?: number;
  className?: string;
}) {
  const sp = Math.max(-0.2, Math.min(0.3, savedPct ?? 0));
  const level = 132 - sp * 120; // y of the water table
  return (
    <svg
      viewBox="0 0 400 230"
      className={className}
      role="img"
      aria-label={`Cross-section of the ground under a farm. Water table ${sp >= 0 ? "higher" : "lower"} than usual.`}
    >
      <defs>
        <pattern
          id="hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="#1A1F1E"
            strokeOpacity=".16"
            strokeWidth="1.2"
          />
        </pattern>
        <pattern id="grains" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".9" fill="#7A4A1F" fillOpacity=".28" />
          <circle cx="6.5" cy="6.5" r=".7" fill="#7A4A1F" fillOpacity=".2" />
        </pattern>
        <pattern
          id="pores"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="3" cy="3" r="1.6" fill="#EDF0EC" fillOpacity=".14" />
          <circle cx="8" cy="7.5" r="1.1" fill="#EDF0EC" fillOpacity=".1" />
        </pattern>
        <clipPath id="aq">
          <path d="M0 112 C90 106 180 118 270 110 S370 106 400 112 V230 H0Z" />
        </clipPath>
      </defs>
      {/* Liwa dune sand: orange, not beige */}
      <path
        d="M0 50 C70 30 120 34 180 48 S300 62 400 40 V230 H0Z"
        fill="#D49A5E"
      />
      <path
        d="M0 50 C70 30 120 34 180 48 S300 62 400 40 V230 H0Z"
        fill="url(#grains)"
      />
      <path
        d="M0 50 C70 30 120 34 180 48 S300 62 400 40"
        fill="none"
        stroke="#B87A3E"
        strokeWidth="1.5"
      />
      {/* clay */}
      <path
        d="M0 92 C80 84 160 100 240 92 S360 86 400 94 V230 H0Z"
        fill="#A98B6B"
      />
      <path
        d="M0 92 C80 84 160 100 240 92 S360 86 400 94 V230 H0Z"
        fill="url(#hatch)"
      />
      {/* aquifer rock with water held in its pores */}
      <path
        d="M0 112 C90 106 180 118 270 110 S370 106 400 112 V230 H0Z"
        fill="#1C5560"
      />
      <g clipPath="url(#aq)">
        <m.g
          initial={{ y: 40 }}
          animate={{ y: level - 132 }}
          transition={{ ...spring.soft, delay: 0.3 }}
        >
          <g className="animate-wave" style={{ transformBox: "fill-box" }}>
            <path
              d="M0 136 Q25 130 50 136 T100 136 T150 136 T200 136 T250 136 T300 136 T350 136 T400 136 T450 136 T500 136 T550 136 T600 136 T650 136 T700 136 T750 136 T800 136 V300 H0Z"
              fill="#2F8FA3"
            />
          </g>
        </m.g>
        <rect y="100" width="400" height="130" fill="url(#pores)" />
      </g>
      {/* usual level */}
      <line
        x1="0"
        x2="300"
        y1="132"
        y2="132"
        stroke="#EDF0EC"
        strokeWidth="1.3"
        strokeDasharray="5 5"
      />
      <text
        x="8"
        y="127"
        fontSize="11"
        fill="#EDF0EC"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        usual water level
      </text>
      {/* labelled change, on a leader line */}
      {sp !== 0 && (
        <g style={{ fontFamily: "var(--font-mono)" }}>
          <line
            x1="330"
            x2="330"
            y1={Math.min(132, level)}
            y2={Math.max(132, level)}
            stroke="#EDF0EC"
            strokeWidth="1.3"
          />
          <text x="324" y={Math.max(132, level) + 16} textAnchor="end" fontSize="12" fill="#EDF0EC">
            {sp > 0 ? `↑ ${Math.round(sp * 100)}% less pumped` : `↓ ${Math.round(-sp * 100)}% more pumped`}
          </text>
        </g>
      )}
      {/* well casing and pump head */}
      <path d="M300 40 V178" stroke="#1A1F1E" strokeWidth="3.5" />
      <rect x="290" y="24" width="20" height="14" rx="2" fill="#1A1F1E" />
      <path d="M310 30 h14 v8" stroke="#1A1F1E" strokeWidth="3" fill="none" />
      <path d="M296 178 h8" stroke="#1A1F1E" strokeWidth="3" />
      {/* a planted row of date palms */}
      {[36, 82, 128, 174, 220].map((x, i) => (
        <DatePalm
          key={x}
          x={x}
          base={[44, 39, 38, 42, 47][i]}
          h={[34, 38, 36, 33, 35][i]}
        />
      ))}
      <g style={{ fontFamily: "var(--font-mono)" }} fontSize="11">
        <text x="8" y="80" fill="#4A2A10">
          dune sand
        </text>
        <text x="8" y="106" fill="#EDF0EC">
          clay
        </text>
        <text x="8" y="218" fill="#EDF0EC">
          aquifer
        </text>
      </g>
    </svg>
  );
}

/** Jar of AC condensate with a moving water surface. `fill` 0..1. When empty, a drop falls from the AC pipe. */
export function Jar({
  fill,
  waves = 2,
  className = "",
}: {
  fill: number;
  waves?: 1 | 2;
  className?: string;
}) {
  const f = Math.max(0, Math.min(1, fill));
  const jar =
    "M28 30h44v10q14 12 14 34v70q0 10-10 10H24q-10 0-10-10V74q0-22 14-34z";
  return (
    <svg
      viewBox="0 0 100 160"
      className={className}
      role="img"
      aria-label={
        f
          ? `Jar ${Math.round(f * 100)}% full of AC water`
          : "Empty jar under an AC drain pipe"
      }
    >
      <defs>
        <clipPath id="jar">
          <path d={jar} />
        </clipPath>
      </defs>
      {/* AC drain pipe */}
      <path
        d="M50 0 V12 q0 6 6 6 h10"
        fill="none"
        stroke="#1A1F1E"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M50 12 V18"
        stroke="#1A1F1E"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d={jar} fill="#E1E6E0" />
      {f > 0 && (
        <g clipPath="url(#jar)">
          <m.g
            initial={{ y: 160 }}
            animate={{ y: 152 - f * 118 }}
            transition={{ ...spring.soft, delay: 0.2 }}
          >
            {waves === 2 && (
              <g
                className="animate-wave-slow"
                style={{ transformBox: "fill-box" }}
              >
                <path
                  d="M0 6 Q12.5 0 25 6 T50 6 T75 6 T100 6 T125 6 T150 6 T175 6 T200 6 V220 H0Z"
                  fill="#8FD3DF"
                />
              </g>
            )}
            <g className="animate-wave" style={{ transformBox: "fill-box" }}>
              <path
                d="M0 9 Q12.5 3 25 9 T50 9 T75 9 T100 9 T125 9 T150 9 T175 9 T200 9 V220 H0Z"
                fill="#2F8FA3"
              />
            </g>
          </m.g>
        </g>
      )}
      <path d={jar} fill="none" stroke="#1A1F1E" strokeWidth="2.2" />
      <path
        d="M24 30h52"
        stroke="#1A1F1E"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M26 80v50"
        stroke="#fff"
        strokeOpacity=".5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* empty jar: one drop at a time falls from the pipe (only loop on screen when empty) */}
      {f === 0 && (
        <m.path
          d="M50 20c-2 3-3.5 5-3.5 6.5a3.5 3.5 0 0 0 7 0c0-1.5-1.5-3.5-3.5-6.5z"
          fill="#2F8FA3"
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: [0, 0, 118 - f * 112], opacity: [0, 1, 0] }}
          transition={{
            duration: 1.6,
            times: [0, 0.35, 1],
            repeat: Infinity,
            repeatDelay: 1.6,
            ease: "easeIn",
          }}
        />
      )}
    </svg>
  );
}

/** Young palm growing out of a buried clay pot (the olla that receives the AC water). */
export function PotPalm({
  stage = 0,
  className = "",
}: {
  stage?: 0 | 1 | 2;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 80 90" className={className} aria-hidden>
      <path d="M0 48 H80" stroke="#1A1F1E" strokeWidth="1.5" />
      <path d="M0 48 H80 V90 H0Z" fill="#D49A5E" fillOpacity=".35" />
      {/* clay pot, buried, seen in section */}
      <path
        d="M30 50 q-8 10 -6 22 q2 12 16 12 q14 0 16 -12 q2 -12 -6 -22 z"
        fill="#B5652E"
        stroke="#1A1F1E"
        strokeWidth="1.4"
      />
      <path d="M33 50 h14" stroke="#1A1F1E" strokeWidth="2" />
      <path
        d="M40 0 V48"
        stroke="#2F8FA3"
        strokeWidth="1.5"
        strokeDasharray="2 3"
      />
      <g transform="translate(-14 -24) scale(.9)" className="text-saved">
        <Offshoot stage={stage} className="w-16 h-16" />
      </g>
    </svg>
  );
}

/** This week's use vs the farm's usual week: two bars, the usual one dashed. */
export function WeekBars({
  usual,
  now,
  className = "",
}: {
  usual: number;
  now: number;
  className?: string;
}) {
  const max = Math.max(usual, now) * 1.15 || 1;
  const h = (v: number) => (v / max) * 150;
  const less = now <= usual;
  return (
    <svg
      viewBox="0 0 240 190"
      className={className}
      role="img"
      aria-label={`Usual ${usual.toFixed(0)} cubic metres, this week ${now.toFixed(0)}`}
    >
      <line x1="0" x2="240" y1="160" y2="160" stroke="#1A1F1E" />
      <rect
        x="40"
        y={160 - h(usual)}
        width="60"
        height={h(usual)}
        fill="none"
        stroke="#1A1F1E"
        strokeDasharray="4 4"
        strokeWidth="1.5"
      />
      <m.rect
        x="140"
        width="60"
        y={160 - h(now)}
        height={h(now)}
        fill={less ? "#2F8FA3" : "#C2562B"}
        style={{ originY: 1, transformBox: "fill-box" }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.6, ease: ease.out }}
      />
      <text
        x="70"
        y="178"
        textAnchor="middle"
        fontSize="12"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        usual
      </text>
      <text
        x="170"
        y="178"
        textAnchor="middle"
        fontSize="12"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        this week
      </text>
      <text
        x="70"
        y={152 - h(usual)}
        textAnchor="middle"
        fontSize="13"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {usual.toFixed(0)} m³
      </text>
      <text
        x="170"
        y={152 - h(now)}
        textAnchor="middle"
        fontSize="13"
        fontWeight="600"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {now.toFixed(0)} m³
      </text>
    </svg>
  );
}

/** Tiny weekly-use line with the baseline dashed. */
export function Sparkline({
  values,
  base,
  className = "",
}: {
  values: number[];
  base?: number;
  className?: string;
}) {
  if (values.length < 2) return <span className="text-ink/30">—</span>;
  const all = base ? [...values, base] : values;
  const lo = Math.min(...all) * 0.95;
  const hi = Math.max(...all) * 1.05;
  const x = (i: number) => (i / (values.length - 1)) * 96 + 2;
  const y = (v: number) => 26 - ((v - lo) / (hi - lo || 1)) * 22;
  const d = values
    .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 30" className={className} aria-hidden>
      {base && (
        <line
          x1="0"
          x2="100"
          y1={y(base)}
          y2={y(base)}
          stroke="#1A1F1E"
          strokeOpacity=".35"
          strokeDasharray="2 2"
        />
      )}
      <m.path
        d={d}
        fill="none"
        stroke="#2F8FA3"
        strokeWidth="1.8"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: ease.inOut }}
      />
      <circle
        cx={x(values.length - 1)}
        cy={y(values.at(-1)!)}
        r="2.4"
        fill="#0E3B43"
      />
    </svg>
  );
}

/** Khoos plait: two palm-frond strips crossing over/under, one crossing per week. Filled = photo arrived. */
export function KhoosStreak({ weeks }: { weeks: boolean[] }) {
  const n = weeks.length;
  return (
    <svg
      viewBox={`0 0 ${n * 12 + 2} 20`}
      className="h-5"
      style={{ width: n * 12 + 2 }}
      role="img"
      aria-label={`${weeks.filter(Boolean).length} of ${n} weekly photos received`}
    >
      {weeks.map((ok, i) => {
        const x = i * 12 + 1;
        const a = ok ? "#C9A877" : "#1A1F1E";
        const b = ok ? "#0E3B43" : "#1A1F1E";
        const op = ok ? 1 : 0.18;
        const under =
          i % 2
            ? `M${x} 3 C${x + 6} 3 ${x + 6} 17 ${x + 12} 17`
            : `M${x} 17 C${x + 6} 17 ${x + 6} 3 ${x + 12} 3`;
        const over =
          i % 2
            ? `M${x} 17 C${x + 6} 17 ${x + 6} 3 ${x + 12} 3`
            : `M${x} 3 C${x + 6} 3 ${x + 6} 17 ${x + 12} 17`;
        return (
          <g key={i} fill="none" strokeLinecap="butt" opacity={op}>
            <path d={under} stroke={b} strokeWidth="4" />
            <path d={over} stroke="#EDF0EC" strokeWidth="6.5" />
            <path d={over} stroke={a} strokeWidth="4" />
          </g>
        );
      })}
    </svg>
  );
}
