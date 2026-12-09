"use client";

import Link from "next/link";
import { m } from "motion/react";
import { Contours, Jerrycans, Odometer, Plot, SlopeChart, TANKER_M3, TankerRow, Verdict, Yihlah } from "@/components/Plan";
import { SheetHeading } from "@/components/Shell";
import { pct, summarise } from "@/lib/calc";
import { ease } from "@/lib/motion";
import { useStore } from "@/lib/store";

// Farm positions in the flat corridor between the dunes, along Liwa's arc (abstract, not real locations).
const SPOTS = [
  { x: 40, y: 60 },
  { x: 62, y: 50 },
  { x: 82, y: 62 },
  { x: 30, y: 82 },
  { x: 52, y: 82 },
  { x: 72, y: 84 },
];
// empty plots still to recruit (target: 16–20 farms), placed where real farms never go
const VACANT = [
  { x: 64, y: 22 },
  { x: 86, y: 30 },
  { x: 90, y: 86 },
  { x: 12, y: 84 },
];

function NorthArrow() {
  return (
    <svg viewBox="0 0 30 44" className="w-6 h-auto" aria-hidden>
      <path d="M15 4 L23 30 L15 24 L7 30 Z" fill="#2A2420" />
      <path d="M15 4 L15 24 L7 30 Z" fill="#EDE6D6" stroke="#2A2420" strokeWidth="1" />
      <text x="15" y="42" textAnchor="middle" fontSize="10" fill="#2A2420" style={{ fontFamily: "var(--font-meter)" }}>
        N
      </text>
    </svg>
  );
}

/** Angled leader line from the plot corner to its label, ending in a dot on the plot. */
function Leader() {
  return (
    <svg viewBox="0 0 28 18" className="w-7 h-[18px] shrink-0 -mt-2 rtl:-scale-x-100" aria-hidden>
      <circle cx="3" cy="3" r="2.2" fill="#2A2420" />
      <path d="M3 3 L16 15 H28" fill="none" stroke="#2A2420" strokeWidth="1.2" />
    </svg>
  );
}

export default function Overview() {
  const s = useStore();
  const rows = s.farms.map((f) => ({ f, sum: summarise(f, s.readings) }));
  const withPct = (g: "report" | "comparison") =>
    rows.filter((x) => x.f.group === g && x.sum.last4wPct !== undefined).map((x) => ({ id: x.f.id, pct: x.sum.last4wPct! }));
  const report = withPct("report");
  const comparison = withPct("comparison");
  const avg = (xs: { pct: number }[]) => (xs.length ? xs.reduce((a, b) => a + b.pct, 0) / xs.length : undefined);
  const r = avg(report);
  const c = avg(comparison);
  const effect = r !== undefined && c !== undefined ? r - c : undefined;
  const savedM3 = Math.max(0, rows.filter((x) => x.f.group === "report").reduce((a, x) => a + x.sum.savedM3, 0));
  const litres = s.drops.reduce((a, d) => a + d.litres, 0);
  const unverified = s.readings.filter((x) => !x.photo).length;
  const toRecruit = Math.max(0, 16 - rows.length);

  const cartouche = (
    <div className="bg-sabkha border border-ink/60 p-4 lg:max-w-[20rem]">
      <p className="font-meter text-[16px] text-dune-ink">PLAN 01 · PILOT FARMS · LIWA</p>
      <h1 id="plan-title" className="maplabel text-[30px] leading-[1.05] mt-1">
        {effect === undefined ? "Waiting for the first full month of photos" : effect < 0 ? `Reports cut water use by ${Math.abs(Math.round(effect * 100))}%` : `No saving yet (${pct(effect)})`}
      </h1>
      <p className="text-[15px] text-ink/85 mt-2 leading-snug">
        Each plot is a farm in the pilot, seen from above. Blue around the palms = water it pumped less than its own usual week. Hatched plots are comparison
        farms: they send photos but get no reports.
      </p>
    </div>
  );

  return (
    <div className="space-y-14">
      {/* SITE PLAN */}
      <section aria-labelledby="plan-title" className="space-y-3">
        <div className="lg:hidden">{cartouche}</div>
        <div className="relative plan border border-ink/40 rounded-doc overflow-hidden aspect-[4/5] sm:aspect-[4/3] lg:aspect-[16/9]">
          <Contours className="absolute inset-0 w-full h-full" />
          <div className="hidden lg:block absolute top-4 start-4 z-10">{cartouche}</div>

          {/* plots still to recruit */}
          {rows.length > 0 && (
            <div aria-hidden className="absolute inset-0 pointer-events-none">
              {VACANT.slice(0, Math.min(4, toRecruit)).map((v, i) => (
                <div key={i} className="absolute w-[16%] lg:w-[11%] -translate-x-1/2 -translate-y-1/2 opacity-60" style={{ left: `${v.x}%`, top: `${v.y}%` }}>
                  <Plot kind="vacant" className="w-full h-auto" />
                </div>
              ))}
              <p className="absolute font-meter text-[15px] text-ink/80" style={{ left: `${VACANT[0].x - 6}%`, top: `${VACANT[0].y - 12}%` }}>
                {toRecruit} plots to recruit
              </p>
            </div>
          )}

          {/* pilot farms: position on a plain element, animation on an inner one (so transforms don't fight) */}
          <ul>
            {rows.map(({ f, sum }, i) => {
              const spot = SPOTS[i % SPOTS.length];
              const kind = f.group === "comparison" ? "comparison" : sum.last4wPct === undefined ? "starting" : "report";
              const saved = -(sum.last4wPct ?? 0);
              const weekly = sum.baselinePerWeek ?? 0;
              return (
                <li key={f.id} className="absolute w-[40%] sm:w-[28%] lg:w-[21%] max-w-[260px] -translate-x-1/2 -translate-y-1/2" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
                  <m.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.6 + i * 0.15, duration: 0.4, ease: ease.out }}>
                    <Link href={`/farms/${f.id}`} className="group block">
                      <span className="block shadow-[0_8px_16px_-10px_rgba(42,36,32,.5)] group-hover:-translate-y-0.5 transition-transform">
                        <Plot saved={saved} kind={kind} palms={f.palmCount} delay={2 + i * 0.15} seed={i + 1} className="block w-full h-auto" decorative />
                      </span>
                      <span className="flex items-start gap-0.5 mt-1">
                        <Leader />
                        <span className="bg-sabkha/95 px-1.5 py-0.5 border border-ink/40">
                          <span className="maplabel text-[16px] block leading-tight">
                            {f.code}
                            {f.demo && <span className="text-sarooj-text"> · demo</span>}
                          </span>
                          <span className="text-[13px] text-ink/85 block">
                            {kind === "comparison"
                              ? `comparison · ${sum.last4wPct !== undefined ? pct(sum.last4wPct) : "—"}`
                              : kind === "starting"
                                ? "starting period"
                                : `${pct(sum.last4wPct!)} · ${((weekly * saved) / TANKER_M3).toFixed(1)} tanker/wk`}
                          </span>
                        </span>
                      </span>
                    </Link>
                  </m.div>
                </li>
              );
            })}
          </ul>

          {/* scale bar + north arrow, as a strip along the bottom edge */}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-4 py-2 bg-sabkha/85 border-t border-ink/30" dir="ltr">
            <div className="flex items-center gap-3">
              <div className="flex">
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} className={`h-2 w-6 border border-ink ${k % 2 ? "bg-sabkha" : "bg-ink"}`} />
                ))}
              </div>
              <span className="font-meter text-[14px]">plots not to scale · 1 tanker = 10 m³</span>
            </div>
            <NorthArrow />
          </div>
          {!rows.length && <p className="absolute inset-0 grid place-items-center text-ink/80">No farms yet. Add one on sheet 02.</p>}
        </div>
      </section>

      {/* THE PROOF */}
      <section className="grid gap-10 lg:grid-cols-[1.25fr_1fr] items-center">
        <div>
          <SheetHeading n="01.1" ar="الدليل">
            The proof
          </SheetHeading>
          <div className="bg-[#F6F1E6] border border-ink/25 p-4">
            <SlopeChart report={report} comparison={comparison} />
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-[20px] leading-relaxed">
            Season and weather change every farm’s water use, so the pilot keeps <b>comparison farms</b> that send photos but get no reports. The gap between the
            two lines is what the weekly reports did.
          </p>
          <p className="text-[15px] text-ink/85 border-s-2 border-dune ps-3">
            Honest limits: {rows.length} farms show the direction, not statistical proof. {unverified} of {s.readings.length} readings have no photo yet (unverified). A
            realistic target is about 4%: that is what letters comparing groundwater use achieved with 3,000+ irrigators in Colorado and Kansas.
          </p>
        </div>
      </section>

      {/* SAVED, IN TANKERS */}
      <section>
        <SheetHeading n="01.2" ar="ما وفّرناه بالتانكرات">
          Saved so far, in water tankers
        </SheetHeading>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="font-meter text-[64px] leading-none" dir="ltr">
            {(savedM3 / TANKER_M3).toFixed(1)}
          </p>
          <TankerRow m3={savedM3} max={24} label={`${(savedM3 / TANKER_M3).toFixed(1)} tankers saved`} />
          {r !== undefined && <Verdict pct={r} />}
        </div>
        <p className="mt-2 text-[14px] text-ink/85">{Math.round(savedM3)} m³ less pumped by report farms than their own usual weeks · 1 tanker = 10 m³ = 10,000 litres</p>
      </section>

      {/* AC WATER: a full section only once there is real data */}
      {litres > 0 ? (
        <section className="grid gap-8 md:grid-cols-[auto_1fr] items-center border-t border-ink/25 pt-10">
          <Yihlah fill={Math.min(1, litres / 40)} className="w-36 h-auto mx-auto" />
          <div>
            <SheetHeading n="01.3" ar="ماء المكيّفات">
              Catch a drop
            </SheetHeading>
            <div className="flex flex-wrap items-end gap-6">
              <span className="text-[44px]">
                <Odometer value={litres} decimals={1} />
              </span>
              <span className="text-[16px] text-ink/85 pb-1">litres of AC water caught for young palms</span>
            </div>
            <div className="mt-3">
              <Jerrycans litres={litres} />
            </div>
          </div>
        </section>
      ) : (
        <p className="border-t border-ink/25 pt-6 text-[16px] text-ink/85">
          AC water: nothing logged yet.{" "}
          <Link href="/drops" className="inline-flex items-center min-h-11 underline underline-offset-4 text-water-deep">
            Log the first bucket test →
          </Link>
        </p>
      )}
    </div>
  );
}
