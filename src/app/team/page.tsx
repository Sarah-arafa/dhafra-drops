"use client";

import Link from "next/link";
import { Plot } from "@/components/Plan";
import { SheetHeading } from "@/components/Shell";
import { daysBetween, pct, summarise } from "@/lib/calc";
import { today, useStore } from "@/lib/store";

// Team console home: what to do this week, farm by farm. Plain words, one action per row.
export default function TeamHome() {
  const s = useStore();
  const now = today();
  const rows = s.farms.map((f) => {
    const sum = summarise(f, s.readings);
    const last = s.readings.filter((r) => r.farmId === f.id).sort((a, b) => b.date.localeCompare(a.date))[0];
    const daysSincePhoto = last ? daysBetween(last.date, now) : undefined;
    const needsPhoto = daysSincePhoto === undefined || daysSincePhoto >= 7;
    const cardReady = f.group === "report" && sum.latest && sum.pctChange !== undefined && !s.sentReports.some((r) => r.farmId === f.id && r.week === sum.latest!.to);
    return { f, sum, daysSincePhoto, needsPhoto, cardReady };
  });
  const todo = rows.filter((r) => r.needsPhoto || r.cardReady).length;
  const litres = s.drops.reduce((a, d) => a + d.litres, 0);

  return (
    <div className="space-y-10">
      <section className="rounded-[18px] bg-indigo text-cream p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-[34px] leading-tight">{todo ? `${todo} thing${todo > 1 ? "s" : ""} to do this week` : "All done for this week"}</p>
          <p className="text-cream/85 text-[17px] mt-1">Ask each farm for one meter photo a week, then send its card.</p>
        </div>
        <Link href="/farms/new" className="press inline-flex items-center min-h-12 px-6 rounded-full bg-saffron text-indigo font-bold">
          + Add a farm
        </Link>
      </section>

      <section>
        <SheetHeading>This week, farm by farm</SheetHeading>
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {rows.map(({ f, sum, daysSincePhoto, needsPhoto, cardReady }) => (
            <li key={f.id} className="py-4 grid gap-4 sm:grid-cols-[110px_1fr_auto] items-center">
              <Plot saved={-(sum.last4wPct ?? 0)} kind={f.group === "comparison" ? "comparison" : sum.last4wPct === undefined ? "starting" : "report"} palms={f.palmCount} className="w-[110px] h-auto" decorative />
              <div>
                <p className="font-display text-[24px] text-indigo leading-tight">
                  {f.code} {f.demo && <span className="text-[13px] font-sans font-bold rounded-full bg-madder text-white px-2 py-0.5 align-middle">EXAMPLE</span>}
                </p>
                <p className="text-[15px] text-ink/85">
                  {f.area} · {f.group === "report" ? "gets weekly cards" : "no cards (for comparison)"} ·{" "}
                  {daysSincePhoto === undefined ? "no photo yet" : daysSincePhoto === 0 ? "photo today" : `last photo ${daysSincePhoto} day${daysSincePhoto > 1 ? "s" : ""} ago`}
                  {sum.last4wPct !== undefined && ` · ${pct(sum.last4wPct)} vs its normal week`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {needsPhoto && (
                  <Link href={`/farms/${f.id}#readings`} className="press inline-flex items-center min-h-11 px-4 rounded-full border-2 border-indigo/30 text-indigo font-semibold">
                    Add this week’s photo
                  </Link>
                )}
                {cardReady && (
                  <Link href={`/farms/${f.id}#messages`} className="press inline-flex items-center min-h-11 px-4 rounded-full bg-turq text-indigo font-bold">
                    Send card
                  </Link>
                )}
                {!needsPhoto && !cardReady && <span className="text-palm font-semibold">✓ Done</span>}
              </div>
            </li>
          ))}
          {!rows.length && <li className="py-6 text-ink/85">No farms yet. Add the first one after your call.</li>}
        </ul>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Link href="/drops" className="press block rounded-[18px] bg-mist p-5">
          <p className="font-display text-[26px] text-indigo">Mosque &amp; AC water</p>
          <p className="text-[17px] mt-1">{litres ? `${litres.toLocaleString("en-US", { maximumFractionDigits: 1 })} litres logged` : "Nothing logged yet: do a 1-hour bucket test"} →</p>
        </Link>
        <Link href="/" className="press block rounded-[18px] bg-mist p-5">
          <p className="font-display text-[26px] text-indigo">Public page</p>
          <p className="text-[17px] mt-1">What judges and visitors see →</p>
        </Link>
      </section>
    </div>
  );
}
