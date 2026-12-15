"use client";

import Link from "next/link";
import { MosqueStory } from "@/components/MosqueStory";
import { MosqueWaterHero } from "@/components/drops/MosqueWaterHero";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export default function MosquePage() {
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
            <h1 className="font-display text-[44px] sm:text-[56px] leading-[1.03]">{ar ? "ماء مجاني من المسجد" : "Free water at the mosque"}</h1>
            <p className="mt-4 text-[20px] leading-relaxed text-cream/90">
              {ar
                ? "ماء الوضوء وماء المكيّفات يذهبان للمجاري كل يوم. نجمعهما، ونسقي بهما الفسائل وأشجار الغاف قرب المسجد، ونقيس كل لتر."
                : "Wudu water and AC drip go down the drain every day. We collect both, water young palms and Ghaf trees beside the mosque, and measure every litre."}
            </p>
            <p className="mt-4 text-[16px] text-cream/80">{ar ? "اضغط على أي جزء في الرسم لتعرف ما هو. حرّك الشريطين لترى كم فسيلة تُسقى." : "Tap any part of the drawing to see what it is. Move the sliders to see how many palms it waters."}</p>
          </div>
          <div className="order-first lg:order-none">
            <MosqueWaterHero lang={lang} />
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-5 py-12">
        <MosqueStory lang={lang} litres={litres} days={days} />
        <Link href="/" className="inline-flex items-center min-h-11 mt-8 underline text-turq-text">
          {t("back")}
        </Link>
      </div>
    </>
  );
}
