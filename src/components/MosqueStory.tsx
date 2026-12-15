"use client";

import { m } from "motion/react";
import { ease } from "@/lib/motion";

// "Free water at the mosque": wudu (ablution) water first, AC drip as a bonus, both to buried clay pots by young trees.
// Every number is labelled MEASURED (published study) or ESTIMATE (our arithmetic). Sources are listed at the end.

const PALM = 51.3; // young date palm, litres/day (Al-Humaid & Kassem 2005)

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
    { en: "One AC unit (Jeddah)", ar: "مكيّف واحد (جدة)", lo: 56, hi: 56, tag: ar ? "مقاس" : "measured" },
    { en: "Wudu water, one busy mosque (Riyadh)", ar: "ماء الوضوء، مسجد مزدحم (الرياض)", lo: 1500, hi: 2000, tag: ar ? "مقاس" : "measured" },
  ];
  const max = 2000;
  return (
    <div className="space-y-4" role="img" aria-label={ar ? "مقارنة: مكيّف واحد 56 لتراً يومياً، ماء الوضوء في مسجد مزدحم 1500 إلى 2000 لتر يومياً" : "Comparison: one AC 56 litres a day; wudu water at one busy mosque 1,500 to 2,000 litres a day"}>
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
            <b dir="ltr">{r.lo === r.hi ? Math.round(r.lo / PALM) : `${Math.round(r.lo / PALM)}–${Math.round(r.hi / PALM)}`}</b>
            {ar ? " فسيلة صغيرة (تقدير)" : " young palm(s) (estimate)"}
          </p>
        </div>
      ))}
    </div>
  );
}

export function MosqueStory({ lang, litres, days }: { lang: "en" | "ar"; litres: number; days: number }) {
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
        ["بسيط وقليل التكلفة", "صندوق ترسيب وفلتر وأنبوب ويحلة. بدون مواد كيميائية، وبالجاذبية إن أمكن."],
        ["نظيف وآمن", "لا يدخل فيه ماء المراحيض. ويبقى تحت الأرض عبر اليحلة: بدون برك ولا رائحة ولا تلامس مع الناس."],
        ["قريب من قلوب الناس", "ماء العبادة يسقي أشجار الحي. وفي الرياض أيّد حوالي 90٪ من المصلين استخدامه للري."],
      ]
    : [
        ["Water that already exists", "Used for wudu five times a day, then sent down the drain. No pumping from the well, no desalination."],
        ["Far more than AC water", "One busy mosque can produce enough for dozens of young palms; the AC drain is a small bonus on the same pipe."],
        ["Simple and cheap", "A settling box, a filter, a pipe and a clay pot. No chemicals, and gravity where the site allows."],
        ["Clean and safe by design", "No toilet water goes in. It stays underground through the clay pot: no puddles, no smell, no contact with people."],
        ["Close to people’s hearts", "Water used for worship waters the neighbourhood’s trees. In Riyadh about 90% of worshippers supported using it for irrigation."],
      ];
  return (
    <div className="space-y-14">
      {/* problem + idea */}
      <section className="grid gap-6 md:grid-cols-2 items-start">
        <div>
          <h2 className={H}>{ar ? "المشكلة" : "The problem"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "المياه الجوفية تغطي حوالي 71٪ من احتياجات إمارة أبوظبي، وحوالي 97٪ منها مالحة أصلاً. والأشجار الجديدة في الأحياء والمزارع تُسقى غالباً من الآبار أو بماء محلّى غالٍ."
              : "Groundwater meets about 71% of Abu Dhabi emirate’s water needs, and about 97% of it is already saline. New trees in neighbourhoods and farms are usually watered from wells or with costly desalinated water."}
          </p>
          <p className="mt-2 text-[13px] text-ink/75">EAD Climate Change Adaptation Plan, via Gulf Today (2025)</p>
        </div>
        <div>
          <h2 className={H}>{ar ? "الفكرة" : "The idea"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "كل يوم ينزل ماء الوضوء في المسجد إلى المجاري، ومعه ماء تصريف المكيّفات. نجمعهما في صندوق ترسيب وفلتر بسيط، ثم نوصلهما بأنبوب تحت الأرض إلى يحلة مدفونة بجانب فسائل النخيل وأشجار الغاف قرب المسجد. ونقيس كل لتر."
              : "Every day, wudu water at the mosque goes down the drain, together with the AC drip. We collect both in a simple settling box and filter, then send them through an underground pipe to clay pots buried next to young palms and Ghaf trees beside the mosque. And we measure every litre."}
          </p>
        </div>
      </section>

      {/* how much */}
      <section className="space-y-6">
        <h2 className={H}>{ar ? "كم ماء؟" : "How much water?"}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Fact tag={ar ? "مقاس" : "Measured"} big="3–7" unit={ar ? "لتر لكل وضوء" : "L per wudu"} text={ar ? "في حوالي 40 مسجداً في السعودية، ونحو 5–7 لتر في عُمان وماليزيا" : "across about 40 Saudi mosques; about 5–7 L in Oman and Malaysia"} source="Abu Rozaiza (Saudi Arabia); Qatar Univ. (Oman); UiTM (Malaysia)" />
          <Fact tag={ar ? "مقاس" : "Measured"} big="~53%" unit={ar ? "من ماء المسجد" : "of a mosque’s water"} text={ar ? "يذهب للوضوء في مساجد أبوظبي (حتى 70٪ في المساجد الكبيرة)" : "goes to wudu in Abu Dhabi mosques (up to 70% in large ones)"} source="RTI International, study of ~500 Abu Dhabi mosques (2020)" />
          <Fact tag={ar ? "مقاس" : "Measured"} big="~51" unit={ar ? "لتر يومياً" : "L a day"} text={ar ? "تحتاجها فسيلة نخل صغيرة" : "is what one young date palm needs"} source="Al-Humaid & Kassem (2005)" />
        </div>
        <div className="rounded-[18px] border-2 border-indigo/15 p-5">
          <p className="font-semibold text-[18px] mb-4">{ar ? "لترات يومياً: مكيّف واحد مقابل ماء الوضوء في مسجد واحد" : "Litres a day: one AC vs the wudu water of one mosque"}</p>
          <Compare lang={lang} />
          <p className="mt-4 text-[16px]">
            {ar
              ? "ماء الوضوء في مسجد مزدحم أكثر بحوالي 30 مرة من مكيّف واحد. لم نجد قياساً منشوراً لمسجد في الظفرة، لذلك قياسنا الأول هو الخطوة القادمة."
              : "The wudu water of one busy mosque is about 30 times what one AC drips. We found no published figure for an Al Dhafra mosque, so our own measurement is the next step."}
          </p>
        </div>
      </section>

      {/* clean and allowed */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[18px] bg-mist p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "هل هو نظيف بما يكفي؟" : "Is it clean enough?"}</h2>
          {list(
            ar
              ? [
                  "من أنظف أنواع المياه الرمادية: يدين ووجه وقدمين، وغالباً بدون صابون، وبدون ماء المراحيض.",
                  "في عُمان، فلتر رملي مع كلور جعله مطابقاً لمعايير الري. وفي الرياض سقى 117 شجرة بالتنقيط.",
                  "اليحلة المدفونة تُبقي الماء تحت الأرض، فلا يلمسه أحد. (هذا منطقي لكنه لم يُختبر بعد مع ماء الوضوء تحديداً.)",
                ]
              : [
                  "One of the cleanest kinds of greywater: hands, face and feet, mostly without soap, and no toilet water.",
                  "In Oman a sand filter plus chlorine met irrigation standards. In Riyadh it drip-irrigates 117 trees.",
                  "The buried clay pot keeps the water underground, so nobody touches it. (This is reasoned, not yet tested with wudu water specifically.)",
                ],
          )}
        </div>
        <div className="rounded-[18px] bg-mist p-5">
          <h2 className="font-display text-[26px] text-indigo">{ar ? "هل هو جائز؟" : "Is it acceptable?"}</h2>
          {list(
            ar
              ? [
                  "ماء الوضوء المستعمل طاهر عند جمهور العلماء.",
                  "أجاز مجلس الإفتاء الأردني (2015) الري بمياه الصرف المعالجة، وهي أقل نظافة بكثير.",
                  "في الرياض أيّد حوالي 90٪ من المصلين استخدامه لري الأشجار.",
                ]
              : [
                  "Used wudu water is pure (tahir) in the majority scholarly view.",
                  "Jordan’s Iftaa Board (2015) allows irrigation with treated wastewater, which is far less clean.",
                  "In Riyadh about 90% of worshippers supported using it to water trees.",
                ],
          )}
        </div>
      </section>

      {/* done elsewhere + what is different */}
      <section className="space-y-4">
        <h2 className={H}>{ar ? "هل جُرّبت الفكرة من قبل؟" : "Has this been done before?"}</h2>
        <p className="text-[18px] leading-relaxed">
          {ar
            ? "نعم، وهذا دليل أنها تعمل: عُمان (2006)، و«المسجد الأخضر» في دبي (حوالي 2014)، والبحرين، وتجارب الأوقاف في قطر (2025–2026)، ومسجد في الرياض (2026). معظمها أنظمة مكلفة في مساجد كبيرة أو جديدة، بمضخات ومعالجة كيميائية."
            : "Yes, which shows it works: Oman (2006), Dubai’s ‘green mosque’ (about 2014), Bahrain, Awqaf pilots in Qatar (2025–2026) and a Riyadh mosque (2026). Most are costly systems in large or new mosques, with pumps and chemical treatment."}
        </p>
        <div className="rounded-[18px] bg-turq/15 p-5">
          <p className="font-display text-[22px] text-indigo">{ar ? "ما الجديد في قطرات الظفرة" : "What is new in Dhafra Drops"}</p>
          {list(
            ar
              ? [
                  "نسخة بسيطة للمساجد الصغيرة في الظفرة: بدون كيماويات، وبالجاذبية أو بمضخة صغيرة فقط.",
                  "اليحلة المدفونة بجانب الفسائل وأشجار الغاف بدل شبكات التنقيط.",
                  "قياس كل لتر، ودمج ماء المكيّفات مع ماء الوضوء في نفس الخط.",
                  "لم نجد تجربة منشورة لإعادة استخدام ماء الوضوء في مساجد أبوظبي: نقترحها كتجربة مع الأوقاف.",
                ]
              : [
                  "A simple version for small Al Dhafra mosques: no chemicals, gravity or just a small pump.",
                  "Buried clay pots next to young palms and Ghaf trees instead of drip networks.",
                  "Every litre measured, with AC water joining the wudu water on the same line.",
                  "We found no published wudu-water pilot at Abu Dhabi mosques: we propose one with Awqaf.",
                ],
          )}
        </div>
      </section>

      {/* why good */}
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

      {/* honest limits */}
      <section className="rounded-[18px] bg-saffron/15 p-5">
        <h2 className="font-display text-[26px] text-indigo">{ar ? "حدودها بصراحة" : "Honest limits"}</h2>
        {list(
          ar
            ? [
                "المساجد في أبوظبي تحت إشراف الهيئة العامة للشؤون الإسلامية والأوقاف: لا تعديل على الأنابيب بدون موافقتهم، وقواعد إعادة استخدام المياه الرمادية في أبوظبي تحتاج تأكيداً.",
                "الفلتر واليحلة قد ينسدّان: صندوق ترسيب، وتنظيف شهري من القائم على المسجد.",
                "تصريف الوضوء عند مستوى الأرض والأنبوب تحتها: الأشجار في حوض أخفض، أو مضخة صغيرة.",
                "الكمية تتغيّر: أكثر يوم الجمعة وفي رمضان، والأشجار تحتاج أكثر في الصيف.",
                "للري فقط، وليس للشرب أبداً. وماء المكيّف أقل في ليوا الداخلية.",
              ]
            : [
                "Abu Dhabi mosques are run by the General Authority of Islamic Affairs and Endowments (Awqaf): no plumbing changes without them, and Abu Dhabi’s rules on reusing greywater still need confirming.",
                "Filters and clay pots can clog: a settling box, and a monthly clean by the mosque caretaker.",
                "The wudu drain sits at floor level with the pipe below it: plant the trees in a lower bed, or use a small pump.",
                "Supply varies: more on Fridays and in Ramadan, while trees need most in summer.",
                "For irrigation only, never for drinking. AC water is lower in inland Liwa.",
              ],
        )}
      </section>

      {/* how it's built + our measurements */}
      <section className="rounded-[18px] bg-indigo text-cream p-6 space-y-6">
        <h2 className="font-display text-[30px]">{ar ? "كيف نركّبها" : "How it’s built"}</h2>
        <ol className="grid gap-3 sm:grid-cols-5">
          {(ar
            ? ["تصريف مكان الوضوء (ويُضاف إليه تصريف المكيّف)", "صندوق ترسيب يحبس الرمل", "فلتر بسيط يُنظّف شهرياً", "أنبوب تحت الأرض إلى حوض أخفض", "يحلة مدفونة بجانب كل فسيلة"]
            : ["The wudu area drain (plus the AC drain)", "A settling box that traps sand", "A simple filter, cleaned monthly", "An underground pipe to a lower bed", "A clay pot buried by each young tree"]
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
              ? "لم نبدأ القياس بعد. أول اختبار: سطل تحت تصريف مكيّف لمدة ساعة، وطلب إذن الأوقاف لقياس ماء الوضوء في مسجد واحد."
              : "Not measured yet. First tests: a bucket under an AC drain for one hour, and a request to Awqaf to measure the wudu water at one mosque."}
          </p>
        )}
      </section>

      {/* sources */}
      <section className="text-[13px] text-ink/80 space-y-1">
        <p className="font-semibold text-[15px] text-ink">{ar ? "المصادر" : "Sources"}</p>
        <p>Applied Water Science review of mosque ablution water (Springer, 2016): link.springer.com/article/10.1007/s13201-016-0407-2</p>
        <p>RTI International, Water use in mosques (Abu Dhabi, 2020): rti.org/rti-press-publication/water-use-mosques</p>
        <p>Riyadh mosque ablution-water reuse, Sustainability 18(23) 12048 (MDPI, 2026): mdpi.com/2071-1050/18/23/12048</p>
        <p>Low-cost greywater treatment in Oman (Middle East Institute): mei.edu/publication/low-cost-methods-treat-greywater-case-study-oman</p>
        <p>Qatar Awqaf ablution-water pilots (The Peninsula, June 2025); Khalifa Al Tajer green mosque, Dubai (Khaleej Times)</p>
        <p>Jordan Iftaa Board Resolution 217 (2015); AlGhamdi et al. (2024) AC condensate, Jeddah; Al-Humaid &amp; Kassem (2005)</p>
      </section>
    </div>
  );
}
