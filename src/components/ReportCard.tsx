"use client";

import { useRef, useState } from "react";
import { getFontEmbedCSS, toBlob } from "html-to-image";
import { TIER_TEXT, tankerWords, tierFor } from "./Plan";
import { SaduBand, WeekSeal } from "./Motifs";
import { farmName, shortDate, thousandLitres } from "@/lib/tips";

/**
 * The weekly owner report as an IMAGE for WhatsApp: Arabic first, big number, tanker row,
 * an approval word, the farm's own plot. Pictures + words beat either alone for older and
 * low-literacy readers, so it is always sent with a one-line text caption too.
 * Exported at 1080×1350 (portrait, readable without zooming).
 */
type CardProps = {
  code: string;
  weekEnding: string;
  usedM3: number;
  baseM3: number;
  pct: number;
  meter?: number;
  ownerName?: string;
};

/** The card itself at its true 540×675 size, in the page's language. `still` = no animation (export copy). */
function CardBody({ code, weekEnding, usedM3, baseM3, pct, ownerName, still = false, lang = "en" }: CardProps & { still?: boolean; lang?: "en" | "ar" }) {
  const ar = lang === "ar";
  const savedM3 = baseM3 - usedM3;
  const tier = tierFor(pct);
  const over = savedM3 < -0.5;
  const farm = ar
    ? ownerName && /[\u0600-\u06FF]/.test(ownerName)
      ? `مزرعة ${ownerName}`
      : farmName("ar", code).replace("مزرعة ", "مزرعة رقم ")
    : ownerName && !/[\u0600-\u06FF]/.test(ownerName) && !/demo/i.test(ownerName)
      ? `${ownerName}’s farm`
      : code;
  const big = Math.round(Math.abs(savedM3));
  const headline = ar
    ? over
      ? "زاد استهلاك المزرعة هالأسبوع"
      : savedM3 > 0.5
        ? `تقريباً ${tankerWords(savedM3, "ar")} من الماء`
        : "استهلاك المزرعة قريب من المعتاد"
    : over
      ? "The farm used more water than usual this week"
      : savedM3 > 0.5
        ? `About ${tankerWords(savedM3, "en")} of water`
        : "About the same as usual this week";
  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="relative w-[540px] h-[675px] bg-indigo text-cream flex flex-col overflow-hidden">
      <SaduBand />
      <div className="flex-1 px-9 pt-7 pb-6 flex flex-col">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-display text-[30px] leading-tight">{farm}</p>
            <p className="text-[17px] text-cream/85 mt-1">{ar ? `الأسبوع المنتهي في ${shortDate("ar", weekEnding)}` : `Week ending ${shortDate("en", weekEnding)}`}</p>
          </div>
          <p className="font-display text-[20px] text-cream/90">{ar ? "قطرات الظفرة" : "Dhafra Drops"}</p>
        </div>
        <div className="mt-5 flex items-center gap-6">
          <WeekSeal
            litres={ar ? thousandLitres("ar", big).replace(" لتر", "") : `${(big * 1000).toLocaleString("en-US")}`}
            label={ar ? (over ? "لتر زيادة" : "لتر وفّرتوها") : over ? "litres extra" : "litres saved"}
            size={210}
            animate={!still}
            over={over}
          />
          <div className="flex-1">
            <p className={`font-display text-[36px] leading-tight ${over ? "text-cream" : "text-saffron"}`}>{TIER_TEXT[tier][lang]}</p>
            <p className="text-[22px] leading-snug mt-2">{headline}</p>
            {!over && savedM3 > 0.5 && <p className="text-[18px] text-cream/85 mt-1">{ar ? "ما شاء الله، أحسنتم" : "Well done!"}</p>}
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-[10px] border-2 border-dashed border-cream/50 py-3">
            <p className="text-[16px] text-cream/85">{ar ? "المعتاد" : "Normal week"}</p>
            <p className="font-display text-[30px] leading-none mt-1">{thousandLitres(lang, baseM3)}</p>
          </div>
          <div className={`rounded-[10px] py-3 ${over ? "bg-madder" : "bg-turq text-indigo"}`}>
            <p className="text-[16px] opacity-90">{ar ? "هالأسبوع" : "This week"}</p>
            <p className="font-display text-[30px] leading-none mt-1">{thousandLitres(lang, usedM3)}</p>
          </div>
        </div>
        {/* this week as a share of the normal week */}
        <div className="mt-6">
          <div className="relative h-5 rounded-full bg-cream/15 overflow-hidden" dir="ltr">
            <div className={`absolute inset-y-0 left-0 rounded-full ${over ? "bg-madder" : "bg-turq"}`} style={{ width: `${Math.min(100, (usedM3 / baseM3) * 100)}%` }} />
          </div>
          <p className="mt-2 text-[17px] text-cream/90">
            {ar ? `هالأسبوع = ${Math.round((usedM3 / baseM3) * 100)}٪ من الأسبوع المعتاد` : `This week = ${Math.round((usedM3 / baseM3) * 100)}% of a normal week`}
          </p>
        </div>
        <p className="mt-auto flex items-center gap-2 text-[19px] font-semibold text-turq-light">
          <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden>
            <path d="M12 22 C11.5 17 12.5 13 12 9" stroke="#C9A35A" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M12 9 c-3 -2 -6 -2 -8 0 M12 9 c3 -2 6 -2 8 0 M12 9 c-1 -3 0 -5 2 -7 M12 9 c-3 0 -5 2 -6 4 M12 9 c3 0 5 2 6 4" stroke="#BDEDEC" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>
          {ar ? "كل قطرة نوفّرها تحافظ على ماي الطوي حلو" : "Every drop saved keeps the well water sweet"}
        </p>
        <p className="text-[14px] text-cream/75 mt-1">{ar ? "التانكر = 10 آلاف لتر · صوّروا العدّاد كل أسبوع في نفس اليوم" : "1 tanker = 10,000 litres · photo the meter on the same day each week"}</p>
      </div>
      <SaduBand />
    </div>
  );
}

export function ReportCard({ shareLabel = "Share or save card (PNG)", lang = "en", ...props }: CardProps & { shareLabel?: string; lang?: "en" | "ar" }) {
  const exportRef = useRef<HTMLDivElement>(null);
  const fontCss = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);

  const share = async () => {
    const node = exportRef.current;
    if (!node) return;
    setBusy(true);
    try {
      await document.fonts.ready;
      fontCss.current ??= await getFontEmbedCSS(node);
      const opts = { width: 540, height: 675, canvasWidth: 1080, canvasHeight: 1350, pixelRatio: 1, fontEmbedCSS: fontCss.current, backgroundColor: "#1B2559" };
      // Safari sometimes drops fonts/SVG on the first draw: render twice, keep the second
      await toBlob(node, opts);
      const blob = await toBlob(node, opts);
      if (!blob) return;
      const name = `dhafra-drops-${props.code.replace(/\s+/g, "-").toLowerCase()}-${props.weekEnding}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: "" }).catch(() => {});
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* scaled preview (transform does not change layout metrics) */}
      <div className="relative overflow-hidden rounded-doc shadow-[0_30px_60px_-30px_rgba(42,36,32,.45)] w-[360px] h-[450px] max-w-full">
        <div className="absolute top-0 left-0" style={{ transform: "scale(.6667)", transformOrigin: "top left" }}>
          <CardBody {...props} lang={lang} />
        </div>
      </div>
      {/* motion-free copy at true size, off-screen, used for the PNG */}
      <div aria-hidden className="fixed -left-[9999px] top-0 pointer-events-none">
        <div ref={exportRef}>
          <CardBody {...props} lang={lang} still />
        </div>
      </div>
      <button onClick={share} disabled={busy} className="press inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-indigo text-cream font-semibold disabled:opacity-50">
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden>
          <path d="M10 2v11m0 0l-4-4m4 4l4-4M3 17h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {busy ? "…" : shareLabel}
      </button>
    </div>
  );
}
