"use client";

import { useState } from "react";
import Link from "next/link";
import { SaduBand } from "@/components/Motifs";
import { MosqueWaterHero } from "@/components/drops/MosqueWaterHero";
import { SectionTabs } from "@/components/SectionTabs";
import { storyParts } from "@/components/MosqueStory";
import { useStore } from "@/lib/store";
import { useLang } from "@/lib/i18n";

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
    { id: "test", label: T("🎥 Real test", "🎥 تجربة حقيقية") },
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
          </div>
          <StoryVideo lang={lang} />
          <p className="mt-8 text-center text-[18px] sm:text-[20px] text-cream/85">{T("See it step by step ↓", "شاهدها خطوة بخطوة ↓")}</p>
          <div className="mt-4 max-w-4xl mx-auto">
            <MosqueWaterHero lang={lang} />
          </div>
        </div>
        <SaduBand />
      </section>

      {/* a real try with a bucket, filmed by a tester */}
      <section id="test" className="bg-cream scroll-mt-12">
        <div className="mx-auto max-w-4xl px-5 py-12 grid sm:grid-cols-[300px_1fr] gap-6 items-center">
          <video src="/video/bucket-test.mp4" poster="/video/bucket-test.jpg" controls muted playsInline preload="metadata" className="w-full max-w-[300px] mx-auto aspect-[478/850] rounded-[18px] bg-black shadow-lg" />
          <div>
            <p className="inline-block rounded-full bg-indigo text-cream px-3 py-1 text-[13px] font-bold">{T("🎥 Real test", "🎥 تجربة حقيقية")}</p>
            <h2 className={`mt-3 ${H2}`}>{T("A real test with a bucket", "تجربة حقيقية بسطل")}</h2>
            <ol className="mt-4 space-y-2 text-[17px] leading-snug list-decimal ps-5">
              <li>{T("A worshipper made wudu with a bucket under the tap.", "توضأ أحد المصلين ووضع سطلاً تحت الصنبور.")}</li>
              <li>{T("He recorded how much water was caught.", "سجّل كمية الماء التي جُمعت.")}</li>
              <li>{T("He carried it outside and watered a tree with it.", "حملها إلى الخارج وسقى بها شجرة.")}</li>
            </ol>
            <p className="mt-4 text-[14px] text-ink/70">{T("No pipes were changed: just a bucket. The video is sped up 2× and has no sound. Shared with his permission.", "لم تُغيَّر أي أنابيب: سطل فقط. الفيديو مُسرّع مرتين وبدون صوت. يُعرض بإذنه.")}</p>
          </div>
        </div>
      </section>

      {/* what is new, in three lines */}
      <section className="bg-mist">
        <div className="mx-auto max-w-4xl px-5 py-12">
          <h2 className={H2}>{T("What’s new", "ما الجديد")}</h2>
          <ol className="mt-5 grid sm:grid-cols-3 gap-3">
            {(ar
              ? [["يُضاف لمسجد قائم", "مسجد صغير موجود، بدون بناء جديد."], ["بلا مواد كيميائية ولا محطة معالجة", "مصفاة بسيطة ومحبس وأنبوب مدفون، وبالجاذبية حيث أمكن."], ["الجهات تتناوب، وكل لتر يُسجَّل", "والمزرعة المجاورة تصبح جهة إضافية."]]
              : [["Fits an existing mosque", "A small mosque that is already there. No new building."], ["No chemicals, no treatment plant", "A simple filter, a valve and a buried pipe. Gravity where possible."], ["Sides take turns, every litre logged", "A farm next door can be one more side."]]
            ).map(([t, d], i) => (
              <li key={t} className="rounded-[16px] bg-white px-4 py-4">
                <span className="grid place-items-center h-9 w-9 rounded-full bg-indigo text-cream font-display text-[20px]">{i + 1}</span>
                <p className="mt-2 font-bold text-[18px] text-indigo leading-snug">{t}</p>
                <p className="mt-1 text-[15px] text-ink/75 leading-snug">{d}</p>
              </li>
            ))}
          </ol>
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
            <p className="mt-1 text-[14px] text-ink/70">{T("Still needed: written approval from Awqaf and the water regulator before anything is built.", "ما زال مطلوباً: موافقة مكتوبة من الأوقاف والجهة المنظِّمة للمياه قبل أي تركيب.")}</p>
          </Q>
          <Q q={T("Has it been done before?", "هل جُرّب من قبل؟")}>
            <Timeline ar={ar} />
            <p className="mt-3">{T("In Abu Dhabi: a 2012 student design (Green Wudhu) and Masdar City’s two new mosques (2024, 2026), built with a treatment unit from the start. I found none that adds a low-cost filter and valve to an existing small mosque.", "في أبوظبي: تصميم طلابي عام 2012 (الوضوء الأخضر) ومسجدا مدينة مصدر الجديدان (2024، 2026) المبنيّان مع وحدة معالجة من البداية. لم أجد ما يضيف مصفاة ومحبساً رخيصين لمسجد صغير قائم.")}</p>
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
            {(ar ? ["خطاب للأوقاف", "قياس ساعة", "سقي جهة واحدة 4 أسابيع", "تسجيل كل لتر"] : ["Ask Awqaf", "Measure 1 hour", "Water one side for 4 weeks", "Log every litre"]).map((x, i) => (
              <li key={x} className="flex items-center gap-3 rounded-[14px] bg-indigo-soft px-3 py-3">
                <span className="grid place-items-center h-9 w-9 shrink-0 rounded-full bg-turq text-indigo font-display text-[20px]">{i + 1}</span>
                <span className="font-semibold text-[16px] leading-tight">{x}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[16px] text-cream/90">
            {litres > 0
              ? T(`Measured so far: ${litres.toLocaleString("en-US")} L over ${days} day${days === 1 ? "" : "s"}.`, `قسنا حتى الآن: ${litres.toLocaleString("en-US")} لتر في ${days} يوم.`)
              : T("So far: one informal test (one wudu caught in a bucket, see Real test). The 1-hour measurement starts once Awqaf says yes.", "حتى الآن: تجربة غير رسمية واحدة (وضوء واحد في سطل، انظر التجربة الحقيقية). يبدأ قياس الساعة بعد موافقة الأوقاف.")}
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

/** Done before: tappable dots. */
function Timeline({ ar }: { ar: boolean }) {
  const items = ar
    ? [
        ["2006", "عُمان", "وحدة رخيصة للمساجد الصغيرة"],
        ["2012", "أبوظبي", "«الوضوء الأخضر»، تصميم طلابي"],
        ["2014", "دبي", "«المسجد الأخضر»"],
        ["~2020", "البحرين", "قواعد للمساجد الجديدة"],
        ["2024", "أبوظبي", "مسجدا مدينة مصدر، بناء جديد"],
        ["2025", "قطر", "الأوقاف: مسجدان"],
        ["2026", "الرياض", "117 شجرة بالتنقيط"],
      ]
    : [
        ["2006", "Oman", "A low-cost unit for small mosques"],
        ["2012", "Abu Dhabi", "‘Green Wudhu’, a student design"],
        ["2014", "Dubai", "The ‘green mosque’"],
        ["~2020", "Bahrain", "Rules for new mosques"],
        ["2024", "Abu Dhabi", "Masdar City mosques, new builds"],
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

const STORY_VIDEOS = [
  { id: "3d", src: "/video/story-3d.mp4", poster: "/video/story-3d.jpg", en: "New video", ar: "الفيديو الجديد" },
  { id: "clay", src: "/video/story.mp4", poster: "/video/story.jpg", en: "Clay version", ar: "نسخة الصلصال" },
] as const;

function StoryVideo({ lang }: { lang: "en" | "ar" }) {
  const [pick, setPick] = useState<(typeof STORY_VIDEOS)[number]["id"]>("3d");
  const T = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const v = STORY_VIDEOS.find((x) => x.id === pick)!;
  return (
    <figure className="mt-6 mx-auto w-full max-w-[300px]">
      <div role="tablist" aria-label={T("Story videos", "فيديوهات القصة")} className="mb-3 flex justify-center gap-2">
        {STORY_VIDEOS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={pick === x.id}
            onClick={() => setPick(x.id)}
            className={`rounded-full px-4 py-1.5 text-[15px] font-semibold transition-colors ${pick === x.id ? "bg-cream text-indigo" : "border border-cream/40 text-cream/85 hover:bg-cream/10"}`}
          >
            {T(x.en, x.ar)}
          </button>
        ))}
      </div>
      <video key={v.id} src={v.src} poster={v.poster} controls playsInline preload="metadata" className="w-full aspect-[9/16] rounded-[18px] bg-black shadow-lg" />
      <figcaption className="mt-2 text-center text-[14px] text-cream/75">{T("1-minute story (illustration; numbers are examples)", "قصة في دقيقة (رسوم توضيحية؛ الأرقام أمثلة)")}</figcaption>
    </figure>
  );
}
