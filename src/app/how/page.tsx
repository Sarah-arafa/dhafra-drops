"use client";

import Link from "next/link";
import { SlopeChart } from "@/components/Plan";
import { pct, summarise } from "@/lib/calc";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";

// For judges: why we can say the reports (not the weather) cut water use.
export default function How() {
  const { lang } = useLang();
  const s = useStore();
  const group = (g: "report" | "comparison") =>
    s.farms
      .filter((f) => f.group === g)
      .map((f) => ({ id: f.id, pct: summarise(f, s.readings).last4wPct }))
      .filter((x): x is { id: string; pct: number } => x.pct !== undefined);
  const report = group("report");
  const comparison = group("comparison");
  const avg = (xs: { pct: number }[]) => (xs.length ? xs.reduce((a, b) => a + b.pct, 0) / xs.length : undefined);
  const r = avg(report);
  const c = avg(comparison);
  const enough = report.length >= 3 && comparison.length >= 3;
  const exampleOnly = s.farms.every((f) => f.demo);
  const ar = lang === "ar";

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 space-y-10">
      <h1 className="font-display text-[42px] text-indigo leading-tight">{ar ? "كيف نعرف أنها تنجح" : "How we know it works"}</h1>
      <ol className="space-y-6 text-[19px] leading-relaxed">
        <li>
          <b>{ar ? "١. كل مزرعة تُقارن بنفسها." : "1. Each farm is compared with itself."}</b>{" "}
          {ar
            ? "أول 3 أسابيع من صور العدّاد تحدّد الأسبوع المعتاد للمزرعة. بعدها نقارن كل أسبوع به."
            : "The first 3 weeks of meter photos set the farm’s normal week. After that, every week is compared with it."}
        </li>
        <li>
          <b>{ar ? "٢. بعض المزارع لا تصلها البطاقة." : "2. Some farms don’t get the card."}</b>{" "}
          {ar
            ? "ترسل صور العدّاد مثل غيرها لكن بدون بطاقات. الطقس والموسم يؤثّران على الجميع، فالفرق بين المجموعتين هو أثر البطاقة."
            : "They send meter photos like everyone else, but get no cards. Weather and season affect everyone, so the difference between the two groups is what the card did."}
        </li>
        <li>
          <b>{ar ? "٣. نقيس بالصور، لا بالكلام." : "3. We measure from photos, not from what people say."}</b>{" "}
          {ar ? "مع المزارع الحقيقية، كل رقم يأتي من صورة عدّاد مؤرّخة. المزارع النموذجية هنا بدون صور." : "With real farms, every number comes from a dated meter photo. The example farms shown here have none."}
        </li>
      </ol>

      <section className="rounded-[18px] bg-mist p-5">
        <p className="font-semibold text-[18px] mb-2">
          {ar ? "مزارع مع البطاقة مقابل مزارع بدون بطاقة (آخر 4 أسابيع)" : "Farms with the card vs farms without (last 4 weeks)"}
        </p>
        <div dir="ltr">
          <SlopeChart report={report} comparison={comparison} />
        </div>
        <p className="text-[17px] mt-2">
          {ar ? "مع البطاقة" : "With the card"}: <b dir="ltr">{r !== undefined ? pct(r) : "—"}</b> · {ar ? "بدون بطاقة" : "Without"}: <b dir="ltr">{c !== undefined ? pct(c) : "—"}</b>
        </p>
        {exampleOnly && <p className="mt-2 text-[15px] text-madder font-semibold">{ar ? "أرقام توضيحية حتى تنضم مزارع حقيقية" : "Example numbers until real farms join"}</p>}
      </section>

      <p className="text-[17px] leading-relaxed border-s-4 border-saffron ps-4">
        {enough
          ? ar
            ? "العيّنة صغيرة، فالنتيجة تُظهر الاتجاه وليست إثباتاً إحصائياً."
            : "The sample is small, so this shows a direction, not statistical proof."
          : ar
            ? `مبكر جداً للحكم: نحتاج 3 مزارع على الأقل في كل مجموعة. هدف واقعي من الأبحاث: حوالي 4٪ (رسائل مقارنة استهلاك المياه لأكثر من 3,000 مزارع في كولورادو وكانساس).`
            : "Too early to tell: we need at least 3 farms in each group. A realistic target from research is about 4% (letters comparing groundwater use with 3,000+ irrigators in Colorado and Kansas)."}
      </p>
      <nav className="flex flex-wrap gap-3 pt-2" aria-label={ar ? "التالي" : "Next"}>
        {(
          [
            ["/l?f=demo-farm-1&demo=1", ar ? "شاهد أسبوع مزرعة نموذجية" : "See an example farm’s week", true],
            ["/mosque", ar ? "ماء مجاني من المسجد" : "Free water at the mosque", false],
            ["/", ar ? "العودة للقصة" : "Back to the story", false],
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
