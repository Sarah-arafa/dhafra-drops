"use client";

import Link from "next/link";
import { m } from "motion/react";
import { SaduBand, StepArt, WeekSeal } from "@/components/Motifs";
import { TANKER_M3, TIER_TEXT, Yihlah } from "@/components/Plan";
import { TIPS } from "@/lib/tips";
import { ReportCard } from "@/components/ReportCard";
import { summarise } from "@/lib/calc";
import { useLang } from "@/lib/i18n";
import { ease } from "@/lib/motion";
import { useStore } from "@/lib/store";

export default function Story() {
  const { t, lang } = useLang();
  const s = useStore();
  const report = s.farms.filter((f) => f.group === "report");
  const savedM3 = Math.max(0, report.reduce((a, f) => a + summarise(f, s.readings).savedM3, 0));
  const exampleOnly = s.farms.length > 0 && s.farms.every((f) => f.demo);
  const litresAC = s.drops.reduce((a, d) => a + d.litres, 0);
  // the example card: the first report farm that has a finished week
  const ex = report.map((f) => ({ f, sum: summarise(f, s.readings) })).find((x) => x.sum.pctChange !== undefined && x.sum.baselinePerWeek && x.sum.latest);
  const fmtNum = (n: number) => Math.round(n).toLocaleString("en-US");

  return (
    <>
      {/* 1. what it is, who it's for, what to tap */}
      <section className="bg-indigo text-cream">
        <div className="mx-auto max-w-5xl px-5 pt-10 pb-14 grid gap-10 md:grid-cols-[1.25fr_1fr] items-center">
          <div>
            <m.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: ease.out }} className="font-display text-[44px] sm:text-[58px] leading-[1.02]">
              {t("headline")}
            </m.h1>
            <p className="mt-5 text-[19px] sm:text-[21px] leading-relaxed text-cream/90">{t("sub")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/l?f=demo-farm-1&demo=1" className="press inline-flex items-center min-h-14 px-7 rounded-full bg-saffron text-indigo font-bold text-[18px]">
                {t("seeExample")}
              </Link>
              <Link href="/how" className="press inline-flex items-center min-h-14 px-6 rounded-full border-2 border-cream/60 font-semibold text-[17px]">
                {t("howWeKnow")}
              </Link>
            </div>
          </div>
          <div className="justify-self-center">
            <WeekSeal litres={lang === "ar" ? "7 آلاف" : "7,000"} label={lang === "ar" ? "لتر وفّرتها مزرعة" : "litres saved"} size={260} />
            <p className="text-center text-[15px] text-cream/80 mt-2">{t("example")}</p>
          </div>
        </div>
        <SaduBand />
      </section>

      {/* everything Dhafra Drops does, at a glance */}
      <nav className="mx-auto max-w-5xl px-5 pt-10" aria-label={lang === "ar" ? "ماذا تجد هنا" : "What’s inside"}>
        <h2 className="font-display text-[30px] text-indigo">{lang === "ar" ? "ماذا تجد هنا" : "What Dhafra Drops does"}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(
            [
              ["#report", lang === "ar" ? "تقرير أسبوعي لكل مزرعة" : "A weekly water report for each farm", "bg-turq text-indigo"],
              ["#league", lang === "ar" ? "دوري ودّي بين المزارع" : "A friendly league between farms", "bg-saffron text-indigo"],
              ["#ac", lang === "ar" ? "ماء المكيّفات للفسائل" : "AC water for young palms", "bg-indigo text-cream"],
              ["#tips", lang === "ar" ? "نصائح للعمّال بلغتهم" : "Tips for workers in their language", "bg-palm text-cream"],
              ["/how", lang === "ar" ? "دليل أنها تنجح" : "Proof that it works", "bg-madder text-white"],
            ] as const
          ).map(([href, label, tone], i) => (
            <li key={href}>
              <a href={href} className={`press flex items-center gap-3 h-full rounded-[14px] p-4 font-semibold text-[17px] leading-snug ${tone}`}>
                <span className="font-display text-[26px] leading-none">{i + 1}</span>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 2. how it works in three pictures */}
      <section id="report" className="mx-auto max-w-5xl px-5 py-14 scroll-mt-4">
        <h2 className="font-display text-[36px] text-indigo">{t("howTitle")}</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-3">
          {(["step1", "step2", "step3"] as const).map((k, i) => (
            <m.li key={k} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.35, ease: ease.out }} className="rounded-[18px] bg-mist p-5">
              <div className="flex items-center gap-3">
                <span className="grid place-items-center h-12 w-12 rounded-full bg-saffron font-display text-[26px] text-indigo">{i + 1}</span>
              </div>
              <div className="mt-3 px-4">
                <StepArt n={(i + 1) as 1 | 2 | 3} />
              </div>
              <p className="mt-3 text-[19px] font-semibold leading-snug">{t(k)}</p>
            </m.li>
          ))}
        </ol>
        <p className="mt-8 text-[19px] leading-relaxed max-w-3xl border-s-4 border-turq ps-4">{t("why")}</p>
      </section>

      {/* 3. the actual card a farm receives */}
      {ex && (
        <section className="bg-mist">
          <div className="mx-auto max-w-5xl px-5 py-14 grid gap-8 md:grid-cols-[auto_1fr] items-center">
            <ReportCard code={ex.f.code} weekEnding={ex.sum.latest!.to} usedM3={ex.sum.latestPerWeek!} baseM3={ex.sum.baselinePerWeek!} pct={ex.sum.pctChange!} ownerName={ex.f.ownerName} lang={lang} shareLabel={lang === "ar" ? "شارك أو احفظ البطاقة" : "Share or save the card"} />
            <div>
              <span className="inline-block rounded-full bg-madder text-white text-[14px] font-bold px-3 py-1">{t("example")}</span>
              <h2 className="font-display text-[34px] text-indigo mt-3">{t("exampleCard")}</h2>
              <p className="mt-3 text-[18px] leading-relaxed">
                {lang === "ar"
                  ? "رقم واحد كبير، كلمة تشجيع، والمقارنة مع أسبوع المزرعة المعتاد. بدون جداول ولا مصطلحات."
                  : "One big number, a word of encouragement, and a comparison with the farm’s own normal week. No tables, no jargon."}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 4. the running total, in things people can picture */}
      <section className="mx-auto max-w-5xl px-5 py-14 grid gap-8 md:grid-cols-2 items-center">
        <div>
          <h2 className="font-display text-[34px] text-indigo">{t("soFar")}</h2>
          <p className="font-display text-[72px] leading-none text-turq-text mt-3" dir="ltr">
            {fmtNum(Math.round(savedM3 * 10) * 100)}
          </p>
          <p className="text-[20px] mt-1">
            {t("litres")} · {t("aboutTankers")} <b>{Math.round(savedM3 / TANKER_M3)}</b> {t("tankers")}
          </p>
          {exampleOnly && <p className="mt-2 text-[15px] text-madder font-semibold">{t("exampleData")}</p>}
        </div>
        <div className="flex flex-wrap gap-2" aria-hidden>
          {Array.from({ length: Math.max(1, Math.round(savedM3 / TANKER_M3)) }, (_, i) => (
            <m.svg key={i} viewBox="0 0 76 34" className="h-12 w-auto" initial={{ x: -30, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.12, type: "spring", stiffness: 120, damping: 16 }}>
              <path d="M10 5h40a8.5 8.5 0 0 1 0 17H10a8.5 8.5 0 0 1 0-17z" fill="#19B3B1" />
              <path d="M60 9h7l6 7v7H60z" fill="#1B2559" />
              <path d="M2 23h72" stroke="#1B2559" strokeWidth="2" />
              {[12, 20, 66].map((cx) => (
                <circle key={cx} cx={cx} cy="27" r="4" fill="#1B2559" />
              ))}
            </m.svg>
          ))}
        </div>
      </section>

      {/* the farm league */}
      <section id="league" className="bg-mist scroll-mt-4">
        <div className="mx-auto max-w-5xl px-5 py-14 grid gap-8 md:grid-cols-[1fr_1.2fr] items-start">
          <div>
            <h2 className="font-display text-[34px] text-indigo">{lang === "ar" ? "دوري ودّي بين المزارع" : "A friendly league between farms"}</h2>
            <p className="mt-3 text-[18px] leading-relaxed">
              {lang === "ar"
                ? "المزارع في مجموعات حسب ما وفّرته مقارنةً بأسبوعها المعتاد، فالمزرعة الصغيرة والكبيرة تتنافسان بعدل. لا أسماء، ولا ترتيب أخير."
                : "Farms are grouped by how much they saved compared with their own normal week, so small and big farms compete fairly. No names, no last place."}
            </p>
            <Link href="/l?f=demo-farm-1&demo=1" className="press inline-flex items-center min-h-12 mt-5 px-6 rounded-full bg-indigo text-cream font-semibold">
              {lang === "ar" ? "شاهد الدوري من عين مزرعة" : "See the league from a farm’s side"}
            </Link>
          </div>
          <ul className="grid gap-3">
            {(
              [
                ["great", "10%+", "bg-palm text-cream"],
                ["good", "2–10%", "bg-turq text-indigo"],
                ["close", "±2%", "bg-white text-indigo border-2 border-indigo/20"],
                ["room", "↑", "bg-white text-indigo border-2 border-dashed border-indigo/30"],
              ] as const
            ).map(([tier, range, tone]) => (
              <li key={tier} className={`flex items-center justify-between gap-4 rounded-[14px] px-5 py-4 ${tone}`}>
                <span className="font-display text-[26px]">{TIER_TEXT[tier][lang]}</span>
                <span className="font-semibold text-[16px]" dir="ltr">
                  {range}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* AC water: the device */}
      <section id="ac" className="bg-indigo text-cream scroll-mt-4">
        <div className="mx-auto max-w-5xl px-5 py-14 space-y-8">
          <div className="grid gap-8 md:grid-cols-[auto_1fr] items-center">
            <div className="bg-cream rounded-[18px] p-5 w-48 mx-auto">
              <Yihlah fill={Math.min(1, litresAC / 40)} className="w-full h-auto" />
            </div>
            <div>
              <h2 className="font-display text-[34px]">{t("acTitle")}</h2>
              <p className="mt-3 text-[18px] leading-relaxed text-cream/90">{t("acText")}</p>
              <p className="mt-4 text-[20px]">
                <span className="font-display text-[44px] text-saffron" dir="ltr">
                  {litresAC.toLocaleString("en-US", { maximumFractionDigits: 1 })}
                </span>{" "}
                {t("acSoFar")}
              </p>
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-4">
            {(lang === "ar"
              ? ["أنبوب تصريف المكيّف", "فلتر شبكي بسيط", "أنبوب قصير بالجاذبية، بدون خزان", "يحلة مدفونة بجانب فسيلة"]
              : ["The AC’s drain pipe", "A simple mesh filter", "A short pipe by gravity, no tank", "A clay pot buried next to a young palm"]
            ).map((step, i) => (
              <li key={i} className="rounded-[14px] bg-indigo-soft p-4">
                <span className="grid place-items-center h-10 w-10 rounded-full bg-turq text-indigo font-display text-[22px]">{i + 1}</span>
                <p className="mt-2 text-[17px] font-semibold leading-snug">{step}</p>
              </li>
            ))}
          </ol>
          <p className="text-[16px] text-cream/85">
            {lang === "ar"
              ? "نقيس كل يوم: دلو تحت أنبوب المكيّف، ثم إبريق قياس. الماء للري فقط، ليس للشرب."
              : "Measured every day: a bucket under the AC pipe, then a measuring jug. For watering plants only, never for drinking."}
          </p>
        </div>
      </section>

      {/* tips for the people who actually water */}
      <section id="tips" className="mx-auto max-w-5xl px-5 py-14 scroll-mt-4">
        <h2 className="font-display text-[34px] text-indigo">{lang === "ar" ? "نصائح للعمّال بلغتهم" : "Tips for workers, in their own language"}</h2>
        <p className="mt-2 text-[18px]">
          {lang === "ar" ? "كل أسبوع نصيحة واحدة قصيرة لمن يسقي فعلاً." : "Each week, one short tip goes to the person who actually does the watering."}
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {TIPS.slice(0, 3).map((tip, i) => (
            <article key={i} className="rounded-[18px] bg-mist p-5 space-y-2">
              <p className="font-semibold text-[17px]" dir="ltr">
                {tip.en}
              </p>
              <p className="text-[17px]" dir="rtl" lang="ar">
                {tip.ar}
              </p>
              {tip.ur && (
                <p className="text-[16px] text-ink/85" dir="rtl" lang="ur">
                  {tip.ur}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
