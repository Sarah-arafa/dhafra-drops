"use client";

import { useState } from "react";
import { LeagueTiers } from "@/components/LeagueTiers";
import { SheetHeading } from "@/components/Shell";
import { summarise } from "@/lib/calc";
import { useStore } from "@/lib/store";

export default function LeaguePage() {
  const s = useStore();
  const [lang, setLang] = useState<"en" | "ar">("en");
  const rows = s.farms
    .filter((f) => f.leagueOptIn && f.group === "report")
    .map((f) => ({ f, pct: summarise(f, s.readings).last4wPct }))
    .filter((r): r is { f: typeof r.f; pct: number } => r.pct !== undefined);

  return (
    <div className="space-y-6 max-w-5xl" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <SheetHeading
        n="03"
        ar="دوري مياه المزارع"
        aside={
          <button className="press min-h-11 px-3 rounded-doc border border-ink/40" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
            {lang === "en" ? "عربي" : "English"}
          </button>
        }
      >
        {lang === "ar" ? "الدوري" : "Farm Water League"}
      </SheetHeading>
      <p className="text-[17px] text-ink/85 max-w-3xl">
        {lang === "ar"
          ? "المزارع في مستويات حسب ما وفّرته مقارنةً بأسبوعها المعتاد خلال آخر 4 أسابيع. لا ترتيب أخير، ولا أسماء."
          : "Farms sit in bands by how much less they used than their own usual week over the last 4 weeks. No last place, no names."}
      </p>
      <LeagueTiers rows={rows} lang={lang} />
      <p className="text-[14px] text-ink/80">
        Share with owners: <a className="underline text-water-deep" href="/l">/l?f=FARM_ID</a> (Arabic, no operator menu, highlights their own farm).
      </p>
    </div>
  );
}
