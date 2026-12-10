"use client";

import Link from "next/link";
import { m } from "motion/react";
import { ease } from "@/lib/motion";
import { Yihlah } from "./Plan";

// Numbers below come from the AC-water research in docs/research/ac-water-validation.md.
// MEASURED = from published studies; ESTIMATE = our model on 2024 Al Dhafra weather (Open-Meteo).

const OFFSHOOT_L = 51.3; // young date palm, litres/day (Al-Humaid & Kassem 2005)

// litres/day, yearly average, medium case (ESTIMATE)
const SITES = [
  { en: "Small mosque", ar: "مسجد صغير", inland: 29, coast: 93 },
  { en: "Large (Friday) mosque", ar: "جامع كبير", inland: 199, coast: 635 },
  { en: "School", ar: "مدرسة", inland: 202, coast: 322 },
  { en: "Farm majlis / farmhouse", ar: "مجلس أو بيت المزرعة", inland: 23, coast: 70 },
];

function Bars({ lang }: { lang: "en" | "ar" }) {
  const max = 640;
  return (
    <div className="space-y-4" role="img" aria-label={lang === "ar" ? "لترات يومياً حسب نوع المبنى، داخلي وساحلي" : "Litres per day by building type, inland vs coastal"}>
      {SITES.map((s, i) => (
        <div key={s.en}>
          <p className="font-semibold text-[16px] mb-1">{lang === "ar" ? s.ar : s.en}</p>
          {(
            [
              ["coast", s.coast, "bg-turq", lang === "ar" ? "ساحلي (المرفأ، الرويس)" : "Coast (Mirfa, Ruwais)"],
              ["inland", s.inland, "bg-saffron", lang === "ar" ? "داخلي (ليوا، مدينة زايد)" : "Inland (Liwa, Madinat Zayed)"],
            ] as const
          ).map(([k, v, tone, label]) => (
            <div key={k} className="flex items-center gap-3 text-[14px]">
              <span className="w-28 sm:w-52 shrink-0 text-ink/85 text-[13px] sm:text-[14px] leading-tight">{label}</span>
              <div className="flex-1 h-6 bg-mist rounded-full overflow-hidden">
                <m.div
                  className={`h-full rounded-full ${tone}`}
                  style={{ width: `${Math.max(3, (v / max) * 100)}%`, originX: 0 }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.08, ease: ease.out }}
                />
              </div>
              <span className="w-16 text-end font-semibold" dir="ltr">
                {v} L
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Fact({ big, unit, text, source, tag }: { big: string; unit: string; text: string; source: string; tag: string }) {
  return (
    <div className="rounded-[18px] bg-white text-ink p-5 flex flex-col">
      <span className="self-start rounded-full bg-mist px-2.5 py-0.5 text-[12px] font-bold text-indigo">{tag}</span>
      <p className="mt-2">
        <span className="font-display text-[44px] leading-none text-turq-text" dir="ltr">
          {big}
        </span>{" "}
        <span className="font-semibold">{unit}</span>
      </p>
      <p className="mt-2 text-[16px] leading-snug flex-1">{text}</p>
      <p className="mt-2 text-[13px] text-ink/75">{source}</p>
    </div>
  );
}

/** Short version for the home page. */
export function AcSummary({ lang, litres }: { lang: "en" | "ar"; litres: number }) {
  const ar = lang === "ar";
  return (
    <div className="space-y-8">
      <div className="grid gap-8 md:grid-cols-[auto_1fr] items-center">
        <div className="bg-cream rounded-[18px] p-5 w-48 mx-auto">
          <Yihlah fill={Math.min(1, litres / 40)} className="w-full h-auto" />
        </div>
        <div>
          <h2 className="font-display text-[34px]">{ar ? "ماء المكيّفات للفسائل" : "AC water for young palms"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed text-cream/90">
            {ar
              ? "المكيّفات في الظفرة تعمل معظم السنة، والماء الذي تقطّره يذهب عادةً للمجاري. نلتقطه ونوصله بأنبوب قصير إلى يحلة مدفونة بجانب فسيلة، فكل لتر منه لتر لا نضخّه من البئر."
              : "Air conditioners in Al Dhafra run most of the year, and the water they drip usually goes down the drain. We catch it and send it through a short pipe to a clay pot buried next to a young palm, so every litre is a litre not pumped from the well."}
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Fact tag={ar ? "مقاس" : "Measured"} big="~56" unit={ar ? "لتر يومياً" : "litres a day"} text={ar ? "من مكيّف سبليت واحد في جدة (متوسط السنة)" : "from one split AC in Jeddah (yearly average)"} source="AlGhamdi et al., 2024" />
        <Fact tag={ar ? "تقدير" : "Estimate"} big="~635" unit={ar ? "لتر يومياً" : "litres a day"} text={ar ? "من جامع كبير على الساحل: يكفي حوالي 12 فسيلة" : "from a large mosque on the coast: enough for about 12 young palms"} source={ar ? "نموذجنا على طقس الظفرة 2024" : "Our model, Al Dhafra weather 2024"} />
        <Fact tag={ar ? "مقاس" : "Measured"} big="~51" unit={ar ? "لتر يومياً" : "litres a day"} text={ar ? "تحتاجها فسيلة نخل صغيرة" : "is what one young date palm needs"} source="Al-Humaid & Kassem, 2005" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-[20px]">
          {litres > 0 ? (
            <>
              <span className="font-display text-[40px] text-saffron" dir="ltr">
                {litres.toLocaleString("en-US", { maximumFractionDigits: 1 })}
              </span>{" "}
              {ar ? "لتر قسناها حتى الآن في نموذجنا" : "litres measured so far on our prototype"}
            </>
          ) : ar ? (
            "نبدأ القياس على نموذجنا قريباً."
          ) : (
            "Measuring on our prototype starts soon."
          )}
        </p>
        <Link href="/ac" className="press inline-flex items-center min-h-12 px-6 rounded-full bg-saffron text-indigo font-bold">
          {ar ? "القصة الكاملة بالأرقام" : "The full story, with numbers"} {ar ? "←" : "→"}
        </Link>
      </div>
    </div>
  );
}

/** Full page: problem → idea → how much → why it's good → where it works → honest limits → how it's built. */
export function AcFull({ lang, litres, days }: { lang: "en" | "ar"; litres: number; days: number }) {
  const ar = lang === "ar";
  const benefits = ar
    ? [
        ["ماء مجاني موجود أصلاً", "المكيّف يصنعه في كل الأحوال. لا ضخ ولا تحلية."],
        ["بدون خزانات ولا تناكر", "الجاذبية وأنبوب قصير فقط. التكلفة تقريباً 380–470 درهم للموقع (تقدير من أسعار التجزئة). خلال التجربة نحضر الطقم بأنفسنا."],
        ["أقل ضخّ من البئر", "كل لتر نستخدمه للفسيلة لتر يبقى في الطوي، والضخ الزائد هو ما يملّح ماي الآبار."],
        ["ماء نظيف وقليل الملوحة", "مناسب لري الفسائل الصغيرة (يُفضّل خلطه مع ماء الري العادي في التربة)."],
        ["توفير يمكن رؤيته", "عدّاد يُظهر اللترات، فيرى الناس الفائدة بأعينهم."],
      ]
    : [
        ["Free water that already exists", "The AC makes it anyway. No pumping, no desalination."],
        ["No tanks, no trucks", "Just gravity and a short pipe. About AED 380–470 per site (estimate from UAE retail prices). During the pilot, we bring the kit."],
        ["Less pumping from the well", "Every litre a young palm gets from the AC stays in the well. Over-pumping is what makes well water salty."],
        ["Clean, low-salt water", "Good for young palms (best mixed with normal irrigation water in the soil)."],
        ["A saving people can see", "A meter shows the litres, so the community sees the benefit."],
      ];
  return (
    <div className="space-y-14">
      {/* the problem */}
      <section className="grid gap-6 md:grid-cols-2 items-start">
        <div>
          <h2 className="font-display text-[32px] text-indigo">{ar ? "المشكلة" : "The problem"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "المياه الجوفية تغطي حوالي 71٪ من احتياجات إمارة أبوظبي، وحوالي 97٪ منها مالحة أصلاً. مزارع الظفرة تسقي النخيل من الآبار، وكلما زاد الضخ انخفض الماء وزادت ملوحته."
              : "Groundwater meets about 71% of Abu Dhabi emirate’s water needs, and about 97% of it is already salty. Al Dhafra’s farms water their palms from wells, and the more they pump, the lower and saltier the water gets."}
          </p>
          <p className="mt-2 text-[13px] text-ink/75">EAD Climate Change Adaptation Plan, via Gulf Today (2025)</p>
        </div>
        <div>
          <h2 className="font-display text-[32px] text-indigo">{ar ? "الفكرة" : "The idea"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "المكيّفات تكثّف الرطوبة من الهواء وتقطّر ماءً نظيفاً يذهب للمجاري. نوصله بالجاذبية إلى يحلة مدفونة بجانب فسيلة صغيرة، ونقيس كل لتر."
              : "Air conditioners pull moisture out of the air and drip clean water that goes down the drain. We send it by gravity to a clay pot buried next to a young palm, and measure every litre."}
          </p>
        </div>
      </section>

      {/* how much */}
      <section className="space-y-6">
        <h2 className="font-display text-[32px] text-indigo">{ar ? "كم ماء نحصل عليه؟" : "How much water?"}</h2>
        <div className="grid gap-4 sm:grid-cols-3 [&>div]:bg-mist">
          <Fact tag={ar ? "مقاس" : "Measured"} big="~56" unit={ar ? "لتر يومياً" : "litres a day"} text={ar ? "من مكيّف سبليت واحد في جدة: حوالي 20,600 لتر في السنة" : "from one split AC in Jeddah: about 20,600 litres a year"} source="AlGhamdi et al., 2024" />
          <Fact tag={ar ? "مقاس" : "Measured"} big="~6,000" unit={ar ? "لتر يومياً" : "litres a day"} text={ar ? "من 113 مكيّفاً في مبنى جامعي واحد في الصيف" : "from 113 ACs in one university building, in summer"} source="Elbrashy et al., 2025 (Egypt)" />
          <Fact tag={ar ? "مقاس" : "Measured"} big="~51" unit={ar ? "لتر يومياً" : "litres a day"} text={ar ? "تحتاجها فسيلة نخل صغيرة" : "is what one young date palm needs"} source="Al-Humaid & Kassem, 2005" />
        </div>
        <div className="rounded-[18px] border-2 border-indigo/15 p-5">
          <p className="font-semibold text-[18px]">{ar ? "تقديرنا للظفرة: لترات يومياً (متوسط السنة)" : "Our estimate for Al Dhafra: litres a day (yearly average)"}</p>
          <p className="text-[14px] text-ink/80 mb-4">{ar ? "نموذج على طقس 2024 لكل ساعة (Open-Meteo). الحالة المتوسطة." : "Model on hourly 2024 weather (Open-Meteo), medium case."}</p>
          <Bars lang={lang} />
          <p className="mt-4 text-[16px]">
            {ar
              ? `مثال: جامع كبير على الساحل (حوالي 635 لتر يومياً) يكفي حوالي ${Math.round(635 / OFFSHOOT_L)} فسيلة. بيت مزرعة في ليوا (حوالي 23 لتر) يكفي نصف فسيلة.`
              : `Example: a large mosque on the coast (about 635 L a day) could water about ${Math.round(635 / OFFSHOOT_L)} young palms. A farmhouse in Liwa (about 23 L) waters about half of one.`}
          </p>
        </div>
      </section>

      {/* why it's good */}
      <section>
        <h2 className="font-display text-[32px] text-indigo">{ar ? "لماذا هي فكرة جيدة" : "Why it’s good"}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {benefits.map(([title, text], i) => (
            <m.li key={title} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className={`rounded-[18px] bg-mist p-5 ${i === benefits.length - 1 ? "sm:col-span-2" : ""}`}>
              <p className="font-display text-[22px] text-indigo">{title}</p>
              <p className="mt-1 text-[16px] leading-snug">{text}</p>
            </m.li>
          ))}
        </ul>
      </section>

      {/* where it works best + honest limits */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[18px] bg-turq/15 p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "أين تنجح أكثر" : "Where it works best"}</h2>
          <ul className="mt-3 space-y-2 text-[17px] list-disc ps-5">
            {(ar
              ? ["المساجد والمدارس الكبيرة على الساحل (المرفأ، الرويس) التي لها حدائق", "مجالس المزارع وبيوتها بجانب الفسائل الصغيرة", "أشهر الصيف الرطبة على الساحل (أغسطس–نوفمبر)"]
              : ["Big mosques and schools on the coast (Mirfa, Ruwais) that have gardens", "Farm majlis and farmhouses next to young palms", "Humid months on the coast (August–November)"]
            ).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-[18px] bg-saffron/15 p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "حدودها بصراحة" : "Honest limits"}</h2>
          <ul className="mt-3 space-y-2 text-[17px] list-disc ps-5">
            {(ar
              ? [
                  "هي إضافة وليست حلاً كاملاً: أكبر أثر يأتي من التقارير الأسبوعية.",
                  "هواء ليوا جاف من مايو إلى يوليو، فالماء أقل عندما تكون النخيل أعطش. الساحل يعطي 1.5–2 ضعف.",
                  "للري فقط، ليس للشرب. بدون ماء راكد، وبعيداً عن تصريف الوضوء.",
                ]
              : [
                  "It’s a supplement, not a fix: the biggest saving comes from the weekly reports.",
                  "Liwa’s air is dry from May to July, so there’s less water when palms are thirstiest. The coast gives 1.5–2× more.",
                  "For watering only, never for drinking. No standing water, kept apart from wudu drains.",
                ]
            ).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* how it's built + our own measurements */}
      <section className="rounded-[18px] bg-indigo text-cream p-6 space-y-6">
        <h2 className="font-display text-[30px]">{ar ? "كيف نركّبها" : "How it’s built"}</h2>
        <ol className="grid gap-3 sm:grid-cols-4">
          {(ar
            ? ["أنبوب تصريف المكيّف", "فلتر شبكي بسيط", "أنبوب قصير بالجاذبية، بدون خزان", "يحلة مدفونة بجانب فسيلة"]
            : ["The AC’s drain pipe", "A simple mesh filter", "A short pipe by gravity, no tank", "A clay pot buried next to a young palm"]
          ).map((step, i) => (
            <li key={i} className="rounded-[14px] bg-indigo-soft p-4">
              <span className="grid place-items-center h-10 w-10 rounded-full bg-turq text-indigo font-display text-[22px]">{i + 1}</span>
              <p className="mt-2 text-[17px] font-semibold leading-snug">{step}</p>
            </li>
          ))}
        </ol>
        {litres > 0 ? (
          <p className="text-[18px]">
            <span className="font-display text-[40px] text-saffron" dir="ltr">
              {litres.toLocaleString("en-US", { maximumFractionDigits: 1 })}
            </span>{" "}
            {ar ? `لتر قسناها في ${days} يوم على نموذجنا (دلو وإبريق قياس كل يوم).` : `litres measured over ${days} day${days === 1 ? "" : "s"} on our prototype (bucket and measuring jug, every day).`}
          </p>
        ) : (
          <p className="text-[18px]">
            {ar ? "لم نبدأ القياس بعد. أول اختبار: دلو تحت أنبوب المكيّف لمدة ساعة وقت الظهر." : "Not measured yet. First test: a bucket under the AC pipe for one hour at noon."}
          </p>
        )}
      </section>
    </div>
  );
}
