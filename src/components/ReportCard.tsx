"use client";

import { useRef, useState } from "react";
import { getFontEmbedCSS, toBlob } from "html-to-image";
import { Plot, TankerRow, TIER_TEXT, tankerWords, tierFor } from "./Plan";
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

/** The card itself at its true 540×675 size. `still` = no animation (used for the export copy). */
function CardBody({ code, weekEnding, usedM3, baseM3, pct, meter, ownerName, still = false }: CardProps & { still?: boolean }) {
  const savedM3 = baseM3 - usedM3;
  const tier = tierFor(pct);
  const farm = ownerName && /[\u0600-\u06FF]/.test(ownerName) ? `مزرعة ${ownerName}` : farmName("ar", code).replace("مزرعة ", "مزرعة رقم ");
  const headline =
    savedM3 > 0.5
      ? `وفّرت مزرعتك هالأسبوع ${thousandLitres("ar", savedM3)}، تقريباً ${tankerWords(savedM3, "ar")}`
      : savedM3 < -0.5
        ? `استهلكت المزرعة هالأسبوع ${thousandLitres("ar", -savedM3)} زيادة عن المعتاد`
        : "استهلاك المزرعة هالأسبوع قريب من المعتاد";
  return (
    <div dir="rtl" lang="ar" className="plan relative w-[540px] h-[675px] bg-sabkha text-ink p-9 flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[24px] font-semibold leading-tight">{farm}</p>
          <p className="text-[16px] text-ink/80 mt-1">الأسبوع المنتهي في {shortDate("ar", weekEnding)}</p>
        </div>
        <p className="text-[16px] font-semibold text-ink/80">قطرات الظفرة</p>
      </div>
      <p className="mt-7 text-[36px] leading-[1.25] font-semibold">{headline}</p>
      <p className={`mt-3 text-[28px] font-semibold ${tier === "great" || tier === "good" ? "text-palm" : "text-ink/85"}`}>
        {TIER_TEXT[tier].ar}
        {tier === "great" ? " · ما شاء الله" : tier === "good" ? " · أحسنتم" : ""}
      </p>
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 items-center">
        <span className="text-[17px] text-ink/80">المعتاد</span>
        <TankerRow m3={baseM3} ghost max={9} label="المعتاد" still={still} />
        <span className="text-[17px] text-ink/80">هالأسبوع</span>
        <TankerRow m3={usedM3} max={9} label="هذا الأسبوع" still={still} />
      </div>
      <div className="mt-auto flex items-end justify-between gap-5">
        <div className="text-[16px] text-ink/85 leading-relaxed">
          <p>التانكر = 10 آلاف لتر</p>
          <p>
            المعتاد {thousandLitres("ar", baseM3)} · هالأسبوع {thousandLitres("ar", usedM3)}
          </p>
          {meter !== undefined && (
            <p>
              قراءة العدّاد <span dir="ltr" className="font-meter text-[22px]">{meter}</span>
            </p>
          )}
          <p className="mt-2 font-semibold text-water-deep">كل قطرة نوفّرها تحافظ على ماي الطوي حلو</p>
        </div>
        <Plot saved={-pct} className="w-[200px] h-auto shrink-0" decorative still={still} />
      </div>
    </div>
  );
}

export function ReportCard(props: CardProps) {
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
      const opts = { width: 540, height: 675, canvasWidth: 1080, canvasHeight: 1350, pixelRatio: 1, fontEmbedCSS: fontCss.current, backgroundColor: "#EDE6D6" };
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
          <CardBody {...props} />
        </div>
      </div>
      {/* motion-free copy at true size, off-screen, used for the PNG */}
      <div aria-hidden className="fixed -left-[9999px] top-0 pointer-events-none">
        <div ref={exportRef}>
          <CardBody {...props} still />
        </div>
      </div>
      <button onClick={share} disabled={busy} className="press inline-flex items-center gap-2 min-h-11 px-4 rounded-doc bg-palm text-sabkha font-medium disabled:opacity-50">
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden>
          <path d="M10 2v11m0 0l-4-4m4 4l4-4M3 17h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {busy ? "Preparing…" : "Share or save card (PNG)"}
      </button>
    </div>
  );
}
