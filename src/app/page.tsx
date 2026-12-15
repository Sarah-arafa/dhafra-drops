"use client";

import Link from "next/link";
import { m } from "motion/react";
import { SaduBand, StepArt } from "@/components/Motifs";
import { MosqueWaterHero } from "@/components/drops/MosqueWaterHero";
import { GroupCompare } from "@/components/drops/GroupCompare";
import { WellSection } from "@/components/drops/WellSection";
import { TANKER_M3, TIER_TEXT } from "@/components/Plan";
import { TIPS } from "@/lib/tips";
import { ReportCard } from "@/components/ReportCard";
import { summarise } from "@/lib/calc";
import { useLang } from "@/lib/i18n";
import { ease } from "@/lib/motion";
import { useStore } from "@/lib/store";

export default function Story() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const s = useStore();
  const report = s.farms.filter((f) => f.group === "report");
  const savedM3 = Math.max(0, report.reduce((a, f) => a + summarise(f, s.readings).savedM3, 0));
  const exampleOnly = s.farms.length > 0 && s.farms.every((f) => f.demo);
  // the example card: the first report farm that has a finished week
  const ex = report.map((f) => ({ f, sum: summarise(f, s.readings) })).find((x) => x.sum.pctChange !== undefined && x.sum.baselinePerWeek && x.sum.latest);
  const tankers = Math.round((savedM3 / TANKER_M3) * 10) / 10;

  return (
    <>
      {/* 1. the goal in four words + the AC → palm picture */}
      <section className="bg-indigo text-cream overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 pt-6 lg:pt-10 pb-12 grid gap-6 lg:gap-8 lg:grid-cols-[1fr_1.15fr] items-center">
          <div>
            <m.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: ease.out }} className="hidden lg:block font-display text-[68px] leading-[1] [text-wrap:balance]">
              {t("headline")}
            </m.h1>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-madder px-4 py-1.5 text-[16px] font-semibold">
              <span className="font-display text-[22px]" dir="ltr">97%</span>
              {ar ? "من المياه الجوفية في أبوظبي مالحة أصلاً (هيئة البيئة)" : "of Abu Dhabi’s groundwater is already saline (EAD)"}
            </p>
            <p className="mt-4 text-[19px] sm:text-[21px] leading-relaxed text-cream/90">{t("sub")}</p>
            <ol className="mt-6 grid gap-2 text-[17px]">
              {[
                [ar ? "بطاقة أسبوعية" : "Weekly card", ar ? "صورة العدّاد ← بطاقة على واتساب ← ضخ أقل" : "meter photo → card on WhatsApp → less pumping", "#report"],
                [ar ? "ماء المسجد" : "Mosque water", ar ? "ماء الوضوء والمكيّف ← فلتر ← يحلة ← فسيلة" : "wudu + AC water → filter → clay pot → young palm", "/mosque"],
              ].map(([title, flow, href], i) => (
                <li key={href}>
                  <a href={href} className="press flex items-center gap-3 rounded-[14px] bg-indigo-soft px-4 py-3">
                    <span className={`grid place-items-center h-9 w-9 shrink-0 rounded-full font-display text-[20px] text-indigo ${i ? "bg-turq" : "bg-saffron"}`}>{i + 1}</span>
                    <span>
                      <b>{title}</b>
                      <span className="block text-cream/85 text-[14px] sm:text-[15px]">{flow}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/l?f=demo-farm-1&demo=1" className="press inline-flex items-center min-h-[52px] px-6 rounded-full bg-saffron text-indigo font-bold text-[17px]">
                {t("seeExample")}
              </Link>
              <Link href="/how" className="press inline-flex items-center min-h-[52px] px-5 rounded-full border-2 border-cream/60 font-semibold text-[16px]">
                {t("howWeKnow")}
              </Link>
              <Link href="/partners" className="press inline-flex items-center min-h-[52px] px-5 rounded-full bg-palm text-cream font-semibold text-[16px]">
                {ar ? "عندك مزرعة؟ انضم للتجربة" : "Own a farm? Join the pilot"}
              </Link>
            </div>
          </div>
          <div className="order-first lg:order-none">
            <h1 className="lg:hidden font-display text-[42px] leading-[1] mb-3 [text-wrap:balance]">
              {t("headline")}
            </h1>
            <MosqueWaterHero lang={lang} />
          </div>
        </div>
        <SaduBand />
      </section>

      {/* 2. the problem */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <WellSection lang={lang} />
      </section>

      {/* 3. the weekly card: how it works + the card itself */}
      <section id="report" className="bg-mist scroll-mt-4">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <p className="text-[15px] font-bold text-turq-text">{ar ? "الأداة ١" : "Tool 1"}</p>
          <h2 className="font-display text-[38px] text-indigo leading-tight">{ar ? "بطاقة ماء أسبوعية لكل مزرعة" : "A weekly water card for each farm"}</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {(["step1", "step2", "step3"] as const).map((k, i) => (
              <m.li key={k} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.35, ease: ease.out }} className="rounded-[18px] bg-white p-5 flex gap-4 items-center">
                <div className="w-20 shrink-0">
                  <StepArt n={(i + 1) as 1 | 2 | 3} />
                </div>
                <p className="text-[18px] font-semibold leading-snug">
                  <span className="font-display text-saffron-text text-[24px] me-1">{i + 1}</span> {t(k)}
                </p>
              </m.li>
            ))}
          </ol>
          {ex && (
            <div className="mt-10 grid gap-8 md:grid-cols-[auto_1fr] items-center">
              <ReportCard code={ex.f.code} weekEnding={ex.sum.latest!.to} usedM3={ex.sum.latestPerWeek!} baseM3={ex.sum.baselinePerWeek!} pct={ex.sum.pctChange!} ownerName={ex.f.ownerName} lang={lang} shareLabel={ar ? "شارك أو احفظ البطاقة" : "Share or save the card"} />
              <div>
                <span className="inline-block rounded-full bg-madder text-white text-[14px] font-bold px-3 py-1">{t("example")}</span>
                <h3 className="font-display text-[32px] text-indigo mt-3">{t("exampleCard")}</h3>
                <p className="mt-3 text-[18px] leading-relaxed">
                  {ar
                    ? "رقم واحد كبير، كلمة تشجيع، والمقارنة مع أسبوع المزرعة المعتاد. بدون جداول ولا مصطلحات."
                    : "One big number, a word of encouragement, and a comparison with the farm’s own normal week. No tables, no jargon."}
                </p>
                <p className="mt-3 text-[16px] text-ink/80">{ar ? "البطاقة عن هذا الأسبوع فقط. الدوري يستخدم آخر 4 أسابيع." : "The card is about this week only. The league uses the last 4 weeks."}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. proof: farms with the card vs farms without */}
      <section className="mx-auto max-w-6xl px-5 py-14 grid gap-10 lg:grid-cols-[1.3fr_1fr] items-center">
        <div>
          <h2 className="font-display text-[34px] text-indigo leading-tight">{ar ? "هل البطاقة هي السبب، أم الطقس؟" : "Is it the card, or just the weather?"}</h2>
          <p className="mt-2 text-[18px]">
            {ar ? "مزارع للمقارنة ترسل صور العدّاد بدون بطاقة. الطقس يؤثّر على الجميع، فالفرق هو أثر البطاقة." : "Comparison farms send meter photos but get no card. Weather hits everyone, so the gap is what the card did."}
          </p>
          <div className="mt-4 rounded-[18px] border-2 border-indigo/10 p-3">
            <GroupCompare farms={s.farms} readings={s.readings} lang={lang} />
          </div>
          {exampleOnly && <p className="mt-2 text-[15px] text-madder font-semibold">{t("exampleData")}</p>}
        </div>
        <div>
          <h3 className="font-display text-[28px] text-indigo">
            {t("soFar")} {exampleOnly && <span className="align-middle ms-1 rounded-full bg-madder text-white text-[13px] font-sans font-bold px-2.5 py-0.5">{t("example")}</span>}
          </h3>
          <p className="font-display text-[68px] leading-none text-turq-text mt-2" dir="ltr">
            {(Math.round(savedM3) * 1000).toLocaleString("en-US")}
          </p>
          <p className="text-[19px] mt-1">
            {t("litres")} · {t("aboutTankers")} <b dir="ltr">{tankers}</b> {t("tankers")}
          </p>
          <p className="mt-1 text-[15px] text-ink/80">{ar ? `مجموع ${report.length} مزارع منذ انتهاء أسابيعها المعتادة` : `All ${report.length} card farms, since their normal weeks ended`}</p>
          <div className="mt-4 flex flex-wrap gap-2" aria-hidden>
            {Array.from({ length: Math.max(1, Math.ceil(tankers)) }, (_, i) => (
              <m.svg key={i} viewBox="0 0 76 34" className="h-11 w-auto" initial={{ x: -30, opacity: 0 }} whileInView={{ x: 0, opacity: i < Math.floor(tankers) ? 1 : 0.4 }} viewport={{ once: true }} transition={{ delay: i * 0.12, type: "spring", stiffness: 120, damping: 16 }}>
                <path d="M10 5h40a8.5 8.5 0 0 1 0 17H10a8.5 8.5 0 0 1 0-17z" fill="#19B3B1" />
                <path d="M60 9h7l6 7v7H60z" fill="#1B2559" />
                <path d="M2 23h72" stroke="#1B2559" strokeWidth="2" />
                {[12, 20, 66].map((cx) => (
                  <circle key={cx} cx={cx} cy="27" r="4" fill="#1B2559" />
                ))}
              </m.svg>
            ))}
          </div>
          <Link href="/how" className="inline-flex items-center min-h-11 mt-4 underline text-turq-text font-semibold">
            {t("howWeKnow")} {ar ? "←" : "→"}
          </Link>
        </div>
      </section>

      {/* 5. the farm league */}
      <section id="league" className="bg-mist scroll-mt-4">
        <div className="mx-auto max-w-6xl px-5 py-14 grid gap-8 md:grid-cols-[1fr_1.2fr] items-start">
          <div>
            <h2 className="font-display text-[34px] text-indigo">{ar ? "دوري ودّي بين المزارع" : "A friendly league between farms"}</h2>
            <p className="mt-3 text-[18px] leading-relaxed">
              {ar
                ? "المزارع في مجموعات حسب ما وفّرته مقارنةً بأسبوعها المعتاد في آخر 4 أسابيع، فالمزرعة الصغيرة والكبيرة تتنافسان بعدل. لا أسماء، ولا ترتيب أخير."
                : "Farms are grouped by how much they saved compared with their own normal week, over the last 4 weeks, so small and big farms compete fairly. No names, no last place."}
            </p>
            <Link href="/l?f=demo-farm-1&demo=1" className="press inline-flex items-center min-h-12 mt-5 px-6 rounded-full bg-indigo text-cream font-semibold">
              {ar ? "شاهد الدوري من عين مزرعة" : "See the league from a farm’s side"}
            </Link>
          </div>
          <ul className="grid gap-3">
            {(
              [
                ["great", ar ? "وفّرت 10٪ أو أكثر" : "saved 10% or more", "bg-palm text-cream"],
                ["good", ar ? "وفّرت 2–10٪" : "saved 2–10%", "bg-turq text-indigo"],
                ["close", ar ? "بين −2٪ و +5٪" : "between −2% and +5%", "bg-white text-indigo border-2 border-indigo/20"],
                ["room", ar ? "أكثر من +5٪" : "more than +5%", "bg-white text-indigo border-2 border-dashed border-indigo/30"],
              ] as const
            ).map(([tier, range, tone]) => (
              <li key={tier} className={`flex items-center justify-between gap-4 rounded-[14px] px-5 py-4 ${tone}`}>
                <span className="font-display text-[26px]">{TIER_TEXT[tier][lang]}</span>
                <span className="font-semibold text-[16px]">{range}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Free water at the mosque: the full story lives on /mosque */}
      <section id="ac" className="bg-indigo text-cream scroll-mt-4">
        <div className="mx-auto max-w-6xl px-5 py-12 flex flex-wrap items-center justify-between gap-6">
          <div className="flex-1 min-w-[300px]">
            <p className="text-[15px] font-bold text-turq">{ar ? "الأداة ٢" : "Tool 2"}</p>
            <h2 className="font-display text-[34px]">{ar ? "ماء مجاني من المسجد" : "Free water at the mosque"}</h2>
            <p className="mt-2 text-[18px] text-cream/90">{ar ? "ماء الوضوء، ومعه ماء المكيّفات، يسقي فسائل وأشجار غاف قرب المسجد بدل أن يذهب للمجاري." : "Wudu water, plus AC drip, waters young palms and Ghaf trees beside the mosque instead of going down the drain."}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["~5 L", ar ? "لكل وضوء (مقاس: 3–7 لتر)" : "per wudu (measured: 3–7 L)"],
                  ["1,500–2,000 L", ar ? "يومياً من مسجد مزدحم واحد (مقاس، الرياض)" : "a day from one busy mosque (measured, Riyadh)"],
                  ["≈ 30–40", ar ? "فسيلة صغيرة يمكن سقيها (تقدير)" : "young palms it could water (estimate)"],
                ] as const
              ).map(([big, text]) => (
                <div key={big} className="rounded-[14px] bg-indigo-soft px-4 py-3">
                  <p className="font-display text-[30px] leading-none text-turq" dir="ltr">
                    {big}
                  </p>
                  <p className="text-[14px] mt-1 text-cream/90">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <Link href="/mosque" className="press inline-flex items-center min-h-[52px] px-6 rounded-full bg-saffron text-indigo font-bold text-[17px]">
            {ar ? "القصة الكاملة بالأرقام ←" : "The full story, with numbers →"}
          </Link>
        </div>
      </section>

      {/* 7. tips for the people who actually water */}
      <section id="tips" className="mx-auto max-w-6xl px-5 py-14 scroll-mt-4">
        <h2 className="font-display text-[34px] text-indigo">{ar ? "نصيحة أسبوعية لمن يسقي" : "A weekly tip for whoever does the watering"}</h2>
        <p className="mt-2 text-[18px]">{ar ? "قصيرة وعملية، بالعربي أو الإنجليزي." : "Short and practical, in English or Arabic."}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {TIPS.slice(0, 3).map((tip, i) => (
            <article key={i} className="rounded-[18px] bg-mist p-5">
              <p className="text-[17px]" dir={ar ? "rtl" : "ltr"}>
                {ar ? tip.ar : tip.en}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
