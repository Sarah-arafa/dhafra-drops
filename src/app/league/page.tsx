"use client";

import { useState } from "react";
import { m } from "motion/react";
import { SectionTitle } from "@/components/Shell";
import { leaguePoints, pct, summarise } from "@/lib/calc";
import { spring } from "@/lib/motion";
import { useStore } from "@/lib/store";

// Ranked by % saved against each farm's OWN usual use, never by total water. Names never shown.

const T = {
  en: {
    title: "Farm Water League",
    sub: "Ranked by how much less water each farm used than its own usual week, over the last 4 weeks. Farms are anonymous.",
    farm: "Farm",
    change: "vs usual",
    pts: "Points",
    empty: "No farm has finished its 3-week starting period yet.",
    palms: "palms",
  },
  ar: {
    title: "دوري مياه المزارع",
    sub: "الترتيب حسب نسبة الماء الذي وفّرته كل مزرعة مقارنةً بأسبوعها المعتاد خلال آخر 4 أسابيع. المزارع بدون أسماء.",
    farm: "المزرعة",
    change: "مقارنةً بالمعتاد",
    pts: "النقاط",
    empty: "لم تُكمل أي مزرعة فترة البداية (3 أسابيع) بعد.",
    palms: "نخلة",
  },
};

/** A farm plot seen from above: a square field with rows of palms. */
function Plot({ palms = 40, rank }: { palms?: number; rank: number }) {
  const n = Math.max(4, Math.min(25, Math.round(palms / 6)));
  const side = Math.ceil(Math.sqrt(n));
  return (
    <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden>
      <rect x="1" y="1" width="46" height="46" fill={rank === 0 ? "#2F8FA3" : "#E3D3B1"} fillOpacity={rank === 0 ? 0.18 : 0.7} stroke="#1A1F1E" strokeOpacity=".5" />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={6 + ((i % side) * 36) / Math.max(1, side - 1)} cy={6 + (Math.floor(i / side) * 36) / Math.max(1, side - 1)} r="2.2" fill="#5E8233" />
      ))}
    </svg>
  );
}

export default function LeaguePage() {
  const s = useStore();
  const [lang, setLang] = useState<"en" | "ar">("ar");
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
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-serif text-[44px] leading-none">{t.title}</h1>
        <button className="press min-h-11 px-3 rounded-doc border border-ink/30 text-[15px]" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
          {lang === "en" ? "عربي" : "English"}
        </button>
      </div>
      <p className="text-[17px] text-ink/80 rule pt-3">{t.sub}</p>
      <p className="text-[14px] text-ink/80">
        {lang === "ar" ? "رابط للمزارعين (بدون قائمة الإدارة): " : "Link to share with farm owners (no operator menu): "}
        <a href="/l" className="underline text-aquifer" dir="ltr">
          /l?f=FARM_ID
        </a>
      </p>
      <SectionTitle aside={<span className="num">{rows.length}</span>}>{lang === "ar" ? "الترتيب" : "Standings"}</SectionTitle>
      <ol>
        {rows.map((r, i) => (
          <m.li layout transition={spring.soft} key={r.f.id} className="flex items-center gap-4 border-b border-ink/10 py-4">
            <span className="font-serif text-[40px] leading-none w-10 text-center tabular-nums">{i + 1}</span>
            <Plot palms={r.f.palmCount} rank={i} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-[18px]">{r.f.code}</p>
              <p className="text-[14px] text-ink/75">
                {r.f.area} · <span dir="ltr">{r.f.palmCount ?? "?"}</span> {t.palms}
              </p>
            </div>
            <div className="text-end">
              <p dir="ltr" className={`num text-[26px] leading-none ${r.sum.last4wPct! < 0 ? "text-saved" : "text-over"}`}>
                {r.sum.last4wPct! < 0 ? "↓" : "↑"} {pct(r.sum.last4wPct!).replace("-", "")}
              </p>
              <p className="text-[13px] text-ink/75 mt-1">
                {t.change} · <span dir="ltr" className="num">{r.points}</span> {t.pts}
              </p>
            </div>
          </m.li>
        ))}
      </ol>
      {!rows.length && <p className="text-ink/75">{t.empty}</p>}
    </div>
  );
}
