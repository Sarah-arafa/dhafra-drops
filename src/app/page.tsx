"use client";

import { useState } from "react";
import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import { SaduBand } from "@/components/Motifs";
import { MosqueWaterHero } from "@/components/drops/MosqueWaterHero";
import { SectionTabs } from "@/components/SectionTabs";
import { storyParts } from "@/components/MosqueStory";
import { useStore } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { ease } from "@/lib/motion";
import { BUSY_MOSQUE, PER_AC } from "@/lib/rotation";

// One page, three tabs: see it → questions → join. As few words as possible: the scene explains, taps reveal the rest.
// Every number here is sourced in the collapsed "Sources" list (src/components/MosqueStory.tsx) and docs/research/wudu-water.md.
export default function Story() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const s = useStore();
  const litres = s.drops.reduce((a, d) => a + d.litres, 0);
  const days = new Set(s.drops.map((d) => d.date)).size;
  const story = storyParts(lang, litres, days);
  const T = (en: string, a: string) => (ar ? a : en);
  const H2 = ar ? "font-sans font-bold text-[30px] text-indigo leading-snug" : "font-display text-[36px] text-indigo leading-tight";
  const tabs = [
    { id: "see", label: T("See it", "شاهِد") },
    { id: "questions", label: T("Questions", "أسئلة") },
    { id: "join", label: T("Join", "انضم") },
  ];

  return (
    <>
      <SectionTabs tabs={tabs} dark />

      {/* 1. see it: the headline, one line, and the scene you play with */}
      <section id="see" className="bg-indigo text-cream overflow-hidden scroll-mt-12">
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-12">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className={ar ? "font-sans font-bold text-[36px] sm:text-[48px] leading-[1.3]" : "font-display text-[40px] sm:text-[58px] leading-[1.05] [text-wrap:balance]"}>{T("Mosque wudu water, reused to grow trees.", "ماء وضوء المسجد، يُعاد استخدامه لزراعة الأشجار.")}</h1>
            <p className="mt-3 text-[18px] sm:text-[20px] text-cream/85">{T("Watch how it works ↓", "شاهد كيف يعمل ↓")}</p>
          </div>
          <div className="mt-6 max-w-4xl mx-auto">
            <MosqueWaterHero lang={lang} />
          </div>
        </div>
        <SaduBand />
      </section>

      {/* the one comparison worth remembering */}
      <section className="bg-mist">
        <div className="mx-auto max-w-4xl px-5 py-12">
          <Compare ar={ar} />
        </div>
      </section>

      {/* 2. questions: closed until tapped */}
      <section id="questions" className="mx-auto max-w-4xl px-5 py-14 scroll-mt-12">
        <h2 className={H2}>{T("Questions", "أسئلة")}</h2>
        <div className="mt-5 grid gap-3">
          <Q q={T("Is it clean?", "هل هو نظيف؟")}>
            {T("No toilet water. Untreated, it still carries bacteria, so it stays buried and nobody touches it.", "بدون ماء مراحيض. وفيه بكتيريا قبل المعالجة، لذلك يبقى مدفوناً ولا يلمسه أحد.")}
          </Q>
          <Q q={T("Is it allowed?", "هل هو جائز؟")}>
            <p>{T("Used wudu water is pure (tahir), though not for another wudu, in the majority scholarly view.", "ماء الوضوء المستعمل طاهر (لا يُتوضأ به مرة أخرى) عند جمهور العلماء.")}</p>
            <p className="mt-1 text-[14px] text-ink/70">{T("~90% of 388 Riyadh residents supported using it for irrigation (2026 survey).", "~90٪ من 388 من سكان الرياض أيّدوا استخدامه للري (استبيان 2026).")}</p>
          </Q>
          <Q q={T("Has it been done before?", "هل جُرّب من قبل؟")}>
            <Timeline ar={ar} />
            <p className="mt-3">{T("Others use pumps and treatment. No published pilot in Abu Dhabi yet.", "غيرنا يستخدم مضخات ومعالجة. لا تجربة منشورة في أبوظبي بعد.")}</p>
          </Q>
          <Q q={T("What can go wrong?", "ماذا قد يحدث خطأ؟")}>
            {T("The filter clogs: it is emptied weekly. If beds are full, water overflows to the sewer, as today.", "المصفاة تنسد: تُفرّغ أسبوعياً. وإذا ارتوت الأحواض يذهب الفائض للمجاري كما اليوم.")}
          </Q>
          <Q q={T("Who approves it?", "من يوافق؟")}>
            {T("Awqaf first. No plumbing changes at any mosque without them.", "الأوقاف أولاً. لا تعديل في أي مسجد بدون موافقتهم.")}
          </Q>
        </div>
      </section>

      {/* 3. join: four steps, two buttons, sources */}
      <section id="join" className="bg-indigo text-cream scroll-mt-12">
        <div className="mx-auto max-w-4xl px-5 py-14">
          <h2 className={ar ? "font-sans font-bold text-[30px] leading-snug" : "font-display text-[36px] leading-tight"}>{T("The first mosque", "أول مسجد")}</h2>
          <ol className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(ar ? ["خطاب للأوقاف", "قياس ساعة", "جهة واحدة، 4 أسابيع", "تسجيل كل لتر"] : ["Ask Awqaf", "Measure 1 hour", "One side, 4 weeks", "Log every litre"]).map((x, i) => (
              <li key={x} className="flex items-center gap-3 rounded-[14px] bg-indigo-soft px-3 py-3">
                <span className="grid place-items-center h-9 w-9 shrink-0 rounded-full bg-turq text-indigo font-display text-[20px]">{i + 1}</span>
                <span className="font-semibold text-[16px] leading-tight">{x}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[16px] text-cream/90">
            {litres > 0
              ? T(`Measured so far: ${litres.toLocaleString("en-US")} L over ${days} day${days === 1 ? "" : "s"}.`, `قسنا حتى الآن: ${litres.toLocaleString("en-US")} لتر في ${days} يوم.`)
              : T("Measured so far: 0 L. That’s step one.", "قسنا حتى الآن: 0 لتر. هذه الخطوة الأولى.")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/join" className="press inline-flex items-center min-h-[52px] px-6 rounded-full bg-saffron text-indigo font-bold text-[17px]">
              {T("Join the pilot", "انضم للتجربة")}
            </Link>
            <Link href="/partners" className="press inline-flex items-center min-h-[52px] px-5 rounded-full border-2 border-cream/40 font-semibold text-[16px]">
              {T("For the imam: all the details", "لإمام المسجد: كل التفاصيل")}
            </Link>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-4xl px-5 py-8">
        <details>
          <summary className="cursor-pointer text-[14px] font-semibold text-ink/80">{T("Sources", "المصادر")}</summary>
          <div className="mt-3">{story.sources}</div>
        </details>
      </div>
    </>
  );
}

/** A question card: closed until tapped. */
function Q({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-[16px] bg-mist px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
      <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[19px] font-bold text-indigo">
        {q}
        <span className="grid place-items-center h-8 w-8 shrink-0 rounded-full bg-indigo text-cream text-[18px] transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="mt-2 text-[17px] leading-snug">{children}</div>
    </details>
  );
}

/** One AC against one busy mosque: tap and watch the mosque bar shoot past. */
function Compare({ ar }: { ar: boolean }) {
  const reduce = !!useReducedMotion();
  const [go, setGo] = useState(false);
  const max = BUSY_MOSQUE[1];
  const rows = [
    { label: ar ? "مكيّف واحد" : "One AC", note: ar ? "جدة الرطبة؛ أقل في الداخل" : "humid Jeddah; less inland", lo: PER_AC, hi: PER_AC, tone: "bg-saffron" },
    { label: ar ? "مسجد مزدحم" : "One busy mosque", note: ar ? "تقدير، مسجد في الرياض" : "modelled, one Riyadh mosque", lo: BUSY_MOSQUE[0], hi: BUSY_MOSQUE[1], tone: "bg-turq" },
  ];
  return (
    <m.div onViewportEnter={() => setGo(true)} viewport={{ once: true, amount: 0.6 }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={ar ? "font-sans font-bold text-[26px] text-indigo" : "font-display text-[30px] text-indigo leading-tight"}>{ar ? "مسجد مزدحم ≈ 30 ضعف مكيّف واحد" : "One busy mosque ≈ 30× one AC"}</p>
        <button onClick={() => {
            setGo(false);
            setTimeout(() => setGo(true), 350);
          }} className="press rounded-full bg-indigo text-cream px-5 min-h-11 font-bold text-[15px]">
          {ar ? "أعد التشغيل ↻" : "Play again ↻"}
        </button>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map((r, i) => (
          <div key={r.label}>
            <div className="flex items-baseline justify-between gap-2 text-[15px]">
              <span className="font-semibold">
                {r.label} <span className="text-ink/60 text-[13px]">· {r.note}</span>
              </span>
              <span className="tabular-nums font-bold">
                {r.lo === r.hi ? r.lo : `${r.lo.toLocaleString("en-US")}–${r.hi.toLocaleString("en-US")}`} {ar ? "لتر/يوم" : "L/day"}
              </span>
            </div>
            <div className="mt-1 h-6 rounded-full bg-white overflow-hidden" dir={ar ? "rtl" : "ltr"}>
              <m.div
                className={`h-full rounded-full ${r.tone}`}
                initial={false}
                animate={{ width: go || reduce ? `${Math.max(2, (r.hi / max) * 100)}%` : "0%" }}
                transition={{ duration: reduce ? 0 : 1.2, delay: reduce ? 0 : i * 0.5, ease: ease.out }}
              />
            </div>
          </div>
        ))}
      </div>
    </m.div>
  );
}

/** Done before: five tappable dots. */
function Timeline({ ar }: { ar: boolean }) {
  const items = ar
    ? [
        ["2006", "عُمان", "وحدة رخيصة للمساجد الصغيرة"],
        ["2014", "دبي", "«المسجد الأخضر»"],
        ["~2020", "البحرين", "قواعد للمساجد الجديدة"],
        ["2025", "قطر", "الأوقاف: مسجدان"],
        ["2026", "الرياض", "117 شجرة بالتنقيط"],
      ]
    : [
        ["2006", "Oman", "A low-cost unit for small mosques"],
        ["2014", "Dubai", "The ‘green mosque’"],
        ["~2020", "Bahrain", "Rules for new mosques"],
        ["2025", "Qatar", "Awqaf pilots at 2 mosques"],
        ["2026", "Riyadh", "117 trees on drip"],
      ];
  const [i, setI] = useState(items.length - 1);
  return (
    <div className="mt-2">
      <div className="relative flex justify-between">
        <div className="absolute inset-x-3 top-[11px] h-[3px] bg-indigo/20" />
        {items.map(([year, place], n) => (
          <button key={year} onClick={() => setI(n)} className="relative z-10 flex flex-col items-center gap-1 px-1" aria-pressed={i === n}>
            <span className={`h-6 w-6 rounded-full border-[3px] ${i === n ? "bg-turq border-indigo" : "bg-white border-indigo/40"}`} />
            <span className={`text-[13px] font-bold ${i === n ? "text-indigo" : "text-ink/60"}`}>{place}</span>
            <span className="text-[12px] text-ink/60" dir="ltr">
              {year}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-[16px] font-semibold text-indigo">{items[i][2]}</p>
    </div>
  );
}
