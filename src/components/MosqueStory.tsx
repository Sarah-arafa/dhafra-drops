"use client";

import { m } from "motion/react";
import { ease } from "@/lib/motion";
import { BUSY_MOSQUE, grownPalms, youngPalms } from "@/lib/rotation";

// "Every wudu waters a tree": wudu (ablution) water → trap box → a valve that takes turns → buried pipes with holes under the trees
// around the mosque (and the farm next door). AC drip can join as a small bonus.
// Every number is labelled MEASURED (published study) or ESTIMATE (our arithmetic). Sources are listed at the end.


function Fact({ big, unit, text, source, tag }: { big: string; unit: string; text: string; source: string; tag: string }) {
  return (
    <div className="rounded-[18px] bg-mist text-ink p-5 flex flex-col">
      <span className="self-start rounded-full bg-white px-2.5 py-0.5 text-[12px] font-bold text-indigo">{tag}</span>
      <p className="mt-2">
        <span className="font-display text-[40px] leading-none text-turq-text" dir="ltr">
          {big}
        </span>{" "}
        <span className="font-semibold">{unit}</span>
      </p>
      <p className="mt-2 text-[16px] leading-snug flex-1">{text}</p>
      <p className="mt-2 text-[13px] text-ink/75">{source}</p>
    </div>
  );
}

function Compare({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const rows = [
    { en: "One split AC (Jeddah, yearly average)", ar: "مكيّف سبليت واحد (جدة، معدل سنوي)", lo: 56, hi: 56, tag: ar ? "دراسة" : "study" },
    { en: "Wudu water, one busy mosque (Riyadh)", ar: "ماء الوضوء، مسجد مزدحم (الرياض)", lo: BUSY_MOSQUE[0], hi: BUSY_MOSQUE[1], tag: ar ? "تقدير من نموذج" : "modelled" },
  ];
  const max = 2000;
  return (
    <div className="space-y-4" role="img" aria-label={ar ? "مقارنة: مكيّف واحد 56 لتراً يومياً، ماء الوضوء في مسجد مزدحم 1300 إلى 2000 لتر يومياً" : "Comparison: one AC 56 litres a day; wudu water at one busy mosque 1,300 to 2,000 litres a day"}>
      {rows.map((r, i) => (
        <div key={r.en}>
          <p className="font-semibold text-[16px] mb-1">
            {r[lang]} <span className="text-[12px] font-bold text-ink/60">· {r.tag}</span>
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-7 bg-mist rounded-full overflow-hidden">
              <m.div
                className={`h-full rounded-full ${i ? "bg-turq" : "bg-saffron"}`}
                style={{ width: `${Math.max(3, (r.hi / max) * 100)}%`, originX: 0 }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.15, ease: ease.out }}
              />
            </div>
            <span className="w-28 text-end font-semibold text-[15px]" dir="ltr">
              {r.lo === r.hi ? r.lo.toLocaleString("en-US") : `${r.lo.toLocaleString("en-US")}–${r.hi.toLocaleString("en-US")}`} L
            </span>
          </div>
          <p className="text-[14px] text-ink/80 mt-1">
            {ar ? "يكفي حوالي " : "Enough for about "}
            <b dir="ltr">{r.lo === r.hi ? Math.max(1, youngPalms(r.lo)) : `${youngPalms(r.lo)}–${youngPalms(r.hi)}`}</b>
            {ar ? " فسيلة صغيرة (تقدير)" : " young palm(s) (estimate)"}
          </p>
        </div>
      ))}
    </div>
  );
}

/** The story as separate blocks, so the one-page site can place each under its own tab. Plain function: no hooks. */
export function storyParts(lang: "en" | "ar", litres: number, days: number) {
  const ar = lang === "ar";
  const H = "font-display text-[32px] text-indigo leading-tight";
  const list = (xs: string[]) => (
    <ul className="mt-3 space-y-2 text-[17px] list-disc ps-5">
      {xs.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
  const benefits = ar
    ? [
        ["ماء موجود أصلاً", "يُستخدم للوضوء خمس مرات يومياً ثم يذهب للمجاري. لا ضخ من البئر ولا تحلية."],
        ["أكثر بكثير من المكيّف", "مسجد مزدحم واحد قد ينتج ماءً يكفي عشرات الفسائل، وتصريف المكيّف إضافة صغيرة على نفس الأنبوب."],
        ["بسيط وقليل التكلفة", "صندوق مصفاة ومحبس وأنابيب. بدون مواد كيميائية، وبالجاذبية إن أمكن."],
        ["نظيف وآمن", "لا يدخل فيه ماء المراحيض. ويبقى تحت الأرض في أنبوب مثقّب: بدون برك ولا رائحة ولا تلامس مع الناس."],
        ["قريب من قلوب الناس", "ماء العبادة يسقي أشجار الحي. وفي استبيان لـ 388 من سكان الرياض (2026) أيّد حوالي 90٪ استخدامه للري."],
      ]
    : [
        ["Water that already exists", "Used for wudu five times a day, then sent down the drain. No pumping from the well, no desalination."],
        ["Far more than AC water", "One busy mosque can produce enough for dozens of young palms; the AC drain is a small bonus on the same pipe."],
        ["Simple and cheap", "A trap box, a valve and some pipes. No chemicals, and gravity where the site allows."],
        ["Clean and safe by design", "No toilet water goes in. It stays underground in a pipe with holes: no puddles, no smell, no contact with people."],
        ["Close to people’s hearts", "Water used for worship waters the neighbourhood’s trees. In a 2026 survey of 388 Riyadh residents, about 90% supported using it for irrigation."],
      ];
  return {
    idea: (
      <section className="grid gap-6 md:grid-cols-2 items-start">
        <div>
          <h2 className={H}>{ar ? "المشكلة" : "The problem"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "المياه الجوفية حوالي 60٪ من المياه المستخدمة في إمارة أبوظبي، و3٪ فقط من مخزونها عذب. والمزارع والغابات تستخدم 96٪ منها. وفي الإمارة حوالي 1,900 مسجد عام يذهب ماء وضوئها للمجاري."
              : "Groundwater is about 60% of the water used in Abu Dhabi emirate, and only 3% of its reserves are fresh. Farms and forests use 96% of it. Meanwhile the emirate’s ~1,900 public mosques send their wudu water down the drain."}
          </p>
          <p className="mt-2 text-[13px] text-ink/75">EAD groundwater feature (2021); RTI International, Water use in mosques (2020)</p>
        </div>
        <div>
          <h2 className={H}>{ar ? "الفكرة" : "The idea"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "كل يوم ينزل ماء الوضوء في المسجد إلى المجاري. بدل ذلك يمر بصندوق مصفاة، ثم بمحبس يرسله بالدور إلى صفوف الفسائل وأشجار الغاف على كل جهة من المسجد، عبر أنبوب مثقّب مدفون تحت الأشجار. والمزرعة المجاورة يمكن أن تكون جهة إضافية."
              : "Every day, wudu water at the mosque goes down the drain. Instead, it passes a trap box, then a valve sends it in turn to rows of young palms and Ghaf trees on each side of the mosque, through a buried pipe with holes under the trees. The farm next door can be one more side."}
          </p>
        </div>
      </section>
    ),
    howMuch: (
      <section className="space-y-6">
        <h2 className={H}>{ar ? "كم ماء؟" : "How much water?"}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Fact tag={ar ? "مقاس" : "Measured"} big="3–7" unit={ar ? "لتر لكل وضوء" : "L per wudu"} text={ar ? "في حوالي 40 مسجداً في السعودية، ونحو 5–7 لتر في عُمان وماليزيا" : "across about 40 Saudi mosques; about 5–7 L in Oman and Malaysia"} source="Abu Rozaiza, via Zaied (2016); Al Alawi (2023, Oman); Built Environment Journal (2025, Malaysia)" />
          <Fact tag={ar ? "تقدير" : "Estimate"} big="~53%" unit={ar ? "من ماء المسجد" : "of a mosque’s water"} text={ar ? "يذهب للوضوء في مساجد أبوظبي، تقديراً (حتى 70٪ في المساجد الكبيرة)" : "goes to wudu in Abu Dhabi mosques, estimated (up to 70% in large ones)"} source="RTI International, data from 498 mosques, 2017–18 (published 2020)" />
          <Fact tag={ar ? "دراسة" : "Study"} big="~51" unit={ar ? "لتر يومياً" : "L a day"} text={ar ? "تحتاجها فسيلة نخل صغيرة (دراسة حقلية في القصيم)" : "is what one young date palm (offshoot) needs, field study in Qassim, Saudi Arabia"} source="Al-Humaid & Kassem (2005)" />
        </div>
        <div className="rounded-[18px] border-2 border-indigo/15 p-5">
          <p className="font-semibold text-[18px] mb-4">{ar ? "لترات يومياً: مكيّف واحد مقابل ماء الوضوء في مسجد واحد" : "Litres a day: one AC vs the wudu water of one mosque"}</p>
          <Compare lang={lang} />
          <p className="mt-4 text-[16px]">
            {ar
              ? "ماء الوضوء في مسجد مزدحم أكثر بحوالي 30 مرة من مكيّف واحد. وحتى المسجد «الصغير» في أبوظبي قد يعطي حتى ~2,500 لتر وضوء يومياً (تقدير من بيانات 2016). لم أجد قياساً منشوراً لمسجد في الظفرة، لذلك قياسي الأول هو الخطوة القادمة."
              : "The wudu water of one busy mosque is about 30 times what one AC drips. Even a “small” Abu Dhabi mosque may give up to ~2,500 L of wudu water a day (my estimate from 2016 data). I found no published figure for an Al Dhafra mosque, so my own measurement is the next step."}
          </p>
        </div>
      </section>
    ),
    turns: (
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[18px] border-2 border-indigo/15 p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "من يأخذ الماء؟ الجهات بالدور" : "Who gets the water? The sides take turns"}</h2>
          {list(
            ar
              ? [
                  "بدون تقنية: القائم على المسجد يحوّل المحبس للجهة التالية مرة في اليوم. كل جهة تأخذ رية عميقة كل 3 أو 4 أيام.",
                  "بعدّاد ذكي: العدّاد يعدّ اللترات، والمحبس يرسل الماء للجهة التي أخذت أقل اليوم. حصة متساوية كل يوم، وكل لتر محسوب.",
                  "الدور يعني عدلاً بين الأشجار، وتربة تجف بين الريّات، وبقايا صابون أقل في مكان واحد.",
                ]
              : [
                  "No tech: the caretaker turns the valve to the next side once a day. Each side gets a deep soak every 3 or 4 days.",
                  "Smart meter: the meter counts the litres and the valve sends the water to whichever side has had the least today. An equal share every day, every litre counted.",
                  "Turns mean fairness between trees, soil that dries between waterings, and less soap residue in one spot.",
                ],
          )}
        </div>
        <div className="rounded-[18px] bg-saffron/15 p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "والمزرعة المجاورة؟" : "And the farm next door?"}</h2>
          <p className="mt-3 text-[17px] leading-relaxed">
            {ar
              ? `تصبح جهة إضافية إذا كانت قريبة ولا يقطع الأنبوب شارعاً. بصراحة: مسجد مزدحم يكفي ${youngPalms(BUSY_MOSQUE[0])}–${youngPalms(BUSY_MOSQUE[1])} فسيلة صغيرة، لكن فقط ${grownPalms(BUSY_MOSQUE[0])}–${grownPalms(BUSY_MOSQUE[1])} نخلة كبيرة في ذروة الصيف. لذلك نرسله لفسائل المزرعة الجديدة، حيث يُحدث فرقاً.`
              : `It becomes one more side if it is close and the pipe needs no road crossing. Honestly: a busy mosque is enough for ${youngPalms(BUSY_MOSQUE[0])}–${youngPalms(BUSY_MOSQUE[1])} young palms, but only ${grownPalms(BUSY_MOSQUE[0])}–${grownPalms(BUSY_MOSQUE[1])} grown palms at the summer peak. So it goes to the farm’s new young palms, where it makes a difference.`}
          </p>
          <p className="mt-2 text-[13px] text-ink/75">Grown palm ~180 L a day at the summer peak: ICBA / EAD study (The National, 2022)</p>
        </div>
      </section>
    ),
    clean: (
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[18px] bg-mist p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "هل هو نظيف بما يكفي؟" : "Is it clean enough?"}</h2>
          {list(
            ar
              ? [
                  "من أنظف أنواع المياه الرمادية: يدين ووجه وقدمين، وغالباً بدون صابون، وبدون ماء المراحيض.",
                  "في عُمان (2006) أوصل فلتر رخيص من الرمل والكربون مع أقراص الكلور ماء الوضوء إلى حدود الري. وفي الرياض يسقي ماء الوضوء المفلتر 117 شجرة شارع بالتنقيط.",
                  "ماء الوضوء غير المعالج يحمل بكتيريا (في الرياض فوق حدود إعادة الاستخدام السعودية)، لذلك يبقى عندنا تحت الأرض ولا يلمسه أحد.",
                  "الأنبوب المثقّب المدفون في الحصى يُبقي الماء تحت الأرض، فلا يلمسه أحد ولا تتكوّن برك.",
                ]
              : [
                  "One of the cleanest kinds of greywater: hands, face and feet, mostly without soap, and no toilet water.",
                  "In Oman (2006), a low-cost sand-and-carbon filter with chlorine tablets brought wudu water within irrigation limits. In Riyadh, filtered wudu water drip-irrigates 117 street trees.",
                  "Untreated wudu water still carries bacteria (in Riyadh, above Saudi reuse limits), which is why ours stays underground and never touches people.",
                  "The buried pipe in gravel keeps the water underground, so nobody touches it and no puddles form.",
                ],
          )}
        </div>
        <div className="rounded-[18px] bg-mist p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "هل هو جائز؟" : "Is it acceptable?"}</h2>
          {list(
            ar
              ? [
                  "ماء الوضوء المستعمل طاهر (لكن لا يُتوضأ به مرة أخرى) عند جمهور العلماء.",
                  "أجاز مجلس الإفتاء الأردني (2015) الري بمياه الصرف المعالجة، وهي أقل نظافة بكثير.",
                  "في استبيان لـ 388 من سكان الرياض (2026) أيّد حوالي 90٪ استخدامه للري.",
                ]
              : [
                  "Used wudu water is pure (tahir), though not usable for another wudu, in the majority scholarly view.",
                  "Jordan’s Iftaa Board (2015) allows irrigation with treated wastewater, which is far less clean.",
                  "In a 2026 survey of 388 Riyadh residents, about 90% supported using it for irrigation.",
                ],
          )}
        </div>
      </section>
    ),
    doneBefore: (
      <section className="space-y-4">
        <h2 className={H}>{ar ? "هل جُرّبت الفكرة من قبل؟" : "Has this been done before?"}</h2>
        <p className="text-[18px] leading-relaxed">
          {ar
            ? "نعم، وهذا دليل أنها تعمل. عُمان جرّبت وحدة رخيصة للمساجد الصغيرة والمتوسطة (2006). و«المسجد الأخضر» في دبي (2014)، والبحرين (قواعد للمساجد الجديدة وتجربتان، حوالي 2020)، وتجارب الأوقاف في مسجدين في قطر (منذ يونيو 2025)، ومسجد في الرياض (2026) تستخدم مضخات ومعالجة."
            : "Yes, which shows it works. Oman tested a low-cost unit for small and medium mosques (2006). Dubai’s green mosque (2014), Bahrain (new-mosque rules and two pilots, about 2020), Qatar Awqaf pilots at two mosques (from June 2025) and a Riyadh mosque (2026) use pumps and treatment."}
        </p>
        <div className="rounded-[18px] bg-turq/15 p-5">
          <p className="font-display text-[22px] text-indigo">{ar ? "ما الجديد في قطرات الظفرة" : "What is new in Dhafra Drops"}</p>
          {list(
            ar
              ? [
                  "بدون كيماويات: صندوق مصفاة وأنابيب مدفونة، وبالجاذبية أو بمضخة صغيرة.",
                  "جهات المسجد تأخذ دورها: باليد مرة في اليوم، أو بعدّاد يرسل الماء للجهة التي أخذت أقل.",
                  "المزرعة المجاورة جهة إضافية، وكل لتر لكل جهة محسوب.",
                  "في أبوظبي توجد مساجد جديدة مبنية مع وحدة معالجة (مدينة مصدر). لم أجد إضافة رخيصة لمسجد صغير قائم: أقترحها كتجربة مع الأوقاف.",
                ]
              : [
                  "No chemicals: a trap box and buried pipes, with gravity or a small pump.",
                  "The sides of the mosque take turns: by hand once a day, or by a meter that sends water to whichever side has had least.",
                  "The farm next door as one more side, and every litre counted for every side.",
                  "Abu Dhabi has new mosques built with a treatment unit (Masdar City). I found no low-cost add-on for an existing small mosque: I propose one with Awqaf.",
                ],
          )}
        </div>
      </section>
    ),
    whyGood: (
      <section>
        <h2 className={H}>{ar ? "لماذا هي فكرة جيدة" : "Why it’s good"}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {benefits.map(([title, text], i) => (
            <m.li key={title} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className={`rounded-[18px] bg-mist p-5 ${i === benefits.length - 1 ? "sm:col-span-2" : ""}`}>
              <p className="font-display text-[22px] text-indigo">{title}</p>
              <p className="mt-1 text-[16px] leading-snug">{text}</p>
            </m.li>
          ))}
        </ul>
      </section>
    ),
    limits: (
      <section className="rounded-[18px] bg-saffron/15 p-5">
        <h2 className="font-display text-[26px] text-indigo">{ar ? "حدودها بصراحة" : "Honest limits"}</h2>
        {list(
          ar
            ? [
                "المساجد في أبوظبي تحت إشراف الهيئة العامة للشؤون الإسلامية والأوقاف والزكاة: لا تعديل على الأنابيب بدون موافقتهم، وقواعد إعادة استخدام المياه الرمادية في أبوظبي تحتاج تأكيداً.",
                "المصفاة والأنبوب المثقّب قد ينسدّان: يُفرّغ صندوق المصفاة أسبوعياً، ويُغسل الأنبوب كل بضعة أشهر.",
                "تصريف الوضوء عند مستوى الأرض والأنبوب تحتها: الأشجار في حوض أخفض، أو مضخة صغيرة.",
                "الكمية تتغيّر: أكثر يوم الجمعة وفي رمضان، والأشجار تحتاج أكثر في الصيف.",
                "للري فقط، وليس للشرب أبداً. والمزرعة المجاورة تأخذ إضافة صغيرة، لا تكفي نخلها الكبير.",
              ]
            : [
                "Abu Dhabi mosques are run by the General Authority of Islamic Affairs, Endowments and Zakat (Awqaf): no plumbing changes without them, and Abu Dhabi’s rules on reusing greywater still need confirming.",
                "The trap and the pipe holes can clog: the caretaker empties the trap box weekly, and the pipe is flushed every few months.",
                "The wudu drain sits at floor level with the pipe below it: plant the trees in a lower bed, or use a small pump.",
                "Supply varies: more on Fridays and in Ramadan, while trees need most in summer.",
                "For irrigation only, never for drinking. The farm next door gets a small top-up, not enough for its grown palms.",
              ],
        )}
      </section>
    ),
    built: (
      <section className="rounded-[18px] bg-indigo text-cream p-6 space-y-6">
        <h2 className="font-display text-[30px]">{ar ? "كيف نركّبها" : "How it’s built"}</h2>
        <ol className="grid gap-3 sm:grid-cols-5">
          {(ar
            ? ["تصريف مكان الوضوء (ويمكن إضافة تصريف المكيّف)", "صندوق مصفاة يحبس الشعر والرمل، يُفرّغ أسبوعياً", "محبس يوزّع بالدور: باليد أو بعدّاد ذكي", "أنبوب مثقّب في الحصى تحت كل صف أشجار", "المزرعة المجاورة جهة إضافية، إن كانت قريبة"]
            : ["The wudu area drain (the AC drain can join)", "A trap box for hair and sand, emptied weekly", "A valve that takes turns: by hand or a smart meter", "A buried pipe with holes, in gravel, under each row of trees", "The farm next door as one more side, if it is close"]
          ).map((step, i) => (
            <li key={i} className="rounded-[14px] bg-indigo-soft p-4">
              <span className="grid place-items-center h-10 w-10 rounded-full bg-turq text-indigo font-display text-[22px]">{i + 1}</span>
              <p className="mt-2 text-[16px] font-semibold leading-snug">{step}</p>
            </li>
          ))}
        </ol>
        {litres > 0 ? (
          <p className="text-[18px]">
            <span className="font-display text-[40px] text-saffron" dir="ltr">
              {litres.toLocaleString("en-US", { maximumFractionDigits: 1 })}
            </span>{" "}
            {ar ? `لتر قسناها في ${days} يوم.` : `litres measured over ${days} day${days === 1 ? "" : "s"}.`}
          </p>
        ) : (
          <p className="text-[18px]">
            {ar
              ? "لم نبدأ القياس بعد. أول اختبار: طلب إذن الأوقاف، ثم سطل وعدّاد على تصريف الوضوء في مسجد واحد بعد صلاة الظهر، وعدّ المصلين."
              : "Not measured yet. First test: ask Awqaf, then a bucket and a meter on the wudu drain at one mosque after Dhuhr, counting the worshippers."}
          </p>
        )}
      </section>
    ),
    sources: (
      <section className="text-[13px] text-ink/80 space-y-1">
        <p className="font-semibold text-[15px] text-ink">{ar ? "المصادر" : "Sources"}</p>
        <p>Zaied (2016), Applied Water Science 7:2329, citing Abu Rozaiza (≈40 Saudi mosques): link.springer.com/article/10.1007/s13201-016-0407-2</p>
        <p>Marinshaw &amp; Qawasmeh, Water use in mosques, RTI International (2020; 498 Abu Dhabi mosques): rti.org/rti-press-publication/water-use-mosques</p>
        <p>Kotbi, Al-Muqbil &amp; Kotbi (2026), Sustainability 18(23) 12048, Riyadh mosque (volumes modelled; survey of 388 residents): mdpi.com/2071-1050/18/23/12048</p>
        <p>Prathapar et al. (2006), Int. J. Environmental Studies 63(3), Oman: doi.org/10.1080/00207230600773257</p>
        <p>Khaleej Times (2014) Dubai green mosque; Zawya (~2020) Bahrain; The Peninsula (June 2025) Qatar Awqaf pilots</p>
        <p>Jordan Iftaa Board Resolution 217 (2015); islamweb fatwa 468985 (used water: pure, not purifying)</p>
        <p>Al-Humaid &amp; Kassem (2005), young date palm 51.3 L/day; Al Yamani et al. (2018), Agricultural Water Management 203, Ghaf at Madinat Zayed</p>
        <p>The National (25 Feb 2022), ICBA / EAD date palm study: ~180 L/day at summer peak; EAD groundwater feature (2021)</p>
        <p>AlGhamdi et al. (2024), Sustainable Water Resources Management, AC condensate in Jeddah (yearly average)</p>
      </section>
    ),
  };
}
