"use client";

import Link from "next/link";
import { AcFull } from "@/components/AcStory";
import { Yihlah } from "@/components/Plan";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export default function AcPage() {
  const { lang, t } = useLang();
  const s = useStore();
  const litres = s.drops.reduce((a, d) => a + d.litres, 0);
  const days = new Set(s.drops.map((d) => d.date)).size;
  const ar = lang === "ar";
  return (
    <>
      <section className="bg-indigo text-cream">
        <div className="mx-auto max-w-5xl px-5 py-12 grid gap-8 md:grid-cols-[1fr_auto] items-center">
          <div>
            <h1 className="font-display text-[44px] sm:text-[54px] leading-[1.05]">{ar ? "ماء المكيّفات للفسائل الصغيرة" : "AC water for young palms"}</h1>
            <p className="mt-4 text-[20px] leading-relaxed text-cream/90">
              {ar ? "ماء نظيف يذهب للمجاري كل يوم. نلتقطه، ونسقي به الفسائل، ونقيس كل لتر." : "Clean water goes down the drain every day. We catch it, water young palms with it, and measure every litre."}
            </p>
          </div>
          <div className="bg-cream rounded-[18px] p-5 w-44 mx-auto">
            <Yihlah fill={Math.min(1, litres / 40)} className="w-full h-auto" />
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-5 py-12">
        <AcFull lang={lang} litres={litres} days={days} />
        <Link href="/" className="inline-flex items-center min-h-11 mt-8 underline text-turq-text">
          {t("back")}
        </Link>
      </div>
    </>
  );
}
