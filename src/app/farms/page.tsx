"use client";

import Link from "next/link";
import { Plot } from "@/components/Plan";
import { Btn, SheetHeading } from "@/components/Shell";
import { fmt, pct, photoStreak, summarise } from "@/lib/calc";
import { removeDemo, useStore } from "@/lib/store";

export default function FarmsPage() {
  const s = useStore();
  return (
    <div className="space-y-6">
      <SheetHeading
        n="02"
        ar="المزارع"
        aside={
          <Link href="/farms/new" className="press inline-flex items-center min-h-11 px-5 rounded-doc bg-palm text-sabkha font-medium">
            Add a farm
          </Link>
        }
      >
        Farms in the pilot
      </SheetHeading>
      <ul className="grid gap-px bg-ink/20 border border-ink/20 sm:grid-cols-2 lg:grid-cols-3">
        {s.farms.map((f) => {
          const sum = summarise(f, s.readings);
          const kind = f.group === "comparison" ? "comparison" : sum.last4wPct === undefined ? "starting" : "report";
          const streak = photoStreak(f, s.readings);
          return (
            <li key={f.id} className="bg-sabkha">
              <Link href={`/farms/${f.id}`} className="group block p-5 hover:bg-[#F6F1E6] h-full">
                <Plot saved={-(sum.last4wPct ?? 0)} kind={kind} palms={f.palmCount} className="w-full h-auto" title={f.code} />
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="maplabel text-[24px]">
                    {f.code}
                    {f.demo && <span className="text-sarooj-text text-[14px]"> · demo</span>}
                  </span>
                  <span className={`font-meter text-[26px] ${sum.last4wPct !== undefined && sum.last4wPct < 0 ? "text-water-deep" : "text-ink/80"}`} dir="ltr">
                    {sum.last4wPct !== undefined ? pct(sum.last4wPct) : "—"}
                  </span>
                </div>
                <p className="text-[14px] text-ink/80">
                  {f.area} · {f.group === "report" ? "gets reports" : "comparison"} · usual {sum.baselinePerWeek ? `${fmt(sum.baselinePerWeek, 0)} m³/wk` : "—"}
                </p>
                <div className="mt-3 flex gap-1" role="img" aria-label={`${streak.filter(Boolean).length} of ${streak.length} weekly photos`}>
                  {streak.map((ok, i) => (
                    <span key={i} className={`h-4 w-3 border ${ok ? "bg-dune border-dune-shade" : "border-ink/30"}`} />
                  ))}
                </div>
              </Link>
            </li>
          );
        })}
        {!s.farms.length && <li className="bg-sabkha p-6 text-ink/80">No farms yet. Add the first one during your call.</li>}
      </ul>
      {s.farms.some((f) => f.demo) && (
        <Btn variant="quiet" onClick={() => confirm("Remove the demo farms and their readings?") && removeDemo()}>
          Remove demo data
        </Btn>
      )}
    </div>
  );
}
