"use client";

import { useEffect, useState } from "react";
import { animate, m, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ease } from "@/lib/motion";

// Animated cutaway: AC → drain pipe → mesh filter → gravity pipe in the soil → clay pot → young palm.
// Numbers are labelled: 56 L/day per AC is MEASURED (Jeddah study, humid climate); a young palm
// needs ~51 L/day (MEASURED, Al-Humaid & Kassem 2005); the mosque preset is our ESTIMATE.

const PER_AC = 56;
const PALM_NEED = 51.3;
const MOSQUE_L = 635;

// the pipe route droplets travel along (screen coords)
const ROUTE = [
  [236, 150],
  [236, 196],
  [262, 214],
  [262, 266],
  [372, 266],
  [392, 292],
];

type Part = "ac" | "filter" | "pipe" | "pot" | "palm";
const LABELS: Record<Part, { en: string; ar: string }> = {
  ac: { en: "Air conditioner: drips clean water all day", ar: "المكيّف: يقطّر ماءً نظيفاً طوال اليوم" },
  filter: { en: "Mesh filter: stops dust and leaves", ar: "فلتر شبكي: يمنع الغبار والأوراق" },
  pipe: { en: "Short pipe, gravity only: no pump, no tank", ar: "أنبوب قصير بالجاذبية: بدون مضخة ولا خزان" },
  pot: { en: "Clay pot (yihlah) buried in the soil: water seeps out slowly", ar: "يحلة مدفونة في التربة: يتسرّب الماء ببطء" },
  palm: { en: "Young palm: drinks from the pot’s wet soil", ar: "فسيلة صغيرة: تشرب من التربة الرطبة حول اليحلة" },
};

function Droplet({ i, reduce }: { i: number; reduce: boolean }) {
  const xs = ROUTE.map((p) => p[0]);
  const ys = ROUTE.map((p) => p[1]);
  if (reduce) return null;
  return (
    <m.circle
      r="4.2"
      fill="#19B3B1"
      stroke="#FFF4DC"
      strokeWidth="1"
      initial={{ cx: xs[0], cy: ys[0], opacity: 0 }}
      animate={{ cx: xs, cy: ys, opacity: [0, 1, 1, 1, 1, 0] }}
      transition={{ duration: 2.2, delay: 1 + i * 0.37, repeat: Infinity, ease: "linear", times: [0, 0.15, 0.3, 0.5, 0.85, 1] }}
    />
  );
}

export function AcToPalmHero({ lang, showMosque = false }: { lang: "en" | "ar"; showMosque?: boolean }) {
  const ar = lang === "ar";
  const reduce = !!useReducedMotion();
  const [active, setActive] = useState<Part | null>(null);
  const [acs, setAcs] = useState(1);
  const [mosque, setMosque] = useState(false);
  const litresPerDay = mosque ? MOSQUE_L : acs * PER_AC;
  const palms = Math.max(1, Math.floor(litresPerDay / PALM_NEED));

  // "litres so far today" counter: runs up once, then ticks slowly (illustrative pace)
  const counter = useMotionValue(0);
  const shown = useTransform(counter, (v) => Math.round(v).toLocaleString("en-US"));
  useEffect(() => {
    if (reduce) {
      counter.set(litresPerDay);
      return;
    }
    const c = animate(counter, litresPerDay, { duration: 2.4, delay: 0.8, ease: ease.out });
    return () => c.stop();
  }, [litresPerDay, reduce, counter]);

  const part = (id: Part, children: React.ReactNode) => (
    <g
      role="button"
      tabIndex={0}
      aria-label={LABELS[id][lang]}
      onMouseEnter={() => setActive(id)}
      onMouseLeave={() => setActive(null)}
      onFocus={() => setActive(id)}
      onBlur={() => setActive(null)}
      onClick={() => setActive(active === id ? null : id)}
      onKeyDown={(e) => e.key === "Enter" && setActive(active === id ? null : id)}
      style={{ cursor: "pointer", outline: "none" }}
    >
      <m.g animate={{ y: active === id ? -4 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 22 }}>
        {children}
      </m.g>
    </g>
  );

  const glow = (id: Part) => (active === id ? { filter: "drop-shadow(0 0 6px #19B3B1)" } : undefined);

  return (
    <div className="space-y-3">
      <div className="relative">
        <svg viewBox="0 0 600 430" className="w-full h-auto" role="img" aria-label={ar ? "رسم: ماء المكيّف يذهب بأنبوب إلى يحلة مدفونة بجانب فسيلة" : "Diagram: AC water flows through a pipe to a clay pot buried next to a young palm"}>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#24306B" />
              <stop offset="1" stopColor="#1B2559" />
            </linearGradient>
            <clipPath id="potInside">
              <path d="M392 284 C376 292 366 316 370 340 C374 362 388 372 408 372 C428 372 442 362 446 340 C450 316 440 292 424 284 Z" />
            </clipPath>
          </defs>

          {/* sun */}
          <m.circle cx="530" cy="60" r="26" fill="#F2A900" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} />

          {/* soil block: top face + cutaway front face with layers */}
          <m.g initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.out }}>
            <path d="M40 236 L520 236 L566 206 L86 206 Z" fill="#E8C68E" />
            <path d="M40 236 L520 236 L520 410 L40 410 Z" fill="#B8864E" />
            <path d="M40 300 C160 292 300 308 520 298 L520 410 L40 410 Z" fill="#9C6B3B" />
            <path d="M40 360 C180 352 330 368 520 358 L520 410 L40 410 Z" fill="#7E5530" />
            <path d="M520 236 L566 206 L566 380 L520 410 Z" fill="#8F6236" />
            {[...Array(26)].map((_, i) => (
              <circle key={i} cx={60 + ((i * 37) % 450)} cy={250 + ((i * 53) % 150)} r={1.4 + (i % 3) * 0.5} fill="#5E3B1C" opacity=".35" />
            ))}
          </m.g>

          {/* majlis wall + roof */}
          <m.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15, ease: ease.out }}>
            <path d="M70 226 L70 96 L210 96 L210 226 Z" fill="#FFF4DC" />
            <path d="M210 226 L210 96 L256 70 L256 200 Z" fill="#E9D7B0" />
            <path d="M62 96 L210 96 L256 70 L110 70 Z" fill="#A3242B" />
            <rect x="104" y="150" width="36" height="76" rx="18" fill="#1B2559" />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${70 + k * 24} 96 l12 -8 l12 8`} fill="#F2A900" />
            ))}
          </m.g>

          {/* AC unit on the side wall */}
          {part(
            "ac",
            <g style={glow("ac")}>
              <path d="M214 112 L250 92 L250 134 L214 154 Z" fill="#FFFFFF" stroke="#1B2559" strokeWidth="1.5" />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M219 ${126 + k * 6} L245 ${111 + k * 6}`} stroke="#19B3B1" strokeWidth="2" />
              ))}
              {/* cool air */}
              {!reduce &&
                [0, 1, 2].map((k) => (
                  <m.path
                    key={k}
                    d={`M262 ${98 + k * 12} q10 -6 20 0 t20 0`}
                    stroke="#BDEDEC"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    animate={{ opacity: [0, 0.9, 0], x: [0, 10, 18] }}
                    transition={{ duration: 2.4, delay: k * 0.6, repeat: Infinity }}
                  />
                ))}
            </g>,
          )}

          {/* drain hose + filter can */}
          {part(
            "pipe",
            <g style={glow("pipe")}>
              <path d="M236 150 L236 196 L262 214 L262 266 L372 266 L392 292" fill="none" stroke="#1B2559" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
              <path d="M236 150 L236 196 L262 214 L262 266 L372 266 L392 292" fill="none" stroke="#2C3873" strokeWidth="3" strokeLinejoin="round" />
            </g>,
          )}
          {part(
            "filter",
            <g style={glow("filter")}>
              <rect x="248" y="200" width="28" height="30" rx="5" fill="#F2A900" stroke="#1B2559" strokeWidth="1.5" />
              {[0, 1, 2].map((k) => (
                <path key={k} d={`M252 ${208 + k * 7} h20`} stroke="#1B2559" strokeWidth="1.2" strokeDasharray="2 2" />
              ))}
            </g>,
          )}

          {/* droplets travelling the route */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Droplet key={i} i={i} reduce={reduce} />
          ))}

          {/* clay pot in section, filling */}
          {part(
            "pot",
            <g style={glow("pot")}>
              <path d="M392 284 C376 292 366 316 370 340 C374 362 388 372 408 372 C428 372 442 362 446 340 C450 316 440 292 424 284 Z" fill="#C9773F" stroke="#5E3B1C" strokeWidth="2" />
              <g clipPath="url(#potInside)">
                <m.rect x="360" width="100" height="100" y={304} fill="#19B3B1" initial={reduce ? false : { y: 70 }} animate={{ y: 0 }} transition={{ duration: 2, delay: 1.6, ease: ease.out }} />
              </g>
              <path d="M388 282 h40" stroke="#5E3B1C" strokeWidth="4" strokeLinecap="round" />
              {/* water seeping to the roots */}
              {!reduce &&
                [-1, 1].map((sgn) => (
                  <m.path
                    key={sgn}
                    d={`M${408 + sgn * 34} 330 q${sgn * 22} -10 ${sgn * 30} -40`}
                    stroke="#19B3B1"
                    strokeWidth="2.5"
                    strokeDasharray="4 6"
                    fill="none"
                    animate={{ strokeDashoffset: [0, -20] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                  />
                ))}
            </g>,
          )}

          {/* young palm, growing */}
          {part(
            "palm",
            <g style={glow("palm")}>
              <ellipse cx="408" cy="236" rx="26" ry="6" fill="#B8864E" />
              <path d="M390 236 q18 -10 36 0 z" fill="#C9975A" />
              <path d="M408 236 C406 214 410 196 408 180" stroke="#7E5530" strokeWidth="8" strokeLinecap="round" fill="none" />
              {[
                "M408 182 C390 168 370 166 352 176",
                "M408 182 C426 168 446 166 464 176",
                "M408 182 C398 160 392 144 394 128",
                "M408 182 C420 160 428 146 430 130",
                "M408 182 C388 180 376 192 370 206",
                "M408 182 C428 180 440 192 446 206",
              ].map((d, k) => (
                <m.path
                  key={k}
                  d={d}
                  stroke="#1F7A4D"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: 2.4 + k * 0.12, ease: ease.out }}
                />
              ))}
              {/* roots reaching the pot */}
              <path d="M406 238 q-6 18 -18 30 M410 238 q6 18 16 30" stroke="#5E3B1C" strokeWidth="2" fill="none" opacity=".7" />
            </g>,
          )}

          {/* more palms from the slider, along the soil top */}
          {Array.from({ length: Math.min(palms, 12) - 1 }, (_, k) => {
            const x = 470 - ((k + 1) % 6) * 34 + (k >= 5 ? -10 : 0);
            const y = k >= 5 ? 222 : 212;
            return (
              <m.g key={k} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16, delay: k * 0.05 }} style={{ transformOrigin: `${x}px ${y}px` }}>
                <path d={`M${x} ${y} v-14`} stroke="#7E5530" strokeWidth="3" />
                <path d={`M${x} ${y - 14} c-6 -4 -12 -4 -16 0 M${x} ${y - 14} c6 -4 12 -4 16 0 M${x} ${y - 14} c-2 -6 0 -12 4 -14`} stroke="#1F7A4D" strokeWidth="3" fill="none" strokeLinecap="round" />
              </m.g>
            );
          })}

          {/* number callouts, appearing in order */}
          <m.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.4 }}>
            <rect x="14" y="20" width="236" height="52" rx="12" fill="#FFF4DC" />
            <text x="28" y="44" fontSize="20" fontWeight="700" fill="#1B2559" style={{ fontFamily: "var(--font-ui)" }}>
              {ar ? "~56 لتر يومياً" : "~56 L a day"}
            </text>
            <text x="28" y="62" fontSize="12" fill="#1B2559" style={{ fontFamily: "var(--font-ui)" }}>
              {ar ? "من مكيّف واحد (مقاس، جدة)" : "from one AC (measured, Jeddah)"}
            </text>
          </m.g>
          <m.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.8, duration: 0.4 }}>
            <rect x="404" y="96" width="190" height="52" rx="12" fill="#FFF4DC" />
            <text x="416" y="120" fontSize="20" fontWeight="700" fill="#1F7A4D" style={{ fontFamily: "var(--font-ui)" }}>
              {ar ? "~51 لتر يومياً" : "~51 L a day"}
            </text>
            <text x="416" y="138" fontSize="12" fill="#1B2559" style={{ fontFamily: "var(--font-ui)" }}>
              {ar ? "تحتاجها فسيلة صغيرة" : "what a young palm needs"}
            </text>
          </m.g>
        </svg>

        {/* label chip for the tapped/hovered part */}
        <div aria-live="polite" className="absolute inset-x-3 bottom-3 flex justify-center pointer-events-none">
          {active && (
            <m.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-full bg-cream text-indigo px-4 py-2 text-[15px] font-semibold shadow-lg">
              {LABELS[active][lang]}
            </m.p>
          )}
        </div>
      </div>

      {/* the result line + slider */}
      <div className="rounded-[18px] bg-indigo-soft p-4 space-y-3">
        <p className="text-[18px] leading-snug">
          <m.span className="font-display text-[30px] text-turq">{shown}</m.span> {ar ? "لتر يومياً" : "litres a day"} ≈{" "}
          <span className="font-display text-[30px] text-saffron">{palms}</span> {ar ? (palms === 1 ? "فسيلة" : palms === 2 ? "فسيلتين" : "فسائل") : palms === 1 ? "young palm" : "young palms"}{" "}
          {mosque && <span className="ms-1 rounded-full bg-saffron text-indigo text-[12px] font-bold px-2 py-0.5 align-middle">{ar ? "تقدير" : "estimate"}</span>}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="acs" className="!text-cream !mb-0 !text-[15px] inline-flex items-center gap-2">
            {ar ? "عدد المكيّفات" : "Number of ACs"}
            <span className="grid place-items-center h-8 min-w-8 px-2 rounded-full bg-turq text-indigo font-display text-[18px]" dir="ltr">
              {mosque ? "—" : acs}
            </span>
          </label>
          <input
            id="acs"
            type="range"
            min={1}
            max={12}
            value={mosque ? 12 : acs}
            onChange={(e) => {
              setMosque(false);
              setAcs(Number(e.target.value));
            }}
            className="!p-0 !border-0 !bg-transparent flex-1 min-w-40 accent-turq"
            aria-valuetext={`${acs}`}
          />
          {showMosque && <button onClick={() => setMosque(!mosque)} className={`press min-h-11 px-4 rounded-full border-2 font-semibold text-[15px] ${mosque ? "bg-saffron text-indigo border-saffron" : "border-cream/50"}`}>
            {ar ? "جامع كبير على الساحل" : "Large coastal mosque"}
          </button>}
        </div>
        <p className="text-[13px] text-cream/80">
          {ar
            ? `56 لتر مقاسة في مناخ رطب (جدة). في ليوا الداخلية الهواء أجف، فالكمية أقل.${showMosque ? " تقدير الجامع من نموذجنا على طقس الظفرة." : ""}`
            : `56 L was measured in a humid climate (Jeddah). Inland Liwa air is drier, so expect less.${showMosque ? " The mosque figure is our estimate from Al Dhafra weather." : ""}`}
        </p>
      </div>
    </div>
  );
}
