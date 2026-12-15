"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { m } from "motion/react";
import { LeagueTiers } from "@/components/LeagueTiers";
import { ReportCard } from "@/components/ReportCard";
import { TIER_TEXT, tierFor } from "@/components/Plan";
import { daysBetween, summarise } from "@/lib/calc";
import { useLang } from "@/lib/i18n";
import { today, useStore } from "@/lib/store";
import { farmName } from "@/lib/tips";

// "My farm": the page a farm owner opens from the WhatsApp card. Their own week first,
// then how farms are doing (anonymous, in groups). No names, no meter numbers of others.
// ?f=<farm id> picks the farm. Example farms only show with ?demo=1.

function MyFarm() {
  const { t, lang } = useLang();
  const s = useStore();
  const q = useSearchParams();
  const id = q.get("f");
  const showDemo = q.get("demo") === "1";
  const farm = s.farms.find((f) => f.id === id && (showDemo || !f.demo));
  const league = s.farms
    .filter((f) => f.leagueOptIn && f.group === "report" && (showDemo || !f.demo))
    .map((f) => ({ f, pct: summarise(f, s.readings).last4wPct }))
    .filter((r): r is { f: typeof r.f; pct: number } => r.pct !== undefined);

  if (!farm)
    return (
      <div className="mx-auto max-w-3xl px-5 py-14 space-y-4">
        <h1 className="font-display text-[36px] text-indigo">{t("myFarm")}</h1>
        <p className="text-[19px]">{lang === "ar" ? "افتح الرابط الذي وصلك على واتساب لترى مزرعتك." : "Open the link you received on WhatsApp to see your farm."}</p>
        <Link href="/" className="underline text-turq-text">{t("back")}</Link>
      </div>
    );

  const sum = summarise(farm, s.readings);
  const photos = s.readings.filter((r) => r.farmId === farm.id).sort((a, b) => a.date.localeCompare(b.date));
  const weeksIn = photos.length ? Math.min(farm.baselineWeeks, Math.floor(daysBetween(photos[0].date, today()) / 7) + 1) : 0;
  const ready = sum.pctChange !== undefined && sum.baselinePerWeek && sum.latest;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 space-y-12">
      <header>
        {farm.demo && <span className="inline-block rounded-full bg-madder text-white text-[14px] font-bold px-3 py-1 mb-3">{t("example")}</span>}
        <h1 className="font-display text-[40px] text-indigo leading-tight">{t("myFarm")}</h1>
        <p className="text-[18px] text-ink/85">{lang === "ar" ? farmName("ar", farm.code).replace("مزرعة ", "مزرعة رقم ") : farm.code}</p>
      </header>

      {ready ? (
        <section className="grid gap-8 md:grid-cols-[auto_1fr] items-center">
          <ReportCard code={farm.code} weekEnding={sum.latest!.to} usedM3={sum.latestPerWeek!} baseM3={sum.baselinePerWeek!} pct={sum.pctChange!} ownerName={farm.ownerName} lang={lang} shareLabel={lang === "ar" ? "شارك أو احفظ البطاقة" : "Share or save the card"} />
          <p className="text-[20px] leading-relaxed">
            {lang === "ar"
              ? "هذه بطاقة أسبوعكم. البطاقة تقارن مزرعتكم بأسبوعها المعتاد فقط. وتحت، المزارع في مجموعات بنفس القاعدة، بدون أسماء."
              : "This is your weekly card. It compares your farm only with its own normal week. Below, farms are grouped by the same rule, with no names."}
          </p>
        </section>
      ) : (
        <section className="rounded-[18px] bg-mist p-6 space-y-4">
          <h2 className="font-display text-[28px] text-indigo">{t("learning")}</h2>
          <div className="flex gap-2" aria-label={`${weeksIn} / ${farm.baselineWeeks}`}>
            {Array.from({ length: farm.baselineWeeks }, (_, i) => (
              <m.span key={i} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.1 }} className={`h-4 flex-1 rounded-full origin-left ${i < weeksIn ? "bg-turq" : "bg-ink/15"}`} />
            ))}
          </div>
          <p className="text-[19px]">
            <b dir="ltr">{weeksIn}</b> {t("photosOf")} <b dir="ltr">{farm.baselineWeeks}</b>. {t("firstReport")}
          </p>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-[32px] text-indigo">{t("leagueTitle")}</h2>
        <p className="text-[18px] text-ink/85">{t("leagueSub")}</p>
        {sum.pctChange !== undefined && sum.last4wPct !== undefined && (
          <p className="text-[16px] font-semibold text-indigo">
            {lang === "ar"
              ? `هذا الأسبوع: ${TIER_TEXT[tierFor(sum.pctChange)].ar} · آخر 4 أسابيع: ${TIER_TEXT[tierFor(sum.last4wPct)].ar}. الدوري يستخدم آخر 4 أسابيع.`
              : `This week: ${TIER_TEXT[tierFor(sum.pctChange)].en} · Last 4 weeks: ${TIER_TEXT[tierFor(sum.last4wPct)].en}. The league uses the last 4 weeks.`}
          </p>
        )}
        {league.length >= 3 ? (
          <LeagueTiers rows={league} lang={lang} mine={farm.id} />
        ) : (
          <div className="rounded-[18px] border-2 border-dashed border-indigo/30 p-6">
            <p className="text-[19px] font-semibold">{t("leagueOpens")}</p>
            <div className="mt-3 flex gap-2">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`h-10 w-14 rounded-[8px] ${i < league.length ? "bg-turq" : "border-2 border-dashed border-indigo/30"}`} />
              ))}
            </div>
            <p className="mt-2 text-[16px] text-ink/85" dir="ltr">
              {league.length} / 3
            </p>
          </div>
        )}
      </section>
      <nav className="flex flex-wrap gap-3 pt-2" aria-label={lang === "ar" ? "التالي" : "Next"}>
        {(
          [
            ["/how", lang === "ar" ? "كيف نعرف أنها تنجح" : "How we know it works", true],
            ["/mosque", lang === "ar" ? "ماء مجاني من المسجد" : "Free water at the mosque", false],
            ["/", lang === "ar" ? "العودة للقصة" : "Back to the story", false],
          ] as const
        ).map(([href, label, main]) => (
          <Link key={href} href={href} className={`press inline-flex items-center min-h-12 px-5 rounded-full font-semibold ${main ? "bg-indigo text-cream" : "border-2 border-indigo/30 text-indigo"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <MyFarm />
    </Suspense>
  );
}
