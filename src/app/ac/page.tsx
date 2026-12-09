"use client";

import Link from "next/link";
import { AcFull } from "@/components/AcStory";
import { AcToPalmHero } from "@/components/drops/AcToPalmHero";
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
        <div className="mx-auto max-w-6xl px-5 py-10 grid gap-8 lg:grid-cols-[1fr_1.2fr] items-center">
          <div>
            <h1 className="font-display text-[44px] sm:text-[56px] leading-[1.03]">{ar ? "ماء المكيّفات للفسائل الصغيرة" : "AC water for young palms"}</h1>
            <p className="mt-4 text-[20px] leading-relaxed text-cream/90">
              {ar ? "ماء نظيف يذهب للمجاري كل يوم. نلتقطه، ونسقي به الفسائل، ونقيس كل لتر." : "Clean water goes down the drain every day. We catch it, water young palms with it, and measure every litre."}
            </p>
            <p className="mt-4 text-[16px] text-cream/80">{ar ? "اضغط على أي جزء في الرسم لتعرف ما هو. حرّك الشريط لترى كم فسيلة تُسقى." : "Tap any part of the drawing to see what it is. Move the slider to see how many palms it waters."}</p>
          </div>
          <div className="order-first lg:order-none">
            <AcToPalmHero lang={lang} showMosque />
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
