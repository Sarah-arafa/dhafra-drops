"use client";

import { use, useState } from "react";
import Link from "next/link";
import { WHATSAPP, waLink } from "@/lib/contact";
import { useLang } from "@/lib/i18n";
import { ROLES } from "@/lib/joinRoles";

type Field = { key: string; en: string; ar: string; options?: { en: string; ar: string }[]; placeholder?: { en: string; ar: string }; required?: boolean };

// No farm names, no phone numbers: the area and a few answers are enough to start.
const FIELDS: Record<string, Field[]> = {
  mosque: [
    { key: "who", en: "You are", ar: "أنت", options: [{ en: "Imam", ar: "إمام" }, { en: "Muezzin / caretaker", ar: "مؤذن / قائم على المسجد" }, { en: "Worshipper / neighbour", ar: "مصلٍّ / جار" }, { en: "Other", ar: "أخرى" }], required: true },
    { key: "area", en: "Area", ar: "المنطقة", placeholder: { en: "e.g. Madinat Zayed, Liwa, Mirfa", ar: "مثلاً مدينة زايد، ليوا، المرفأ" }, required: true },
    { key: "size", en: "About how many people pray Dhuhr there?", ar: "كم مصلٍّ تقريباً في صلاة الظهر؟", options: [{ en: "under 30", ar: "أقل من 30" }, { en: "30–100", ar: "30–100" }, { en: "over 100", ar: "أكثر من 100" }] },
    { key: "land", en: "Is there open ground around the mosque?", ar: "هل توجد أرض مفتوحة حول المسجد؟", options: [{ en: "Yes", ar: "نعم" }, { en: "A little", ar: "قليلاً" }, { en: "No", ar: "لا" }] },
    { key: "farm", en: "Is there a farm right next to it?", ar: "هل توجد مزرعة ملاصقة له؟", options: [{ en: "Yes", ar: "نعم" }, { en: "No", ar: "لا" }] },
  ],
  farm: [
    { key: "area", en: "Area", ar: "المنطقة", options: [{ en: "Liwa", ar: "ليوا" }, { en: "Madinat Zayed", ar: "مدينة زايد" }, { en: "Ghayathi", ar: "غياثي" }, { en: "Other", ar: "أخرى" }], required: true },
    { key: "distance", en: "How far is the mosque?", ar: "كم يبعد المسجد؟", options: [{ en: "Next door", ar: "ملاصق" }, { en: "Under 300 m", ar: "أقل من 300 متر" }, { en: "Further", ar: "أبعد" }], required: true },
    { key: "road", en: "Is there a road between you?", ar: "هل يوجد شارع بينكم؟", options: [{ en: "No", ar: "لا" }, { en: "Yes", ar: "نعم" }] },
    { key: "young", en: "Do you have young palms or shade trees to water?", ar: "هل عندك فسائل صغيرة أو أشجار ظل للسقي؟", options: [{ en: "Yes", ar: "نعم" }, { en: "No", ar: "لا" }] },
  ],
  nursery: [
    { key: "name", en: "Nursery name", ar: "اسم المشتل", required: true },
    { key: "area", en: "Area", ar: "المنطقة", required: true },
    { key: "plants", en: "What can you supply?", ar: "ماذا تستطيعون توفيره؟", options: [{ en: "Young palms", ar: "فسائل نخيل" }, { en: "Ghaf saplings", ar: "شتلات غاف" }, { en: "Both", ar: "الاثنان" }] },
  ],
};

const COMMIT: Record<string, { en: string; ar: string; label: { en: string; ar: string } }> = {
  mosque: {
    label: { en: "Mosque", ar: "مسجد" },
    en: "We are happy in principle (non-binding) for the wudu water at our mosque to be measured for one hour, once Awqaf approves. Only the bucket and meter are photographed, never people. The mosque is not named publicly without our permission.",
    ar: "نرحّب مبدئياً (غير ملزم) بقياس ماء الوضوء في مسجدنا لمدة ساعة، بعد موافقة الأوقاف. يُصوَّر السطل والعدّاد فقط وليس الأشخاص. لا يُذكر اسم المسجد علناً بدون إذننا.",
  },
  farm: {
    label: { en: "Farm next to a mosque", ar: "مزرعة بجانب مسجد" },
    en: "We are interested in principle (non-binding) in receiving a share of the nearby mosque’s wudu water for our young palms or shade trees, if Awqaf approves. The farm’s name and my number are never published.",
    ar: "نرحّب مبدئياً (غير ملزم) بأخذ حصة من ماء الوضوء في المسجد القريب لفسائلنا أو أشجار الظل، إذا وافقت الأوقاف. اسم المزرعة ورقمي لا يُنشران أبداً.",
  },
  nursery: {
    label: { en: "Nursery", ar: "مشتل" },
    en: "We are interested in principle (non-binding) in supplying young palms or Ghaf saplings for the first pilot mosque. We can stop anytime.",
    ar: "نرحّب مبدئياً (غير ملزم) بتوفير فسائل نخيل أو شتلات غاف لأول مسجد في التجربة. يمكننا التوقف في أي وقت.",
  },
};

// links sent before the mosque became the main idea
const ALIAS: Record<string, string> = { ac: "mosque" };

export default function JoinRole({ params }: { params: Promise<{ role: string }> }) {
  const { role: raw } = use(params);
  const role = ALIAS[raw] ?? raw;
  const { lang } = useLang();
  const ar = lang === "ar";
  const meta = ROLES.find((r) => r.id === role);
  const fields = FIELDS[role];
  const [v, setV] = useState<Record<string, string>>({});
  const [ok, setOk] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!meta || !fields) return (
      <div className="py-16 text-center space-y-3">
        <p className="text-[18px]">{ar ? "لم نجد هذا النوع. اختر من القائمة:" : "That option doesn’t exist. Pick one from the list:"}</p>
        <Link href="/join" className="underline font-semibold">{ar ? "انضم للتجربة" : "Join the pilot"}</Link>
      </div>
    );
  const c = COMMIT[role];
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
          <div className="rounded-[16px] bg-mist p-4">
            <p className="font-semibold">{ar ? "ما توافق عليه:" : "What you agree to:"}</p>
            <p className="mt-1 text-[16px] leading-relaxed">{c[lang]}</p>
            {role === "mosque" && <p className="mt-2 text-[15px] font-semibold text-palm">{ar ? "نحضر السطل والعدّاد بأنفسنا. لا تكلفة على المسجد." : "I bring the bucket and meter. No cost to the mosque."}</p>}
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
          <Link href="/#how" className="press flex items-center justify-center min-h-14 rounded-full bg-saffron text-indigo font-bold text-[17px]">
            {ar ? "كيف يسقي ماء الوضوء الأشجار" : "How wudu water waters trees"}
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
