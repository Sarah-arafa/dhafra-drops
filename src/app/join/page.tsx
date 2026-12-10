"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { ROLES } from "@/lib/joinRoles";

export default function Join() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="mx-auto max-w-xl px-5 py-10 space-y-5">
      <h1 className="font-display text-[38px] leading-tight text-indigo">{ar ? "انضم لتجربة قطرات الظفرة" : "Join the Dhafra Drops pilot"}</h1>
      <ul className="flex flex-wrap gap-2 text-[15px] font-semibold">
        {(ar ? ["مجاناً", "بدون عقد", "لا نشارك أرقامك مع أي جهة", "توقّف متى شئت"] : ["Free", "No contract", "Your numbers are never shared", "Stop anytime"]).map((x) => (
          <li key={x} className="rounded-full bg-palm/15 text-palm px-3 py-1">
            ✓ {x}
          </li>
        ))}
      </ul>
      <p className="text-[17px]">{ar ? "اختر ما يناسبك. دقيقتان فقط، وتنتهي برسالة واتساب." : "Pick what fits you. Two minutes, ending with one WhatsApp message."}</p>
      <div className="grid gap-3">
        {ROLES.map((r) => (
          <Link key={r.id} href={`/join/${r.id}`} className={`press flex items-center gap-4 rounded-[16px] p-5 ${r.tone}`}>
            <span className="flex-1">
              <span className="font-display text-[24px] leading-tight block">{r[lang][0]}</span>
              <span className="text-[16px] leading-snug mt-1 block opacity-90">{r[lang][1]}</span>
            </span>
            <span aria-hidden className="text-2xl rtl:rotate-180">
              →
            </span>
          </Link>
        ))}
      </div>
      <Link href="/partners" className="inline-flex items-center min-h-11 underline underline-offset-4 font-semibold text-turq-text">
        {ar ? "ماذا يعني هذا لي؟ كل التفاصيل في صفحة واحدة" : "What does it mean for me? Everything on one page"}
      </Link>
    </div>
  );
}
