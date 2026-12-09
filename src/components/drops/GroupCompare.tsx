"use client";

import { m } from "motion/react";
import type { Farm, MeterReading } from "@/lib/types";
import { weeklySeries } from "@/lib/calc";
import { ease } from "@/lib/motion";

// Weekly use vs each farm's own normal week, averaged per group.
// Farms that get the card vs comparison farms that only send photos.
function groupLine(farms: Farm[], readings: MeterReading[]) {
  const rows = farms.map((f) => {
    const w = weeklySeries(f, readings);
    const base = w.slice(0, f.baselineWeeks);
    const b = base.reduce((a, x) => a + x, 0) / (base.length || 1);
    return w.slice(f.baselineWeeks).map((x) => x / b - 1);
  });
  const n = Math.min(...rows.map((r) => r.length));
  if (!rows.length || !isFinite(n) || n < 1) return [];
  return Array.from({ length: n }, (_, i) => rows.reduce((a, r) => a + r[i], 0) / rows.length);
}

export function GroupCompare({ farms, readings, lang }: { farms: Farm[]; readings: MeterReading[]; lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const rep = groupLine(farms.filter((f) => f.group === "report"), readings);
  const cmp = groupLine(farms.filter((f) => f.group === "comparison"), readings);
  const n = Math.min(rep.length, cmp.length);
  if (n < 2) return null;
  const W = 580, H = 260, L = 70, R = 130, T = 20, B = 40;
  const lo = -0.12, hi = 0.04;
  const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
  const y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const path = (xs: number[]) => xs.slice(0, n).map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const pc = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%`;
  const area = `${path(rep)} L${x(n - 1)} ${y(cmp[n - 1])} ${cmp.slice(0, n).map((v, i) => `L${x(n - 1 - i)} ${y(cmp[n - 1 - i])}`).join(" ")} Z`;
  return (
    <figure dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ar ? `المزارع التي تصلها البطاقة: ${pc(rep[n - 1])}. المزارع بدون بطاقة: ${pc(cmp[n - 1])}.` : `Farms getting the card: ${pc(rep[n - 1])}. Farms without: ${pc(cmp[n - 1])}.`}>
        {[0.04, 0, -0.04, -0.08, -0.12].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#1B2559" strokeOpacity={v === 0 ? 0.5 : 0.1} strokeDasharray={v === 0 ? "6 5" : undefined} />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#141B3D" style={{ fontFamily: "var(--font-ui)" }}>
              {v === 0 ? (ar ? "المعتاد" : "usual") : pc(v)}
            </text>
          </g>
        ))}
        <text x={14} y={y(-0.04)} transform={`rotate(-90 14 ${y(-0.04)})`} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B7472" style={{ fontFamily: "var(--font-ui)" }}>
          {ar ? "ماء أقل ←" : "← less water"}
        </text>
        <m.path d={area} fill="#F2A900" initial={{ opacity: 0 }} whileInView={{ opacity: 0.22 }} viewport={{ once: true }} transition={{ delay: 1.3, duration: 0.6 }} />
        <m.path d={path(cmp)} fill="none" stroke="#1B2559" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: ease.out }} />
        <m.path d={path(rep)} fill="none" stroke="#0B7472" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.3, ease: ease.out }} />
        {Array.from({ length: n }, (_, i) => (
          <text key={i} x={x(i)} y={H - 14} textAnchor="middle" fontSize="12" fill="#141B3D" style={{ fontFamily: "var(--font-ui)" }}>
            {ar ? `أسبوع ${i + 1}` : `wk ${i + 1}`}
          </text>
        ))}
        <m.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.4 }} style={{ fontFamily: "var(--font-ui)" }}>
          <text x={W - R + 10} y={y(rep[n - 1]) + 6} fontSize="22" fontWeight="800" fill="#0B7472">
            {pc(rep[n - 1])}
          </text>
          <text x={W - R + 10} y={y(rep[n - 1]) + 22} fontSize="12" fill="#0B7472">
            {ar ? "مزارع البطاقة (متوسط)" : "card farms, average"}
          </text>
          <text x={W - R + 10} y={y(cmp[n - 1]) - 10} fontSize="22" fontWeight="800" fill="#1B2559" fillOpacity=".7">
            {pc(cmp[n - 1])}
          </text>
          <text x={W - R + 10} y={y(cmp[n - 1]) + 6} fontSize="12" fill="#1B2559">
            {ar ? "بدون بطاقة" : "no card"}
          </text>
        </m.g>
      </svg>
    </figure>
  );
}
