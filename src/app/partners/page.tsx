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
        ["ما هو؟", "ماء الوضوء يذهب للمجاري كل يوم. نقترح أن يسقي فسائل نخيل وأشجار غاف حول المسجد بدلاً من ذلك: صندوق مصفاة، ومحبس يوزّع الماء على جهات المسجد بالدور، وأنبوب مثقّب مدفون تحت الأشجار."],
        ["الخطوة الأولى", "قياس فقط: سطل وعدّاد على تصريف الوضوء لمدة ساعة بعد صلاة الظهر، وعدّ المصلين. لا تعديل على الأنابيب."],
        ["الأوقاف", "المساجد تحت إشراف الهيئة العامة للشؤون الإسلامية والأوقاف والزكاة. لا يبدأ شيء في أي مسجد قبل موافقتها."],
        ["كم يكلّف المسجد؟", "لا شيء. نحضر السطل والعدّاد بأنفسنا."],
        ["ماذا يلتزم به المسجد لاحقاً؟", "إذا جرّبنا جهة واحدة: تفريغ صندوق المصفاة مرة في الأسبوع. وفي النسخة بدون تقنية: تحويل المحبس مرة في اليوم."],
        ["هل هو نظيف وجائز؟", "ماء الوضوء من أنظف المياه الرمادية، وبدون ماء المراحيض. ويبقى تحت الأرض. وهو طاهر (لكن لا يُتوضأ به مرة أخرى) عند جمهور العلماء، وفي استبيان لـ 388 من سكان الرياض أيّد حوالي 90٪ استخدامه للري."],
        ["المزرعة المجاورة", "إذا كانت مزرعة ملاصقة للمسجد، يمكن أن تأخذ حصة لفسائلها الصغيرة، كجهة إضافية في الدور."],
        ["الخصوصية", "لا نصوّر أشخاصاً أبداً. لا يُذكر اسم المسجد أو المزرعة علناً بدون إذن. تستطيع طلب حذف كل شيء."],
        ["كيف أتوقف؟", "أرسل «أوقف» على واتساب. هذا كل شيء."],
        ["من يدير المشروع؟", BUILDER.ar],
      ]
    : [
        ["What is it?", "Wudu water goes down the drain every day. The idea: let it water young palms and Ghaf trees around the mosque instead, with a trap box, a valve that sends water to each side of the mosque in turn, and a buried pipe with holes under the trees."],
        ["The first step", "Measuring only: a bucket and a meter on the wudu drain for one hour after Dhuhr, counting the worshippers. No changes to any pipes."],
        ["Awqaf", "Mosques are run by the General Authority of Islamic Affairs, Endowments and Zakat. Nothing starts at any mosque before Awqaf approves."],
        ["What does it cost the mosque?", "Nothing. I bring the bucket and the meter."],
        ["What would the mosque do later?", "If one side is trialled: empty the trap box once a week. In the no-tech version, also turn the valve once a day."],
        ["Is it clean, and is it allowed?", "Wudu water is one of the cleanest kinds of greywater, with no toilet water, and it stays underground. It is pure (tahir), though not usable for another wudu, in the majority scholarly view, and in a 2026 survey of 388 Riyadh residents about 90% supported using it for irrigation."],
        ["The farm next door", "If a farm is right next to the mosque, it can take a share for its young palms, as one more side in the turns."],
        ["Privacy", "I never film or photograph people without their permission. The mosque or farm is never named publicly without permission. You can ask for everything to be deleted."],
        ["How do I stop?", "Send “STOP” on WhatsApp. That’s it."],
        ["Who runs it?", BUILDER.en],
      ];
  const ask = waLink(ar ? "السلام عليكم، عندي سؤال عن قطرات الظفرة." : "Hello, I have a question about Dhafra Drops.");
  return (
    <div className="mx-auto max-w-xl px-5 py-10 space-y-5">
      <h1 className="font-display text-[36px] leading-tight text-indigo">{ar ? "قطرات الظفرة للمساجد" : "Dhafra Drops for mosques"}</h1>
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
      <Link href="/#how" className="inline-flex items-center min-h-11 underline underline-offset-4 text-turq-text">
        {ar ? "شاهد كيف يعمل، بالرسم والأرقام" : "See how it works, with the drawing and numbers"}
      </Link>
    </div>
  );
}
