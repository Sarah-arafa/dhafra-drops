"use client";

import { use, useState } from "react";
import Link from "next/link";
import { WHATSAPP, waLink } from "@/lib/contact";
import { useLang } from "@/lib/i18n";
import { ROLES } from "@/lib/joinRoles";

type Field = { key: string; en: string; ar: string; options?: { en: string; ar: string }[]; placeholder?: { en: string; ar: string }; required?: boolean };

// No farm names, no phone numbers: the area and a few answers are enough to start.
const FIELDS: Record<string, Field[]> = {
  farm: [
    { key: "area", en: "Area", ar: "المنطقة", options: [{ en: "Liwa", ar: "ليوا" }, { en: "Madinat Zayed", ar: "مدينة زايد" }, { en: "Ghayathi", ar: "غياثي" }, { en: "Other", ar: "أخرى" }], required: true },
    { key: "palms", en: "About how many palms?", ar: "كم نخلة تقريباً؟", options: [{ en: "under 100", ar: "أقل من 100" }, { en: "100–500", ar: "100–500" }, { en: "over 500", ar: "أكثر من 500" }] },
    { key: "meter", en: "Does the well have a water meter?", ar: "هل على البئر عدّاد ماء؟", options: [{ en: "Yes", ar: "نعم" }, { en: "No", ar: "لا" }, { en: "Not sure", ar: "لست متأكداً" }], required: true },
    { key: "who", en: "Who will send the photo?", ar: "من سيرسل الصورة؟", options: [{ en: "Me", ar: "أنا" }, { en: "My worker", ar: "العامل" }] },
  ],
  ac: [
    { key: "place", en: "Type of place", ar: "نوع المكان", options: [{ en: "Mosque (we ask Awqaf first)", ar: "مسجد (نطلب إذن الأوقاف أولاً)" }, { en: "Majlis", ar: "مجلس" }, { en: "Café / restaurant", ar: "مقهى / مطعم" }, { en: "Hotel", ar: "فندق" }, { en: "Farmhouse", ar: "بيت مزرعة" }, { en: "Other", ar: "أخرى" }], required: true },
    { key: "area", en: "Area", ar: "المنطقة", placeholder: { en: "e.g. Mirfa, Madinat Zayed", ar: "مثلاً المرفأ، مدينة زايد" }, required: true },
    { key: "day", en: "Best day and time for one hour", ar: "أنسب يوم ووقت لمدة ساعة", placeholder: { en: "e.g. Sunday 12–1", ar: "مثلاً الأحد 12–1" } },
  ],
  nursery: [
    { key: "name", en: "Nursery name", ar: "اسم المشتل", required: true },
    { key: "area", en: "Area", ar: "المنطقة", required: true },
    { key: "palms", en: "Do you sell young palms?", ar: "هل تبيعون فسائل نخيل؟", options: [{ en: "Yes", ar: "نعم" }, { en: "No", ar: "لا" }] },
  ],
};

const COMMIT: Record<string, { en: string; ar: string; label: { en: string; ar: string } }> = {
  farm: {
    label: { en: "Date farm", ar: "مزرعة نخيل" },
    en: "I agree that my farm sends one photo of its water meter each week for two weeks. The farm’s name and my number are never published; the farm appears only as a code. I can stop and ask for deletion anytime.",
    ar: "أوافق أن ترسل مزرعتي صورة عدّاد الماء مرة في الأسبوع لمدة أسبوعين. اسم المزرعة ورقمي لا يُنشران أبداً، وتظهر المزرعة برمز فقط. أستطيع التوقف وطلب الحذف في أي وقت.",
  },
  farmNoMeter: {
    label: { en: "Date farm (no meter)", ar: "مزرعة نخيل (بدون عدّاد)" },
    en: "Our well has no water meter. We are happy to talk about the AC water test or other ways to take part. Non-binding.",
    ar: "البئر بدون عدّاد ماء. نرحّب بالحديث عن اختبار ماء المكيّف أو طرق أخرى للمشاركة. غير ملزم.",
  },
  ac: {
    label: { en: "Mosque / AC water test", ar: "اختبار ماء المسجد / المكيّف" },
    en: "We agree to a one-hour measurement of the water from one wudu-area or AC drain. Only the bucket is photographed, never people. The place is not named publicly without our permission. For a mosque, nothing happens until Awqaf approves.",
    ar: "نوافق على قياس ماء تصريف مكان الوضوء أو المكيّف لمدة ساعة. يُصوَّر السطل فقط وليس الأشخاص. لا يُذكر اسم المكان علناً بدون إذننا. وللمسجد لا يبدأ شيء قبل موافقة الأوقاف.",
  },
  nursery: {
    label: { en: "Nursery", ar: "مشتل" },
    en: "We agree in principle (non-binding) to show a clay-pot (yihlah) kit next to our young palms for one week. We can stop anytime.",
    ar: "نوافق مبدئياً (غير ملزم) على عرض طقم اليحلة بجانب الفسائل لمدة أسبوع. يمكننا التوقف في أي وقت.",
  },
};

export default function JoinRole({ params }: { params: Promise<{ role: string }> }) {
  const { role } = use(params);
  const { lang } = useLang();
  const ar = lang === "ar";
  const meta = ROLES.find((r) => r.id === role);
  const fields = FIELDS[role];
  const [v, setV] = useState<Record<string, string>>({});
  const [ok, setOk] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!meta || !fields) return <p className="py-16 text-center">{ar ? "الصفحة غير موجودة." : "Page not found."}</p>;
  const noMeter = role === "farm" && (v.meter ?? "").startsWith("No");
  const c = noMeter ? COMMIT.farmNoMeter : COMMIT[role];
  const ready = ok && fields.every((f) => !f.required || (v[f.key] ?? "").trim());
  const lines = fields.filter((f) => (v[f.key] ?? "").trim()).map((f) => `${f.en} / ${f.ar}: ${v[f.key]}`);
  const message = [`Dhafra Drops pilot — ${c.label.en} / تجربة قطرات الظفرة — ${c.label.ar}`, "", ...lines, "", c.ar, c.en].join("\n");
  const href = waLink(message);
  const input = "w-full min-h-12 rounded-[12px] border-2 border-indigo/20 bg-white px-3 text-[17px]";

  return (
    <div className="mx-auto max-w-xl px-5 py-8 space-y-5">
      <Link href="/join" className="inline-flex items-center min-h-11 text-[15px] underline underline-offset-4">
        {ar ? "→ رجوع" : "← Back"}
      </Link>
      <h1 className="font-display text-[34px] leading-tight text-indigo">{meta[lang][0]}</h1>
      <p className="text-[17px]">{meta[lang][1]}</p>
      {!sent ? (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ready) return;
            if (href) window.open(href, "_blank", "noopener");
            setSent(true);
          }}
        >
          {fields.map((f) => (
            <fieldset key={f.key}>
              <legend className="font-semibold text-[16px] mb-1">
                {f[lang]} {f.required && <span className="text-madder">*</span>}
              </legend>
              {f.options ? (
                <div className="flex flex-wrap gap-2">
                  {f.options.map((o) => (
                    <button
                      type="button"
                      key={o.en}
                      onClick={() => setV({ ...v, [f.key]: `${o.en} / ${o.ar}` })}
                      className={`press min-h-12 px-4 rounded-full border-2 text-[16px] font-semibold ${v[f.key] === `${o.en} / ${o.ar}` ? "bg-indigo text-cream border-indigo" : "border-indigo/25"}`}
                    >
                      {o[lang]}
                    </button>
                  ))}
                </div>
              ) : (
                <input value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} placeholder={f.placeholder?.[lang]} maxLength={60} className={input} />
              )}
            </fieldset>
          ))}
          {noMeter && (
            <p className="rounded-[12px] bg-saffron/20 p-3 text-[16px]">
              {ar ? "لا بأس! سنتواصل معك لنرى إن كان اختبار ماء المكيّف أنسب لمزرعتك." : "No problem! We’ll talk about whether the AC water test suits your farm better."}
            </p>
          )}
          <div className="rounded-[16px] bg-mist p-4">
            <p className="font-semibold">{ar ? "ما توافق عليه:" : "What you agree to:"}</p>
            <p className="mt-1 text-[16px] leading-relaxed">{c[lang]}</p>
            {role === "ac" && <p className="mt-2 text-[15px] font-semibold text-palm">{ar ? "نحضر السطل والمكيال بأنفسنا. لا تكلفة عليك." : "We bring the bucket and measuring jug. No cost to you."}</p>}
          </div>
          <label className="flex items-start gap-3 text-[16px]">
            <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-1 h-6 w-6 accent-[#1B2559]" />
            <span>
              {ar
                ? "أوافق على إرسال هذه المعلومات لمشروع قطرات الظفرة عبر واتساب. تبقى في هاتف المشروع فقط، ولا تُنشر ولا تُشارك مع أي جهة، وتُحذف عند الطلب."
                : "I agree to send these details to the Dhafra Drops project on WhatsApp. They stay on the project’s phone only, are never published or shared with anyone, and are deleted on request."}
            </span>
          </label>
          <button disabled={!ready} className="press w-full min-h-14 rounded-full bg-palm text-cream font-bold text-[18px] disabled:opacity-40">
            {WHATSAPP ? (ar ? "تأكيد عبر واتساب" : "Confirm on WhatsApp") : ar ? "تجهيز الرسالة" : "Prepare my message"}
          </button>
          <p className="text-[13px] text-ink/70">{ar ? "لا يوجد تسجيل ولا كلمة مرور. لا شيء يُحفظ في هذا الموقع." : "No sign-up, no password. Nothing is stored on this website."}</p>
        </form>
      ) : (
        <section className="space-y-4">
          <div className="rounded-[16px] bg-palm/10 p-4">
            <p className="font-display text-[26px] text-indigo">{ar ? "شكراً!" : "Thank you!"}</p>
            <p className="text-[16px] mt-1">
              {WHATSAPP
                ? ar
                  ? "اضغط «إرسال» في واتساب. سنرد عليك ونرتّب موعداً."
                  : "Press send in WhatsApp. You’ll get a reply to arrange a day."
                : ar
                  ? "انسخ الرسالة والصقها في محادثة واتساب التي وصلك منها هذا الرابط."
                  : "Copy the message and paste it into the WhatsApp chat this link came from."}
            </p>
          </div>
          {!WHATSAPP && (
            <div className="space-y-2">
              <pre dir="auto" className="font-sans whitespace-pre-wrap rounded-[12px] border border-indigo/20 bg-white p-3 text-[14px]">{message}</pre>
              <button onClick={() => navigator.clipboard?.writeText(message).then(() => setCopied(true))} className="press min-h-12 px-5 rounded-full border-2 border-indigo/30 font-semibold">
                {copied ? (ar ? "تم النسخ ✓" : "Copied ✓") : ar ? "انسخ الرسالة" : "Copy message"}
              </button>
            </div>
          )}
          <Link href={role === "farm" && !noMeter ? `/l?f=demo-farm-1&demo=1` : "/mosque"} className="press flex items-center justify-center min-h-14 rounded-full bg-saffron text-indigo font-bold text-[17px]">
            {role === "farm" && !noMeter
              ? ar
                ? "شاهد شكل البطاقة التي ستصلك"
                : "See the card you’ll receive"
              : role === "nursery"
                ? ar
                  ? "شاهد فكرة اليحلة بجانب الفسيلة"
                  : "See the clay-pot idea next to a young palm"
                : ar
                  ? "كيف يعمل ماء المسجد"
                  : "How mosque water works"}
          </Link>
          {href && (
            <a href={href} target="_blank" rel="noopener" className="inline-flex items-center min-h-11 underline underline-offset-4">
              {ar ? "لم يُفتح واتساب؟ اضغط هنا" : "WhatsApp didn’t open? Tap here"}
            </a>
          )}
        </section>
      )}
    </div>
  );
}
