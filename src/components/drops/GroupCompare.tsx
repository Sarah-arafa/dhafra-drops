"use client";

import { m } from "motion/react";
import type { Farm, MeterReading } from "@/lib/types";
import { summarise, weeklySeries } from "@/lib/calc";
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
  // the headline numbers: same metric as /how (last 4 weeks vs normal week, averaged per group)
  const last4 = (g: Farm["group"]) => {
    const xs = farms.filter((f) => f.group === g).map((f) => summarise(f, readings).last4wPct).filter((v): v is number => v !== undefined);
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
  };
  const r4 = last4("report");
  const c4 = last4("comparison");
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
          <text x={W - R + 10} y={y(rep[n - 1]) + 5} fontSize="14" fontWeight="800" fill="#0B7472">
            {ar ? "مع البطاقة" : "with card"}
          </text>
          <text x={W - R + 10} y={y(cmp[n - 1]) + 5} fontSize="14" fontWeight="800" fill="#1B2559" fillOpacity=".75">
            {ar ? "بدون بطاقة" : "no card"}
          </text>
        </m.g>
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[15px]" dir={ar ? "rtl" : "ltr"}>
        <span>{ar ? "آخر 4 أسابيع:" : "Last 4 weeks:"}</span>
        <span>
          {ar ? "مع البطاقة" : "with the card"} <b dir="ltr">{pc(r4)}</b>
        </span>
        <span>
          {ar ? "بدون بطاقة" : "no card"} <b dir="ltr">{pc(c4)}</b>
        </span>
        <span className="rounded-full bg-turq-text text-white px-3 py-0.5 font-bold">
          {ar ? "أثر البطاقة" : "effect of the card"} <span dir="ltr">{pc(r4 - c4)}</span>
        </span>
      </figcaption>
    </figure>
  );
}
