"use client";

import Link from "next/link";
import { KhoosStreak, Sparkline } from "@/components/Art";
import { Btn, SectionTitle } from "@/components/Shell";
import { fmt, pct, photoStreak, summarise, weeklySeries } from "@/lib/calc";
import { removeDemo, useStore } from "@/lib/store";

export default function FarmsPage() {
  const s = useStore();
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-serif text-[44px] leading-none">Farms</h1>
        <Link href="/farms/new" className="press inline-flex items-center min-h-12 px-5 rounded-doc bg-aquifer text-lime font-medium">
          Add a farm
        </Link>
      </div>
      <SectionTitle aside={`${s.farms.length} farms`}>Ledger</SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full text-[15px] min-w-[640px]">
          <thead>
            <tr className="text-[12px] uppercase tracking-[0.1em] text-ink/75">
              <th className="text-start font-medium pb-2">Farm</th>
              <th className="text-start font-medium pb-2">Group</th>
              <th className="text-start font-medium pb-2">Weekly photos</th>
              <th className="text-end font-medium pb-2">Usual / week</th>
              <th className="text-start font-medium pb-2 ps-6">Trend</th>
              <th className="text-end font-medium pb-2">Last 4 weeks</th>
            </tr>
          </thead>
          <tbody>
            {s.farms.map((f) => {
              const sum = summarise(f, s.readings);
              return (
                <tr key={f.id} className="border-t border-ink/10">
                  <td className="py-3.5">
                    <Link className="font-medium hover:text-aquifer" href={`/farms/${f.id}`}>
                      {f.code}
                    </Link>
                    {f.demo && <span className="ms-2 font-mono text-[11px] tracking-widest text-over">DEMO</span>}
                    <span className="block text-[13px] text-ink/75">
                      {f.area} · {f.palmCount ?? "?"} palms
                    </span>
                  </td>
                  <td className="text-ink/80">{f.group === "report" ? "Reports" : "Comparison"}</td>
                  <td>
                    <KhoosStreak weeks={photoStreak(f, s.readings)} />
                  </td>
                  <td className="text-end num">{sum.baselinePerWeek ? `${fmt(sum.baselinePerWeek, 0)} m³` : "—"}</td>
                  <td className="ps-6">
                    <Sparkline values={weeklySeries(f, s.readings)} base={sum.baselinePerWeek} className="w-28 h-8" />
                  </td>
                  <td className={`text-end num text-[18px] ${sum.last4wPct !== undefined && sum.last4wPct < 0 ? "text-saved" : sum.last4wPct ? "text-over" : "text-ink/75"}`}>
                    {sum.last4wPct !== undefined ? pct(sum.last4wPct) : sum.baselineDone ? "—" : "starting"}
                  </td>
                </tr>
              );
            })}
            {!s.farms.length && (
              <tr>
                <td colSpan={6} className="py-6 text-ink/75">
                  No farms yet. Add the first one during your call.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {s.farms.some((f) => f.demo) && (
        <Btn variant="quiet" onClick={() => confirm("Remove the demo farms and their readings?") && removeDemo()}>
          Remove demo data
        </Btn>
      )}
    </div>
  );
}
