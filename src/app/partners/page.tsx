"use client";

import Link from "next/link";
import { BUILDER, WHATSAPP, waLink } from "@/lib/contact";
import { useLang } from "@/lib/i18n";

// One page a farm owner can read on a call: what it is, what it costs, what they commit to, how to stop.
export default function Partners() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const rows = ar
    ? [
        ["ما هو؟", "بطاقة بسيطة على واتساب تقارن استهلاك مزرعتك من أسبوع لأسبوع، حتى ترى إن كانت المزرعة تضخ أقل. مع الوقت تصبح المقارنة بأسبوع المزرعة المعتاد."],
        ["كم يكلّف؟", "لا شيء. لا رسوم ولا أجهزة تُشترى."],
        ["ماذا ألتزم به؟", "صورة لعدّاد الماء مرة في الأسبوع لمدة أسبوعين. أنت أو العامل."],
        ["ماذا أستفيد؟", "بطاقة بالعربي، ونصيحة قصيرة للعامل، ومعرفة أدق باستهلاك مزرعتك. بعض المزارع تصلها البطاقات في نهاية الأسبوعين، حتى نعرف إن كانت البطاقة هي السبب أم الطقس."],
        ["الخصوصية", "اسم مزرعتك ورقمك لا يُنشران أبداً. تظهر المزرعة برمز فقط (مثل «مزرعة 03»). لا نشارك أرقامك مع أي جهة حكومية أو شركة. تستطيع طلب حذف كل شيء."],
        ["كيف أتوقف؟", "أرسل «أوقف» على واتساب. هذا كل شيء."],
        ["ماء المسجد والمكيّفات", "إذا عندك مجلس أو بيت مزرعة فيه مكيّفات، نقيس ماء التصريف لمدة ساعة. نحضر السطل والمكيال، ولا نصوّر أشخاصاً. أما المساجد فنعمل فيها فقط بموافقة الأوقاف."],
        ["من يدير المشروع؟", BUILDER.ar],
      ]
    : [
        ["What is it?", "A simple WhatsApp card comparing your farm’s water use week to week, so you can see if the farm is pumping less. Over time it compares with the farm’s own normal week."],
        ["What does it cost?", "Nothing. No fees, no devices to buy."],
        ["What do I commit to?", "One photo of the water meter each week for two weeks. You or your worker."],
        ["What do I get?", "A card in Arabic or English, a short tip for your worker, and a clearer picture of your farm’s water use. Some farms get their cards at the end of the two weeks, so we can tell whether the card or the weather made the difference."],
        ["Privacy", "Your farm’s name and your number are never published. The farm appears only as a code (like “Farm 03”). We never share your numbers with any government body or company. You can ask for everything to be deleted."],
        ["How do I stop?", "Send “STOP” on WhatsApp. That’s it."],
        ["Mosque and AC water", "If your majlis or farmhouse has air conditioners, we measure their drain water for one hour. We bring the bucket and jug, and never photograph people. At mosques we only work with Awqaf’s approval."],
        ["Who runs it?", BUILDER.en],
      ];
  const ask = waLink(ar ? "السلام عليكم، عندي سؤال عن قطرات الظفرة." : "Hello, I have a question about Dhafra Drops.");
  return (
    <div className="mx-auto max-w-xl px-5 py-10 space-y-5">
      <h1 className="font-display text-[36px] leading-tight text-indigo">{ar ? "قطرات الظفرة لأصحاب المزارع" : "Dhafra Drops for farm owners"}</h1>
      <dl className="space-y-3">
        {rows.map(([k, val]) => (
          <div key={k} className="rounded-[16px] bg-mist p-4">
            <dt className="font-display text-[22px] text-indigo">{k}</dt>
            <dd className="mt-1 text-[16px] leading-relaxed">{val}</dd>
          </div>
        ))}
      </dl>
      <Link href="/join" className="press flex items-center justify-center min-h-14 rounded-full bg-saffron text-indigo font-bold text-[18px]">
        {ar ? "انضم للتجربة" : "Join the pilot"}
      </Link>
      {WHATSAPP && ask && (
        <a href={ask} target="_blank" rel="noopener" className="flex items-center justify-center min-h-12 rounded-full border-2 border-indigo/30 font-semibold">
          {ar ? "اسأل على واتساب" : "Ask a question on WhatsApp"}
        </a>
      )}
      <Link href="/l?f=demo-farm-1&demo=1" className="inline-flex items-center min-h-11 underline underline-offset-4 text-turq-text">
        {ar ? "شاهد مثالاً للبطاقة الأسبوعية" : "See an example weekly card"}
      </Link>
    </div>
  );
}
