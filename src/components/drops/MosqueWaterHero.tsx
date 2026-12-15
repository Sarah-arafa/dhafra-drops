"use client";

import { useEffect, useState } from "react";
import { animate, m, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ease } from "@/lib/motion";

// Animated cutaway: mosque wudu area + AC drain → settling box & filter → underground pipe → clay pot → young palms.
// Numbers are labelled: ~5 L per wudu is the middle of MEASURED values (3–7 L, Saudi/Omani/Malaysian mosques);
// 56 L/day per AC is MEASURED (Jeddah, humid); a young palm needs ~51 L/day (MEASURED, Al-Humaid & Kassem 2005).

const PER_WUDU = 5;
const PER_AC = 56;
const PALM_NEED = 51.3;
// where extra young palms appear in the lower bed as the water grows
const SPOTS = [[440, 218], [376, 218], [466, 226], [352, 226], [426, 230], [390, 230], [486, 216], [330, 216], [458, 210], [362, 208], [478, 232]];

// droplet routes (screen coords): wudu drain → settling box → pot, and AC drain → settling box
const WUDU = [
  [140, 232],
  [140, 266],
  [234, 266],
  [282, 276],
  [372, 276],
  [394, 294],
];
const AC = [
  [236, 152],
  [236, 214],
  [250, 250],
];

type Part = "wudu" | "ac" | "filter" | "pipe" | "pot" | "palm";
const LABELS: Record<Part, { en: string; ar: string }> = {
  wudu: { en: "Wudu area: the water used for wudu drains through the floor", ar: "مكان الوضوء: ماء الوضوء ينزل من تصريف الأرضية" },
  ac: { en: "Air conditioner: its drain joins the same line (bonus water)", ar: "المكيّف: تصريفه ينضم لنفس الأنبوب (ماء إضافي)" },
  filter: { en: "Settling box and filter: sand and dirt settle out; cleaned once a month", ar: "صندوق ترسيب وفلتر: يترسّب الرمل والأوساخ، ويُنظّف مرة في الشهر" },
  pipe: { en: "Underground pipe by gravity: the trees sit in a bed lower than the drain (or a small pump)", ar: "أنبوب تحت الأرض بالجاذبية: الأشجار في حوض أخفض من التصريف (أو مضخة صغيرة)" },
  pot: { en: "Clay pot (yihlah) buried by the tree: the water stays underground, no puddles", ar: "يحلة مدفونة بجانب الشجرة: الماء يبقى تحت الأرض، بدون برك" },
  palm: { en: "Young palm or Ghaf tree: a young palm needs about 51 litres a day", ar: "فسيلة نخل أو شجرة غاف: الفسيلة تحتاج حوالي 51 لتراً يومياً" },
};

function Droplet({ route, i, dur, delay, reduce }: { route: number[][]; i: number; dur: number; delay: number; reduce: boolean }) {
  if (reduce) return null;
  const xs = route.map((p) => p[0]);
  const ys = route.map((p) => p[1]);
  const n = route.length;
  const times = route.map((_, k) => k / (n - 1));
  const op = route.map((_, k) => (k === 0 || k === n - 1 ? 0 : 1));
  return (
    <m.circle
      r="4.2"
      fill="#19B3B1"
      stroke="#FFF4DC"
      strokeWidth="1"
      initial={{ cx: xs[0], cy: ys[0], opacity: 0 }}
      animate={{ cx: xs, cy: ys, opacity: op }}
      transition={{ duration: dur, delay: delay + i * (dur / 6), repeat: Infinity, ease: "linear", times }}
    />
  );
}

export function MosqueWaterHero({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const reduce = !!useReducedMotion();
  const [active, setActive] = useState<Part | null>(null);
  const [wudu, setWudu] = useState(300);
  const [acs, setAcs] = useState(2);
  const litres = wudu * PER_WUDU + acs * PER_AC;
  const palms = Math.max(1, Math.floor(litres / PALM_NEED));

  const counter = useMotionValue(0);
  const shown = useTransform(counter, (v) => Math.round(v).toLocaleString("en-US"));
  useEffect(() => {
    if (reduce) {
      counter.set(litres);
      return;
    }
    const c = animate(counter, litres, { duration: 1.6, delay: 0.4, ease: ease.out });
    return () => c.stop();
  }, [litres, reduce, counter]);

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
  const T = { fontFamily: "var(--font-ui)" } as const;
  // label placement inside a box: left-aligned in English, right-aligned in Arabic
  const lx = (x: number, w: number) => (ar ? { x: x + w - 14, textAnchor: "start" as const, direction: "rtl" as const } : { x: x + 14 });
  const extra = Math.min(palms, 12) - 1;

  return (
    <div className="space-y-3">
      <div className="relative" dir="ltr">
        <svg
          viewBox="0 0 600 430"
          className="w-full h-auto"
          role="img"
          aria-label={ar ? "رسم: ماء الوضوء وتصريف المكيّف يمرّان بفلتر ثم بأنبوب تحت الأرض إلى يحلة مدفونة بجانب فسيلة" : "Diagram: wudu water and AC drip pass a filter, then an underground pipe, to a clay pot buried next to a young palm"}
        >
          <defs>
            <clipPath id="mPotInside">
              <path d="M392 288 C376 296 366 320 370 344 C374 366 388 376 408 376 C428 376 442 366 446 344 C450 320 440 296 424 288 Z" />
            </clipPath>
          </defs>

          {/* soil block: top face + cutaway front with layers; a lower planting bed on the right */}
          <m.g initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.out }}>
            <path d="M40 236 L520 236 L566 206 L86 206 Z" fill="#E8C68E" />
            <path d="M40 236 L520 236 L520 410 L40 410 Z" fill="#B8864E" />
            <path d="M40 300 C160 292 300 308 520 298 L520 410 L40 410 Z" fill="#9C6B3B" />
            <path d="M40 360 C180 352 330 368 520 358 L520 410 L40 410 Z" fill="#7E5530" />
            <path d="M520 236 L566 206 L566 380 L520 410 Z" fill="#8F6236" />
            {[...Array(24)].map((_, i) => (
              <circle key={i} cx={60 + ((i * 37) % 450)} cy={252 + ((i * 53) % 148)} r={1.4 + (i % 3) * 0.5} fill="#5E3B1C" opacity=".35" />
            ))}
            {/* sunken planting bed (lower than the drain, so gravity works) */}
            <path d="M352 236 C362 246 452 246 470 236 L494 220 C480 230 392 230 378 220 Z" fill="#C9975A" />
            <text x={ar ? 512 : 476} y="258" fontSize="11" fill="#FFF4DC" style={T} textAnchor="start" direction={ar ? "rtl" : "ltr"}>
              {ar ? "حوض منخفض" : "lower bed"}
            </text>
          </m.g>

          {/* mosque: minaret, prayer hall, dome */}
          <m.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15, ease: ease.out }}>
            <rect x="46" y="44" width="20" height="182" fill="#FFF4DC" />
            <rect x="42" y="92" width="28" height="7" fill="#E9D7B0" />
            <path d="M46 44 L56 22 L66 44 Z" fill="#F2A900" />
            <path d="M70 226 L70 110 L210 110 L210 226 Z" fill="#FFF4DC" />
            <path d="M210 226 L210 110 L256 84 L256 200 Z" fill="#E9D7B0" />
            <path d="M66 110 L210 110 L256 84 L112 84 Z" fill="#E2CFA4" />
            <path d="M104 100 A44 44 0 0 1 192 100 Z" fill="#19B3B1" stroke="#0B7472" strokeWidth="2" />
            <path d="M148 56 v-12" stroke="#F2A900" strokeWidth="3" strokeLinecap="round" />
            <circle cx="148" cy="40" r="4" fill="#F2A900" />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${88 + k * 40} 160 a14 14 0 0 1 28 0 v18 h-28 Z`} fill="#1B2559" opacity=".85" />
            ))}
          </m.g>

          {/* wudu alcove: taps, falling water, floor drain */}
          {part(
            "wudu",
            <g style={glow("wudu")}>
              <rect x="84" y="186" width="112" height="40" fill="#2C3873" />
              <rect x="84" y="220" width="112" height="6" fill="#BDEDEC" />
              {[0, 1, 2, 3].map((k) => (
                <g key={k}>
                  <path d={`M${98 + k * 26} 192 h10 v5`} stroke="#F2A900" strokeWidth="3" fill="none" strokeLinecap="round" />
                  {!reduce ? (
                    <m.path
                      d={`M${108 + k * 26} 199 v19`}
                      stroke="#BDEDEC"
                      strokeWidth="2.5"
                      strokeDasharray="3 4"
                      animate={{ strokeDashoffset: [0, -14] }}
                      transition={{ duration: 0.6, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <path d={`M${108 + k * 26} 199 v19`} stroke="#BDEDEC" strokeWidth="2.5" strokeDasharray="3 4" />
                  )}
                </g>
              ))}
              <rect x="130" y="226" width="20" height="5" rx="1" fill="#1B2559" />
            </g>,
          )}

          {/* AC unit on the side wall */}
          {part(
            "ac",
            <g style={glow("ac")}>
              <path d="M214 120 L250 100 L250 142 L214 162 Z" fill="#FFFFFF" stroke="#1B2559" strokeWidth="1.5" />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M219 ${134 + k * 6} L245 ${119 + k * 6}`} stroke="#19B3B1" strokeWidth="2" />
              ))}
            </g>,
          )}

          {/* pipes: wudu drain line, AC drain line, outlet to the pot */}
          {part(
            "pipe",
            <g style={glow("pipe")}>
              {[
                "M140 230 L140 266 L232 266",
                "M236 150 L236 214 L250 248",
                "M282 276 L372 276 L392 292",
              ].map((d) => (
                <g key={d}>
                  <path d={d} fill="none" stroke="#1B2559" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
                  <path d={d} fill="none" stroke="#2C3873" strokeWidth="3" strokeLinejoin="round" />
                </g>
              ))}
            </g>,
          )}

          {/* settling box + filter, buried */}
          {part(
            "filter",
            <g style={glow("filter")}>
              <rect x="230" y="248" width="54" height="44" rx="5" fill="#F2A900" stroke="#1B2559" strokeWidth="1.5" />
              <rect x="234" y="276" width="46" height="12" rx="2" fill="#C9975A" />
              {[0, 1].map((k) => (
                <path key={k} d={`M236 ${258 + k * 8} h42`} stroke="#1B2559" strokeWidth="1.2" strokeDasharray="2 2" />
              ))}
            </g>,
          )}

          {/* droplets */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Droplet key={`w${i}`} route={WUDU} i={i} dur={2.6} delay={0.9} reduce={reduce} />
          ))}
          {[0, 1].map((i) => (
            <Droplet key={`a${i}`} route={AC} i={i} dur={1.6} delay={1.4} reduce={reduce} />
          ))}

          {/* clay pot in section, filling */}
          {part(
            "pot",
            <g style={glow("pot")}>
              <path d="M392 288 C376 296 366 320 370 344 C374 366 388 376 408 376 C428 376 442 366 446 344 C450 320 440 296 424 288 Z" fill="#C9773F" stroke="#5E3B1C" strokeWidth="2" />
              <g clipPath="url(#mPotInside)">
                <m.rect x="360" width="100" height="100" y={306} fill="#19B3B1" initial={reduce ? false : { y: 70 }} animate={{ y: 0 }} transition={{ duration: 2, delay: 1.6, ease: ease.out }} />
              </g>
              <path d="M388 286 h40" stroke="#5E3B1C" strokeWidth="4" strokeLinecap="round" />
              {!reduce &&
                [-1, 1].map((sgn) => (
                  <m.path
                    key={sgn}
                    d={`M${408 + sgn * 34} 334 q${sgn * 22} -10 ${sgn * 30} -40`}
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

          {/* young palm in the lower bed */}
          {part(
            "palm",
            <g style={glow("palm")}>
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
              <path d="M406 238 q-6 18 -18 30 M410 238 q6 18 16 30" stroke="#5E3B1C" strokeWidth="2" fill="none" opacity=".7" />
            </g>,
          )}

          {/* more palms as the water grows */}
          {SPOTS.slice(0, extra).map(([x, y], k) => (
            <m.g key={k} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16, delay: k * 0.04 }} style={{ transformOrigin: `${x}px ${y}px` }}>
              <path d={`M${x} ${y} v-14`} stroke="#7E5530" strokeWidth="3" />
              <path d={`M${x} ${y - 14} c-6 -4 -12 -4 -16 0 M${x} ${y - 14} c6 -4 12 -4 16 0 M${x} ${y - 14} c-2 -6 0 -12 4 -14`} stroke="#1F7A4D" strokeWidth="3" fill="none" strokeLinecap="round" />
            </m.g>
          ))}

          {/* number callouts */}
          <m.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.4 }}>
            <rect x="268" y="18" width="226" height="52" rx="12" fill="#FFF4DC" />
            <text {...lx(268, 226)} y="42" fontSize="20" fontWeight="700" fill="#1B2559" style={T}>
              {ar ? "~5 لتر لكل وضوء" : "~5 L per wudu"}
            </text>
            <text {...lx(268, 226)} y="60" fontSize="12" fill="#1B2559" style={T}>
              {ar ? "مقاس: 3–7 لتر (السعودية، عُمان)" : "measured: 3–7 L (Saudi, Oman)"}
            </text>
          </m.g>
          <m.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.8, duration: 0.4 }}>
            <rect x="404" y="96" width="190" height="52" rx="12" fill="#FFF4DC" />
            <text {...lx(404, 190)} y="120" fontSize="20" fontWeight="700" fill="#1F7A4D" style={T}>
              {ar ? "~51 لتر يومياً" : "~51 L a day"}
            </text>
            <text {...lx(404, 190)} y="138" fontSize="12" fill="#1B2559" style={T}>
              {ar ? "تحتاجها فسيلة صغيرة" : "what a young palm needs"}
            </text>
          </m.g>
        </svg>

        <div aria-live="polite" className="absolute inset-x-3 bottom-3 flex justify-center pointer-events-none">
          {active && (
            <m.p dir={ar ? "rtl" : "ltr"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-full bg-cream text-indigo px-4 py-2 text-[15px] font-semibold shadow-lg text-center">
              {LABELS[active][lang]}
            </m.p>
          )}
        </div>
      </div>

      {/* result + sliders */}
      <div className="rounded-[18px] bg-indigo-soft p-4 space-y-3">
        <p className="text-[18px] leading-snug">
          <m.span className="font-display text-[30px] text-turq">{shown}</m.span> {ar ? "لتر يومياً" : "litres a day"} ≈{" "}
          <span className="font-display text-[30px] text-saffron">{palms}</span> {ar ? (palms === 1 ? "فسيلة" : palms === 2 ? "فسيلتين" : palms <= 10 ? "فسائل صغيرة" : "فسيلة صغيرة") : palms === 1 ? "young palm" : "young palms"}
        </p>
        {(
          [
            ["wudu", ar ? "وضوء في اليوم" : "Wudu per day", wudu, setWudu, 50, 800, 50],
            ["acs", ar ? "مكيّفات في المبنى" : "ACs on the building", acs, setAcs, 0, 10, 1],
          ] as const
        ).map(([id, label, val, set, min, max, step]) => (
          <div key={id} className="flex flex-wrap items-center gap-3">
            <label htmlFor={id} className="!text-cream !mb-0 !text-[15px] inline-flex items-center gap-2 w-52">
              {label}
              <span className="grid place-items-center h-8 min-w-10 px-2 rounded-full bg-turq text-indigo font-display text-[18px]" dir="ltr">
                {val}
              </span>
            </label>
            <input
              id={id}
              type="range"
              min={min}
              max={max}
              step={step}
              value={val}
              onChange={(e) => set(Number(e.target.value))}
              className="!p-0 !border-0 !bg-transparent flex-1 min-w-40 accent-turq"
              aria-valuetext={`${val}`}
            />
          </div>
        ))}
        <p className="text-[13px] text-cream/80">
          {ar
            ? "5 لترات لكل وضوء هي وسط القيم المقاسة (3–7 لتر). جامع جمعة في الرياض أنتج 1,500–2,000 لتر يومياً. المكيّف: 56 لتراً يومياً مقاسة في جدة الرطبة، وأقل في ليوا. هذه تقديرات للتوضيح."
            : "5 L per wudu is the middle of measured values (3–7 L). A Riyadh Friday mosque produced 1,500–2,000 L a day. AC: 56 L/day measured in humid Jeddah, less in inland Liwa. These are estimates for illustration."}
        </p>
      </div>
    </div>
  );
}
