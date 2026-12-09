"use client";

import { m } from "motion/react";
import { Plot, TIER_TEXT, tierFor, type Tier } from "./Plan";
import type { Farm } from "@/lib/types";
import { farmName } from "@/lib/tips";

// League in TIERS, not ranks: no last place, nobody named, only your own plot highlighted.

const ORDER: Tier[] = ["great", "good", "close", "room"];
const HINT: Record<Tier, { en: string; ar: string }> = {
  great: { en: "10% or more below usual", ar: "أقل من المعتاد بـ10٪ أو أكثر" },
  good: { en: "between 2% and 10% below usual", ar: "أقل من المعتاد بين 2 و10٪" },
  close: { en: "a small difference from usual", ar: "فرق بسيط عن المعتاد" },
  room: { en: "more than 5% above usual over the last 4 weeks", ar: "أكثر من المعتاد بـ 5٪ في آخر 4 أسابيع" },
};

function count(n: number, lang: "en" | "ar") {
  if (lang === "en") return `${n} ${n === 1 ? "farm" : "farms"}`;
  if (n === 0) return "ولا مزرعة";
  if (n === 1) return "مزرعة وحدة";
  if (n === 2) return "مزرعتين";
  return n <= 10 ? `${n} مزارع` : `${n} مزرعة`;
}

export function LeagueTiers({ rows, lang, mine }: { rows: { f: Farm; pct: number }[]; lang: "en" | "ar"; mine?: string | null }) {
  return (
    <div className="border border-ink/25 divide-y divide-ink/20">
      {ORDER.map((tier) => {
        const inTier = rows.filter((r) => tierFor(r.pct) === tier);
        const good = tier === "great" || tier === "good";
        if (!inTier.length)
          return (
            <p key={tier} className="px-5 py-3 text-[15px] text-ink/75 flex gap-3">
              <span className="maplabel text-[18px]">{TIER_TEXT[tier][lang]}</span>
              <span>· {count(0, lang)}</span>
            </p>
          );
        return (
          <section key={tier} className={`p-5 grid gap-4 md:grid-cols-[14rem_1fr] ${good ? "bg-palm/[.07] border-s-4 border-palm" : "bg-sabkha"}`}>
            <div>
              <p className={`maplabel text-[30px] leading-none ${good ? "text-palm" : ""}`}>{TIER_TEXT[tier][lang]}</p>
              <p className="text-[15px] text-ink/85 mt-1">{HINT[tier][lang]}</p>
              <p className="text-[17px] mt-2 font-medium">{count(inTier.length, lang)}</p>
            </div>
            <ul className="flex flex-wrap gap-5">
              {inTier.map((r, i) => {
                const isMine = r.f.id === mine;
                return (
                  <m.li key={r.f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={isMine ? "w-44" : "w-32"}>
                    <Plot saved={-r.pct} palms={r.f.palmCount} mine={isMine} seed={i + 3} className="w-full h-auto" decorative />
                    <p className={`mt-1 ${isMine ? "text-[18px] font-semibold text-water-deep" : "text-[15px] text-ink/85"}`}>
                      {isMine ? (lang === "ar" ? "مزرعتك" : "Your farm") : farmName(lang, r.f.code)}
                    </p>
                  </m.li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
