"use client";

import Link from "next/link";
import { Button, Card } from "@/components/Shell";
import { fmt, pct, summarise } from "@/lib/calc";
import { removeDemo, useStore } from "@/lib/store";

export default function FarmsPage() {
  const s = useStore();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-date">Farms</h1>
        <Link href="/farms/new" className="rounded-full bg-water text-white px-5 py-2.5 font-semibold">
          Add a farm
        </Link>
      </div>
      <Card className="p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-date/60">
            <tr>
              <th className="text-start p-3">Farm</th>
              <th className="text-start">Area</th>
              <th className="text-start">Group</th>
              <th className="text-end">Photos</th>
              <th className="text-end">Baseline / wk</th>
              <th className="text-end p-3">Last 4 wks</th>
            </tr>
          </thead>
          <tbody>
            {s.farms.map((f) => {
              const sum = summarise(f, s.readings);
              return (
                <tr key={f.id} className="border-t border-date/10">
                  <td className="p-3">
                    <Link className="text-water font-semibold" href={`/farms/${f.id}`}>
                      {f.code}
                    </Link>{" "}
                    {f.demo && <span className="text-xs bg-gold/30 rounded px-1.5">DEMO</span>}
                  </td>
                  <td>{f.area}</td>
                  <td>{f.group}</td>
                  <td className="text-end">{s.readings.filter((r) => r.farmId === f.id).length}</td>
                  <td className="text-end">{sum.baselinePerWeek ? `${fmt(sum.baselinePerWeek)} m³` : "–"}</td>
                  <td className={`text-end p-3 font-semibold ${sum.last4wPct !== undefined && sum.last4wPct < 0 ? "text-palm" : ""}`}>
                    {sum.last4wPct !== undefined ? pct(sum.last4wPct) : sum.baselineDone ? "–" : "baseline…"}
                  </td>
                </tr>
              );
            })}
            {!s.farms.length && (
              <tr>
                <td colSpan={6} className="p-3 text-date/60">
                  No farms yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      {s.farms.some((f) => f.demo) && (
        <Button variant="ghost" onClick={() => confirm("Remove the demo farms and their readings?") && removeDemo()}>
          Remove demo data
        </Button>
      )}
    </div>
  );
}
