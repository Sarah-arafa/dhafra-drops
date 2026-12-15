"use client";

import Link from "next/link";
import { m } from "motion/react";
import { SaduBand } from "@/components/Motifs";
import { MosqueWaterHero } from "@/components/drops/MosqueWaterHero";
import { WellSection } from "@/components/drops/WellSection";
import { useLang } from "@/lib/i18n";
import { ease } from "@/lib/motion";
import { BUSY_MOSQUE, GROWN_PALM, YOUNG_PALM } from "@/lib/rotation";

// Home: "Every wudu waters a tree." The farm meter-photo league still lives at /l, /how and /team, but is no longer on the public story.
export default function Story() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const H2 = "font-display text-[34px] sm:text-[38px] text-indigo leading-tight";
  const rise = (i: number) => ({ initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { delay: i * 0.08, duration: 0.35, ease: ease.out } });

  const steps = ar
    ? [
        ["ماء الوضوء", "ينزل من تصريف أرضية مكان الوضوء. بدون ماء المراحيض."],
        ["صندوق مصفاة", "شبكة تحبس الشعر والرمل. يُفرّغ مرة في الأسبوع."],
        ["محبس يوزّع بالدور", "كل جهة من المسجد تأخذ دورها، والمزرعة المجاورة إن أرادت."],
        ["أنبوب مثقّب تحت الأشجار", "مدفون في الحصى، فيصل الماء للجذور بدون برك."],
      ]
    : [
        ["Wudu water", "drains from the wudu area floor. No toilet water."],
        ["A trap box", "a mesh catches hair and sand. Emptied once a week."],
        ["A valve that takes turns", "each side of the mosque gets its turn, and the farm next door if it wants."],
        ["A buried pipe with holes", "laid in gravel under the trees, so water reaches the roots with no puddles."],
      ];

  const modes = ar
    ? [
        {
          title: "بدون تقنية",
          tone: "bg-white border-2 border-indigo/15",
          rows: [
            ["كيف يعمل؟", "القائم على المسجد يحوّل المحبس للجهة التالية مرة في اليوم."],
            ["ماذا تأخذ كل جهة؟", "كل ماء اليوم، مرة كل 3 أو 4 أيام: رية عميقة."],
            ["ماذا نعرف؟", "تقدير للكمية من عدد المصلين، وقياس بالسطل من وقت لآخر."],
            ["يحتاج", "محبساً وأنابيب فقط. بدون كهرباء."],
          ],
        },
        {
          title: "عدّاد ذكي",
          tone: "bg-turq/15 border-2 border-turq",
          rows: [
            ["كيف يعمل؟", "عدّاد ماء صغير يعدّ اللترات، ومحبس كهربائي يرسل الماء للجهة التي أخذت أقل اليوم."],
            ["ماذا تأخذ كل جهة؟", "حصة متساوية كل يوم."],
            ["ماذا نعرف؟", "كل لتر لكل جهة، يومياً. هذا هو الدليل."],
            ["يحتاج", "عدّاداً ومحبساً كهربائياً ولوحة تحكم صغيرة، وكهرباء من المسجد أو لوح شمسي."],
          ],
        },
      ]
    : [
        {
          title: "No tech",
          tone: "bg-white border-2 border-indigo/15",
          rows: [
            ["How it works", "The caretaker turns the valve to the next side once a day."],
            ["What each side gets", "The whole day’s water, once every 3 or 4 days: a deep soak."],
            ["What we know", "An estimate from the number of worshippers, plus a bucket check now and then."],
            ["Needs", "A valve and pipes. No electricity."],
          ],
        },
        {
          title: "Smart meter",
          tone: "bg-turq/15 border-2 border-turq",
          rows: [
            ["How it works", "A small water meter counts the litres, and an electric valve sends the water to whichever side has had the least today."],
            ["What each side gets", "An equal share every day."],
            ["What we know", "Every litre, for every side, every day. That is the proof."],
            ["Needs", "A meter, an electric valve and a small controller, powered by the mosque or a solar panel."],
          ],
        },
      ];

  const turns = ar
    ? [
        ["عدل", "كل شجرة تأخذ نصيبها، ولا تُنسى جهة."],
        ["لا غرق", "التربة تجف بين الريّات، فلا تبقى مبللة وحامضة."],
        ["صابون أقل في مكان واحد", "بقايا الصابون لا تنزل كل يوم على نفس الجذور."],
        ["كل لتر محسوب", "العدّاد يقول: «الجهة أ أخذت 375 لتراً اليوم»."],
      ]
    : [
        ["Fair", "Every tree gets its share; no side is forgotten."],
        ["No waterlogging", "Soil dries a little between turns, so it doesn’t stay wet and sour."],
        ["Less soap in one spot", "Soap residue doesn’t land on the same roots every day."],
        ["Every litre counted", "The meter can say: “Side A got 375 L today.”"],
      ];

  const lo = BUSY_MOSQUE[0];
  const hi = BUSY_MOSQUE[1];
  const facts = [
    ["3–7 L", ar ? "لكل وضوء (مقاس في السعودية وعُمان وماليزيا)" : "per wudu (measured in Saudi Arabia, Oman, Malaysia)"],
    ["~53%", ar ? "من ماء مساجد أبوظبي يذهب للوضوء (دراسة ~500 مسجد)" : "of Abu Dhabi mosques’ water goes to wudu (study of ~500 mosques)"],
    [`${lo.toLocaleString("en-US")}–${hi.toLocaleString("en-US")} L`, ar ? "يومياً من مسجد مزدحم واحد (مقاس، الرياض)" : "a day from one busy mosque (measured, Riyadh)"],
    [`≈ ${Math.round(lo / YOUNG_PALM)}–${Math.round(hi / YOUNG_PALM)}`, ar ? "فسيلة صغيرة يمكن سقيها (تقدير)" : "young palms it could water (estimate)"],
  ] as const;

  return (
    <>
      {/* 1. the idea in five words + the live drawing */}
      <section className="bg-indigo text-cream overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 pt-6 lg:pt-10 pb-12 grid gap-6 lg:gap-8 lg:grid-cols-[1fr_1.15fr] items-center">
          <div>
            <m.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: ease.out }} className="hidden lg:block font-display text-[68px] leading-[1] [text-wrap:balance]">
              {t("headline")}
            </m.h1>
            <p className="mt-4 text-[19px] sm:text-[21px] leading-relaxed text-cream/90">{t("sub")}</p>
            <ol className="mt-6 grid gap-2 text-[16px]">
              {steps.map(([title, text], i) => (
                <li key={title} className="flex items-center gap-3 rounded-[14px] bg-indigo-soft px-4 py-2.5">
                  <span className="grid place-items-center h-8 w-8 shrink-0 rounded-full font-display text-[18px] text-indigo bg-turq">{i + 1}</span>
                  <span>
                    <b>{title}</b> <span className="text-cream/85">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/mosque" className="press inline-flex items-center min-h-[52px] px-6 rounded-full bg-saffron text-indigo font-bold text-[17px]">
                {ar ? "القصة الكاملة بالأرقام" : "The full story, with numbers"}
              </Link>
              <Link href="/partners" className="press inline-flex items-center min-h-[52px] px-5 rounded-full bg-palm text-cream font-semibold text-[16px]">
                {ar ? "مسجد أو مزرعة قريبة؟ انضم للتجربة" : "A mosque or a farm nearby? Join the pilot"}
              </Link>
            </div>
          </div>
          <div className="order-first lg:order-none">
            <h1 className="lg:hidden font-display text-[42px] leading-[1] mb-3 [text-wrap:balance]">{t("headline")}</h1>
            <MosqueWaterHero lang={lang} />
          </div>
        </div>
        <SaduBand />
      </section>

      {/* 2. the problem */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <WellSection lang={lang} />
      </section>

      {/* 3. the numbers */}
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className={H2}>{ar ? "كم ماء يذهب للمجاري؟" : "How much water goes down the drain?"}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(([big, text], i) => (
              <m.div key={big} {...rise(i)} className="rounded-[18px] bg-white p-5">
                <p className="font-display text-[34px] leading-none text-turq-text" dir="ltr">
                  {big}
                </p>
                <p className="mt-2 text-[16px] leading-snug">{text}</p>
              </m.div>
            ))}
          </div>
          <p className="mt-4 text-[16px] max-w-3xl">
            {ar
              ? "لم نجد قياساً منشوراً لمسجد في الظفرة، لذلك أول خطوة هي قياس ماء الوضوء في مسجد واحد، بموافقة الأوقاف."
              : "We found no published figure for an Al Dhafra mosque, so step one is measuring the wudu water at one mosque, with Awqaf’s approval."}
          </p>
        </div>
      </section>

      {/* 4. two ways to run it */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className={H2}>{ar ? "طريقتان للتشغيل" : "Two ways to run it"}</h2>
        <p className="mt-2 text-[18px] max-w-3xl">
          {ar ? "يعمل بدون أي تقنية، ويصبح أذكى بعدّاد. أي مسجد يستطيع أن يبدأ بالبسيط." : "It works with zero tech, and gets smarter with a meter. Any mosque can start simple."}
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {modes.map((md, i) => (
            <m.div key={md.title} {...rise(i)} className={`rounded-[18px] p-6 ${md.tone}`}>
              <h3 className="font-display text-[28px] text-indigo">{md.title}</h3>
              <dl className="mt-3 space-y-3">
                {md.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[14px] font-bold text-ink/70">{k}</dt>
                    <dd className="text-[17px] leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>
            </m.div>
          ))}
        </div>
      </section>

      {/* 5. why the sides take turns */}
      <section className="bg-indigo text-cream">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display text-[34px] sm:text-[38px] leading-tight">{ar ? "لماذا تأخذ الجهات دورها؟" : "Why do the sides take turns?"}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {turns.map(([title, text], i) => (
              <m.li key={title} {...rise(i)} className="rounded-[18px] bg-indigo-soft p-5">
                <p className="font-display text-[24px] text-turq">{title}</p>
                <p className="mt-1 text-[16px] leading-snug text-cream/90">{text}</p>
              </m.li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. the farm next door */}
      <section className="mx-auto max-w-6xl px-5 py-14 grid gap-8 md:grid-cols-[1.2fr_1fr] items-start">
        <div>
          <h2 className={H2}>{ar ? "والمزرعة المجاورة؟" : "And the farm next door?"}</h2>
          <p className="mt-3 text-[18px] leading-relaxed">
            {ar
              ? "إذا كانت هناك مزرعة قريبة من المسجد، تصبح جهة إضافية في الدور. المسجد يسقي أشجاره أولاً، ثم يشارك جاره."
              : "If a farm is close to the mosque, it becomes one more side in the turns. The mosque waters its own trees first, then shares with its neighbour."}
          </p>
          <ul className="mt-4 space-y-2 text-[17px] list-disc ps-5">
            {(ar
              ? ["قريبة (بضع مئات من الأمتار) ولا يقطع الأنبوب شارعاً.", "الماء يذهب للفسائل الصغيرة أو أشجار الظل في المزرعة، حيث يُحدث فرقاً أكبر.", "أخفض من المسجد حتى يعمل بالجاذبية، أو بمضخة صغيرة."]
              : ["Close by (a few hundred metres) and the pipe needs no road crossing.", "The water goes to the farm’s young palms or shade trees, where it makes the biggest difference.", "Lower than the mosque so gravity works, or a small pump."]
            ).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-[18px] bg-saffron/15 p-6">
          <p className="font-display text-[24px] text-indigo">{ar ? "بصراحة، كم يساعد؟" : "Honestly, how much does it help?"}</p>
          <p className="mt-2 text-[17px] leading-relaxed">
            {ar
              ? `مسجد مزدحم (${lo.toLocaleString("en-US")}–${hi.toLocaleString("en-US")} لتر يومياً) يكفي حوالي ${Math.round(lo / YOUNG_PALM)}–${Math.round(hi / YOUNG_PALM)} فسيلة صغيرة، لكن فقط ${Math.floor(lo / GROWN_PALM[1])}–${Math.floor(hi / GROWN_PALM[0])} نخلة كبيرة في ذروة الصيف. لمزرعة كبيرة هذه إضافة صغيرة، ولفسائلها الجديدة فرق حقيقي.`
              : `A busy mosque (${lo.toLocaleString("en-US")}–${hi.toLocaleString("en-US")} L a day) is enough for about ${Math.round(lo / YOUNG_PALM)}–${Math.round(hi / YOUNG_PALM)} young palms, but only ${Math.floor(lo / GROWN_PALM[1])}–${Math.floor(hi / GROWN_PALM[0])} grown palms at the summer peak. For a big farm that is a small top-up; for its new young palms it is a real difference.`}
          </p>
          <p className="mt-2 text-[13px] text-ink/75">{ar ? "الفسيلة الصغيرة: 51 لتراً يومياً (الحميد وقاسم 2005). النخلة الكبيرة: 130–190 لتراً يومياً في الصيف (إيكبا)." : "Young palm: 51 L a day (Al-Humaid & Kassem 2005). Grown palm: 130–190 L a day in summer (ICBA)."}</p>
        </div>
      </section>

      {/* 7. join */}
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-12 flex flex-wrap items-center justify-between gap-6">
          <div className="flex-1 min-w-[280px]">
            <h2 className={H2}>{ar ? "أول مسجد في الظفرة" : "The first mosque in Al Dhafra"}</h2>
            <p className="mt-2 text-[18px] max-w-2xl">
              {ar
                ? "نبدأ بقياس ماء الوضوء في مسجد واحد لمدة ساعة، بموافقة الأوقاف. ثم تجربة صغيرة على جهة واحدة."
                : "We start by measuring the wudu water at one mosque for one hour, with Awqaf’s approval. Then a small trial on one side."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/join" className="press inline-flex items-center min-h-[52px] px-6 rounded-full bg-indigo text-cream font-bold text-[17px]">
              {ar ? "انضم للتجربة" : "Join the pilot"}
            </Link>
            <Link href="/mosque" className="press inline-flex items-center min-h-[52px] px-5 rounded-full border-2 border-indigo/30 text-indigo font-semibold text-[16px]">
              {ar ? "هل هو نظيف؟ هل هو جائز؟" : "Is it clean? Is it allowed?"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
