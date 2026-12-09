"use client";

import { useState } from "react";
import { Card } from "@/components/Shell";
import { leaguePoints, pct, summarise } from "@/lib/calc";
import { useStore } from "@/lib/store";

// Ranked by % saved against each farm's OWN baseline, never by total water,
// so small and large farms compete fairly. Names are never shown.

const T = {
  en: { title: "Farm Water League", sub: "Ranked by % water saved against each farm's own usual use (last 4 weeks).", farm: "Farm", saved: "Change", pts: "Points", empty: "No farms have finished their baseline yet.", rank: "#" },
  ar: { title: "دوري مياه المزارع", sub: "الترتيب حسب نسبة الماء الموفَّر مقارنةً بالاستهلاك المعتاد لكل مزرعة (آخر 4 أسابيع).", farm: "المزرعة", saved: "التغيّر", pts: "النقاط", empty: "لم تُكمل أي مزرعة فترة الأساس بعد.", rank: "#" },
};

export default function LeaguePage() {
  const s = useStore();
  const [lang, setLang] = useState<"en" | "ar">("en");
  const t = T[lang];
  const rows = s.farms
    .filter((f) => f.leagueOptIn && f.group === "report")
    .map((f) => {
      const sum = summarise(f, s.readings);
      return { f, sum, points: leaguePoints(sum, s.bonus.filter((b) => b.farmId === f.id && b.approved)) };
    })
    .filter((r) => r.sum.last4wPct !== undefined)
    .sort((a, b) => a.sum.last4wPct! - b.sum.last4wPct!);

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-date">{t.title}</h1>
        <button className="text-sm border border-date/30 rounded-full px-3 py-1" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
          {lang === "en" ? "عربي" : "English"}
        </button>
      </div>
      <p className="text-date/70">{t.sub}</p>
      <Card className="p-0">
        <table className="w-full">
          <thead className="text-sm text-date/60">
            <tr>
              <th className="p-3 text-start">{t.rank}</th>
              <th className="text-start">{t.farm}</th>
              <th className="text-end">{t.saved}</th>
              <th className="p-3 text-end">{t.pts}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.f.id} className="border-t border-date/10">
                <td className="p-3 font-bold text-lg">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
                <td>
                  <span className="font-semibold">{r.f.code}</span> <span className="text-sm text-date/60">{r.f.area}</span>
                </td>
                <td className={`text-end font-semibold ${r.sum.last4wPct! < 0 ? "text-palm" : "text-red-700"}`}>{pct(r.sum.last4wPct!)}</td>
                <td className="p-3 text-end">{r.points}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={4} className="p-3 text-date/60">
                  {t.empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
