"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { m } from "motion/react";
import { leaguePoints, summarise } from "@/lib/calc";
import { spring } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { farmName } from "@/lib/tips";

// PUBLIC league link for farm owners. Arabic only, no operator menu, no farm pages,
// no names, no readings. Add ?f=<farm id> to highlight the owner's own farm.
// Demo farms are hidden unless ?demo=1.

const AREAS: Record<string, string> = { liwa: "ليوا", "madinat zayed": "مدينة زايد", ghayathi: "غياثي", mirfa: "المرفأ", ruwais: "الرويس" };
const areaAr = (a: string) => AREAS[a.replace(/\(.*\)/, "").trim().toLowerCase()] ?? a;

function Plot({ palms = 40, mine }: { palms?: number; mine: boolean }) {
  const n = Math.max(4, Math.min(25, Math.round(palms / 6)));
  const side = Math.ceil(Math.sqrt(n));
  return (
    <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden>
      <rect x="1" y="1" width="46" height="46" fill={mine ? "#2F8FA3" : "#D49A5E"} fillOpacity={mine ? 0.25 : 0.35} stroke="#1A1F1E" strokeOpacity=".5" />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={6 + ((i % side) * 36) / Math.max(1, side - 1)} cy={6 + (Math.floor(i / side) * 36) / Math.max(1, side - 1)} r="2.4" fill="#4A6A27" />
      ))}
    </svg>
  );
}

function League() {
  const s = useStore();
  const q = useSearchParams();
  const mine = q.get("f");
  const showDemo = q.get("demo") === "1";
  const rows = s.farms
    .filter((f) => f.leagueOptIn && f.group === "report" && (showDemo || !f.demo))
    .map((f) => {
      const sum = summarise(f, s.readings);
      return { f, sum, points: leaguePoints(sum, s.bonus.filter((b) => b.farmId === f.id && b.approved)) };
    })
    .filter((r) => r.sum.last4wPct !== undefined)
    .sort((a, b) => a.sum.last4wPct! - b.sum.last4wPct!);
  const myRank = rows.findIndex((r) => r.f.id === mine);

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-xl px-5 py-8 space-y-6">
      <header>
        <p className="text-[15px] text-ink/80">قطرات الظفرة · الظفرة، أبوظبي</p>
        <h1 className="font-sans font-semibold text-[38px] leading-tight mt-1">دوري مياه المزارع</h1>
        <div className="rule-strong mt-3" />
      </header>
      {myRank >= 0 && (
        <m.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-[24px] leading-snug">
          مزرعتك في المرتبة <span className="num text-aquifer text-[30px]">{myRank + 1}</span> من <span className="num">{rows.length}</span> {rows.length >= 3 && rows.length <= 10 ? "مزارع" : "مزرعة"}
        </m.p>
      )}
      <p className="text-[18px] text-ink/85 leading-relaxed">
        الترتيب حسب الماء الذي وفّرته كل مزرعة مقارنةً بأسبوعها المعتاد، خلال آخر 4 أسابيع. لا تظهر أسماء المزارع ولا أرقام العدّادات.
      </p>
      <ol className="border-t border-ink/15">
        {rows.map((r, i) => {
          const saved = -Math.round(r.sum.last4wPct! * 100);
          const isMine = r.f.id === mine;
          return (
            <m.li layout transition={spring.soft} key={r.f.id} className={`flex items-center gap-4 border-b border-ink/15 py-4 ${isMine ? "bg-water/10 -mx-3 px-3" : ""}`}>
              <span className="font-serif text-[40px] leading-none w-10 text-center num">{i + 1}</span>
              <Plot palms={r.f.palmCount} mine={isMine} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[20px]">
                  {farmName("ar", r.f.code)} {isMine && <span className="text-aquifer text-[16px]">(مزرعتك)</span>}
                </p>
                <p className="text-[16px] text-ink/80">{areaAr(r.f.area)}</p>
              </div>
              <div className="text-start">
                <p className={`text-[20px] font-semibold ${saved > 0 ? "text-saved" : "text-over"}`}>{saved > 0 ? `وفّرت ${saved}٪` : `زادت ${-saved}٪`}</p>
                <p className="text-[15px] text-ink/80">
                  <span className="num">{r.points}</span> نقطة
                </p>
              </div>
            </m.li>
          );
        })}
      </ol>
      {!rows.length && <p className="text-[18px] text-ink/80">لم تُكمل أي مزرعة فترة البداية (3 أسابيع) بعد. نراكم قريباً 🌴</p>}
      <p className="text-[14px] text-ink/75 pt-4">يُحدَّث كل أسبوع. للاستفسار تواصلوا معنا عبر واتساب.</p>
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
