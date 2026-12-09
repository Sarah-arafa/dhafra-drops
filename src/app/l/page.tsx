"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LeagueTiers } from "@/components/LeagueTiers";
import { TIER_TEXT, tierFor } from "@/components/Plan";
import { summarise } from "@/lib/calc";
import { useStore } from "@/lib/store";

// PUBLIC league link for farm owners: Arabic, no operator menu, no names, no readings.
// ?f=<farm id> highlights the owner's own plot. Demo farms are hidden unless ?demo=1.

function League() {
  const s = useStore();
  const q = useSearchParams();
  const mine = q.get("f");
  const showDemo = q.get("demo") === "1";
  const rows = s.farms
    .filter((f) => f.leagueOptIn && f.group === "report" && (showDemo || !f.demo))
    .map((f) => ({ f, pct: summarise(f, s.readings).last4wPct }))
    .filter((r): r is { f: typeof r.f; pct: number } => r.pct !== undefined);
  const me = rows.find((r) => r.f.id === mine);

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-4xl px-5 py-8 space-y-6">
      <header className="flex items-end justify-between gap-4 border-b border-ink/40 pb-4">
        <div>
          <p className="text-[16px] text-ink/80">قطرات الظفرة · الظفرة</p>
          <h1 className="text-[36px] font-semibold leading-tight">دوري مياه المزارع</h1>
        </div>
      </header>
      {me && (
        <p className="text-[24px] leading-snug">
          مزرعتك في مستوى <b className={tierFor(me.pct) === "great" || tierFor(me.pct) === "good" ? "text-palm" : ""}>«{TIER_TEXT[tierFor(me.pct)].ar}»</b>
          {me.pct < 0 && (
            <>
              {" "}
              ووفّرت <span className="font-meter text-[30px]">{Math.round(-me.pct * 100)}٪</span> من المعتاد
            </>
          )}
        </p>
      )}
      <p className="text-[18px] text-ink/85 leading-relaxed">نرتّب المزارع حسب توفيرها مقارنة بمعتادها في آخر 4 أسابيع. ما نعرض أسماء ولا قراءات عدّادات.</p>
      {rows.length ? <LeagueTiers rows={rows} lang="ar" mine={mine} /> : <p className="text-[18px] text-ink/80">لم تُكمل أي مزرعة فترة البداية (3 أسابيع) بعد. نراكم قريباً 🌴</p>}
      <p className="text-[15px] text-ink/85">يُحدَّث كل أسبوع · وفّر الماي، يدوم الطوي 🌴</p>
    </div>
  );
}

export default function PublicLeague() {
  return (
    <Suspense>
      <League />
    </Suspense>
  );
}
