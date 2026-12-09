"use client";

import Link from "next/link";
import { Card, Stat } from "@/components/Shell";
import { fmt, pct, summarise } from "@/lib/calc";
import { useStore } from "@/lib/store";

const OFFSHOOT_L_PER_DAY = 51.3; // Al-Humaid & Kassem 2005 (gross requirement, Saudi Arabia)

export default function Dashboard() {
  const s = useStore();
  const sums = s.farms.map((f) => ({ f, sum: summarise(f, s.readings) }));
  const report = sums.filter((x) => x.f.group === "report");
  const comparison = sums.filter((x) => x.f.group === "comparison");
  const avg = (xs: typeof sums) => {
    const v = xs.map((x) => x.sum.last4wPct).filter((x): x is number => x !== undefined);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
  };
  const rAvg = avg(report);
  const cAvg = avg(comparison);
  const effect = rAvg !== undefined && cAvg !== undefined ? rAvg - cAvg : undefined;
  const saved = report.reduce((a, x) => a + x.sum.savedM3, 0);
  const litres = s.drops.reduce((a, d) => a + d.litres, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-water text-white p-7 relative overflow-hidden">
        <div aria-hidden className="absolute -end-12 -bottom-16 h-56 w-56 rounded-full bg-white/10" />
        <p className="text-white/80 text-sm">Track 1 · Protecting Al Dhafra&apos;s water</p>
        <h1 className="text-3xl font-bold mt-1">Save a drop, catch a drop.</h1>
        <p className="mt-2 max-w-xl text-white/90">
          Farms get weekly private feedback against their own past use and join an opt-in league. AC water from nearby buildings goes to young palms, with
          every litre measured.
        </p>
      </section>

      <div>
        <h2 className="font-bold text-date mb-3">Farm Water League (save a drop)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Farms signed up" value={s.farms.length} sub={`${report.length} report · ${comparison.length} comparison`} />
          <Stat label="Meter photos received" value={s.readings.length} />
          <Stat label="Water saved by report farms" value={`${fmt(saved)} m³`} sub="vs each farm's own baseline" />
          <Stat
            label="Pilot effect (last 4 weeks)"
            value={effect === undefined ? "–" : pct(effect)}
            sub="report farms' change minus comparison farms' change"
          />
        </div>
      </div>

      <div>
        <h2 className="font-bold text-date mb-3">Drops device (catch a drop)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Devices" value={s.devices.length} />
          <Stat label="Litres caught" value={fmt(litres, 1)} />
          <Stat label="Days measured" value={new Set(s.drops.map((d) => d.deviceId + d.date)).size} />
          <Stat label="= offshoot-days of water" value={fmt(litres / OFFSHOOT_L_PER_DAY, 1)} sub="at ~51 L per offshoot per day" />
        </div>
      </div>

      <Card className="flex flex-wrap gap-3 items-center justify-between">
        <p className="text-date/80">Next: add real farms, log your home bucket test every day.</p>
        <div className="flex gap-2">
          <Link href="/farms/new" className="rounded-full bg-water text-white px-5 py-2.5 font-semibold">
            Add a farm
          </Link>
          <Link href="/drops" className="rounded-full border border-date/30 px-5 py-2.5 font-semibold">
            Log litres
          </Link>
        </div>
      </Card>
    </div>
  );
}
