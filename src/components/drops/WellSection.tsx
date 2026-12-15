"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "motion/react";

// The problem, as a picture: as pumping goes on, the fresh water level falls and salty water rises.
// ILLUSTRATION only: not measured data for any well.
export function WellSection({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const fall = useTransform(scrollYProgress, [0.25, 0.65], [0, 70]);
  const rise = useTransform(scrollYProgress, [0.25, 0.65], [0, -60]);
  const drops = useTransform(scrollYProgress, [0.25, 0.65], [1, 0.35]);

  return (
    <div ref={ref} className="grid gap-8 md:grid-cols-[1.1fr_1fr] items-center">
      <div className="relative">
        <svg viewBox="0 0 600 380" className="w-full h-auto" role="img" aria-label={ar ? "رسم توضيحي: مع الضخ الزائد ينخفض الماء العذب ويرتفع الماء المالح في البئر" : "Illustration: with too much pumping, fresh well water falls and salty water rises"}>
          <defs>
            <clipPath id="ground">
              <rect x="0" y="112" width="600" height="268" />
            </clipPath>
            <pattern id="salt" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill="#A3242B" />
              <circle cx="3" cy="3" r="1.3" fill="#F2C4C6" />
              <circle cx="8" cy="7" r="1" fill="#F2C4C6" />
            </pattern>
          </defs>
          {/* sand above, soil below */}
          <rect x="0" y="0" width="600" height="112" fill="#FFF4DC" />
          <rect x="0" y="112" width="600" height="268" fill="#D9B27A" />
          <g clipPath="url(#ground)">
            <m.rect x="0" y="150" width="600" height="240" fill="#19B3B1" style={{ y: fall }} />
            <m.rect x="0" y="300" width="600" height="160" fill="url(#salt)" style={{ y: rise }} />
          </g>
          {/* dunes + palms */}
          <path d="M0 112 C90 92 160 104 240 100 C330 94 420 108 600 96 L600 112 L0 112Z" fill="#E8C68E" />
          {[90, 150, 470, 530].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 104 C${x - 2} 84 ${x + 2} 68 ${x} 54`} stroke="#7E5530" strokeWidth="6" fill="none" strokeLinecap="round" />
              {["c-16 -10 -30 -8 -40 2", "c16 -10 30 -8 40 2", "c-6 -14 -6 -26 0 -36", "c-14 0 -24 8 -28 18", "c14 0 24 8 28 18"].map((d, k) => (
                <path key={k} d={`M${x} 56 ${d}`} stroke={i % 2 ? "#1F7A4D" : "#2A8A5A"} strokeWidth="5" fill="none" strokeLinecap="round" />
              ))}
            </g>
          ))}
          {/* well + pump */}
          <rect x="290" y="70" width="20" height="300" fill="#1B2559" />
          <rect x="295" y="112" width="10" height="258" fill="#2C3873" />
          <rect x="270" y="58" width="60" height="20" rx="4" fill="#1B2559" />
          <path d="M330 68 h40 v30" stroke="#1B2559" strokeWidth="8" fill="none" />
          {/* water being pumped up */}
          {[0, 1, 2].map((k) => (
            <m.circle key={k} cx="300" r="3.5" fill="#BDEDEC" style={{ opacity: drops }} animate={{ cy: [340, 120] }} transition={{ duration: 1.4, delay: k * 0.45, repeat: Infinity, ease: "linear" }} />
          ))}
          {/* labels */}
          <g style={{ fontFamily: "var(--font-ui)" }} fontWeight="700" fontSize="17">
            <m.text x="24" y="178" fill="#0B3B3A" style={{ y: fall }}>
              {ar ? "ماء عذب" : "Fresh water"}
            </m.text>
            <m.text x="24" y="336" fill="#FFF4DC" style={{ y: rise }}>
              {ar ? "ماء مالح" : "Salty water"}
            </m.text>
            <text x="390" y="92" fill="#1B2559" fontSize="15">
              {ar ? "الضخ" : "Pumping"}
            </text>
          </g>
        </svg>
        <p className="mt-1 text-[13px] text-ink/70">{ar ? "رسم توضيحي، ليس قياساً لبئر معيّنة. مرّر الصفحة لترى الأثر." : "Illustration, not data from a real well. Scroll to see the effect."}</p>
      </div>
      <div>
        <h2 className="font-display text-[36px] leading-tight text-indigo">{ar ? "كل ضخ زائد يملّح البئر" : "Every extra pump makes the well saltier"}</h2>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {(
            [
              ["71%", ar ? "من مياه إمارة أبوظبي مياه جوفية" : "of Abu Dhabi emirate’s water is groundwater"],
              ["97%", ar ? "من هذه المياه الجوفية مالحة أصلاً" : "of that groundwater is already salty"],
            ] as const
          ).map(([big, text]) => (
            <div key={big} className="rounded-[18px] bg-mist p-4">
              <p className="font-display text-[48px] leading-none text-madder" dir="ltr">
                {big}
              </p>
              <p className="mt-2 text-[16px] leading-snug">{text}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-ink/70">EAD Climate Change Adaptation Plan, via Gulf Today (2025)</p>
        <p className="mt-4 text-[19px] leading-relaxed">
          {ar ? "الأشجار والمزارع في الظفرة تُسقى من الآبار أو بماء محلّى غالٍ. كل لتر من ماء الوضوء يسقي شجرة هو لتر لا يُضخ من البئر." : "Trees and farms in Al Dhafra are watered from wells or with costly desalinated water. Every litre of wudu water that waters a tree is a litre not pumped from a well."}
        </p>
      </div>
    </div>
  );
}
