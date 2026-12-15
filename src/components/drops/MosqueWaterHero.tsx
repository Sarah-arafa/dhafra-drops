"use client";

import { useEffect, useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { ease } from "@/lib/motion";
import { GROWN_PALM, PER_WUDU, ZONE_NAME, manualZone, nextZone, youngPalms, zonesFor, type Zone } from "@/lib/rotation";

// Plan view (from above) of a mosque: wudu area → trap box → valve → buried pipes with holes under rows of trees.
// The sides take turns: by hand once a day (no tech), or by a meter that sends water to whichever side has had the least today.
// Numbers: ~5 L per wudu (middle of MEASURED 3–7 L); a young palm needs ~51 L/day (MEASURED). See src/lib/rotation.ts.

type Mode = "manual" | "smart";
type Part = "wudu" | "trap" | "valve" | "pipe" | "side" | "farm";

const SPLIT = [240, 340];
const ROUTE: Record<Zone, number[][]> = {
  A: [SPLIT, [77, 340], [77, 84]],
  B: [SPLIT, [405, 340], [405, 84]],
  C: [SPLIT, [240, 412], [330, 412]],
  farm: [SPLIT, [240, 360], [533, 360], [533, 70]],
};
const ANGLE: Record<Zone, number> = { A: 180, B: 0, C: 90, farm: 50 };
const BED: Record<Zone, { x: number; y: number; w: number; h: number; palms: number[][]; pipe: string; label: number[] }> = {
  A: { x: 34, y: 60, w: 86, h: 320, palms: [[77, 100], [77, 180], [77, 260], [77, 336]], pipe: "M77 372 V70", label: [77, 48] },
  B: { x: 362, y: 60, w: 86, h: 320, palms: [[405, 100], [405, 180], [405, 260], [405, 336]], pipe: "M405 372 V70", label: [405, 48] },
  C: { x: 140, y: 392, w: 200, h: 40, palms: [[172, 412], [240, 412], [308, 412]], pipe: "M150 412 H330", label: [300, 386] },
  farm: { x: 492, y: 64, w: 82, h: 366, palms: [[533, 104], [533, 184], [533, 264], [533, 344], [533, 412]], pipe: "M533 422 V70", label: [533, 40] },
};

function labelsFor(mode: Mode): Record<Part, { en: string; ar: string }> {
  return {
    wudu: { en: "Wudu area: the used water drains through the floor. No toilet water", ar: "مكان الوضوء: الماء المستعمل ينزل من تصريف الأرضية. بدون ماء المراحيض" },
    trap: { en: "Trap box: a mesh catches hair, sand and soap scum. Emptied once a week", ar: "صندوق مصفاة: شبكة تحبس الشعر والرمل ورغوة الصابون. يُفرّغ مرة في الأسبوع" },
    valve:
      mode === "manual"
        ? { en: "Valve: the caretaker turns it to the next side once a day", ar: "محبس: القائم على المسجد يحوّله للجهة التالية مرة في اليوم" }
        : { en: "Smart valve and meter: counts every litre and sends the water to the side that has had the least today", ar: "محبس ذكي وعدّاد: يعدّ كل لتر ويرسل الماء للجهة التي أخذت أقل اليوم" },
    pipe: { en: "Buried pipe with holes, laid in gravel: water soaks to the roots, no puddles", ar: "أنبوب مثقّب مدفون في الحصى: الماء يصل للجذور، بدون برك" },
    side: { en: "Each side of the mosque is a row of young palms or Ghaf trees. The sides take turns", ar: "كل جهة من المسجد صف من الفسائل أو أشجار الغاف. الجهات تأخذ دورها" },
    farm: { en: "The farm next door can be one more side, if it is close and the pipe needs no road crossing", ar: "المزرعة المجاورة يمكن أن تكون جهة إضافية، إذا كانت قريبة ولا يقطع الأنبوب شارعاً" },
  };
}

/** A palm seen from above: fronds around a trunk. */
function Palm({ x, y, wet }: { x: number; y: number; wet: boolean }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const r = (a * Math.PI) / 180;
        const c = (v: number) => Math.round(v * 10) / 10;
        return <path key={a} d={`M${x} ${y} q${c(Math.cos(r + 0.5) * 9)} ${c(Math.sin(r + 0.5) * 9)} ${c(Math.cos(r) * 17)} ${c(Math.sin(r) * 17)}`} stroke={wet ? "#1F7A4D" : "#4E8C5F"} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r="3.5" fill="#7E5530" />
    </g>
  );
}

function Droplet({ route, i, reduce }: { route: number[][]; i: number; reduce: boolean }) {
  if (reduce) return null;
  const n = route.length;
  // time per leg in proportion to its length, so drops move at an even speed
  const lens = route.slice(1).map((p, k) => Math.hypot(p[0] - route[k][0], p[1] - route[k][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  const times = [0, ...lens.map((l) => (acc += l) / total)];
  return (
    <m.circle
      r="4.5"
      fill="#19B3B1"
      stroke="#FFF4DC"
      strokeWidth="1.2"
      initial={{ cx: route[0][0], cy: route[0][1], opacity: 0 }}
      animate={{ cx: route.map((p) => p[0]), cy: route.map((p) => p[1]), opacity: route.map((_, k) => (k === n - 1 ? 0 : 1)) }}
      transition={{ duration: total / 150, delay: i * 0.45, repeat: Infinity, ease: "linear", times }}
    />
  );
}

export function MosqueWaterHero({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const reduce = !!useReducedMotion();
  const [mode, setMode] = useState<Mode>("smart");
  const [farm, setFarm] = useState(true);
  const [wudu, setWudu] = useState(300);
  const [active, setActive] = useState<Part | null>(null);
  const zones = zonesFor(farm);
  const litres = wudu * PER_WUDU;
  const share = litres / zones.length;

  // the live demo: smart = small batches go to whichever side has had least today; manual = one whole side per day
  const [tally, setTally] = useState<Partial<Record<Zone, number>>>({});
  const [day, setDay] = useState(0);
  const [now, setNow] = useState<Zone>("A");
  useEffect(() => {
    const zs = zonesFor(farm);
    const sh = litres / zs.length;
    setDay(0);
    setNow("A");
    if (reduce) {
      setTally(mode === "smart" ? Object.fromEntries(zs.map((z) => [z, sh])) : { A: litres });
      return;
    }
    let t: Partial<Record<Zone, number>> = {};
    let d = 0;
    const step = () => {
      if (mode === "smart") {
        if (zs.reduce((a, z) => a + (t[z] ?? 0), 0) >= litres - 0.01) t = {}; // a new day
        const z = nextZone(zs, t);
        t = { ...t, [z]: (t[z] ?? 0) + sh / 4 };
        setNow(z);
        setTally(t);
      } else {
        const z = manualZone(zs, d);
        setNow(z);
        setDay(d);
        setTally({ [z]: litres });
        d += 1;
      }
    };
    step();
    const id = setInterval(step, mode === "smart" ? 1100 : 2600);
    return () => clearInterval(id);
  }, [mode, farm, litres, reduce]);

  const labels = labelsFor(mode);
  const part = (id: Part, children: React.ReactNode, key?: string) => (
    <g
      key={key}
      role="button"
      tabIndex={0}
      aria-label={labels[id][lang]}
      onMouseEnter={() => setActive(id)}
      onMouseLeave={() => setActive(null)}
      onFocus={() => setActive(id)}
      onBlur={() => setActive(null)}
      onClick={() => setActive(active === id ? null : id)}
      onKeyDown={(e) => e.key === "Enter" && setActive(active === id ? null : id)}
      style={{ cursor: "pointer", outline: "none", filter: active === id ? "drop-shadow(0 0 6px #19B3B1)" : undefined }}
    >
      {children}
    </g>
  );
  const T = { fontFamily: "var(--font-ui)" } as const;
  const dir = ar ? ("rtl" as const) : ("ltr" as const);
  const name = (z: Zone) => ZONE_NAME[z][lang];
  const grown = (l: number) => [Math.floor(l / GROWN_PALM[1]), Math.floor(l / GROWN_PALM[0])];
  const plural = (n: number) => (ar ? (n === 1 ? "فسيلة" : n === 2 ? "فسيلتين" : n <= 10 ? "فسائل" : "فسيلة") : n === 1 ? "young palm" : "young palms");
  const flowing = now !== "farm" || farm;

  const bed = (z: Zone) => {
    const b = BED[z];
    const on = z !== "farm" || farm;
    const wet = on && now === z;
    return part(
      z === "farm" ? "farm" : "side",
      <g opacity={on ? 1 : 0.4}>
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill="#C9975A" />
        <m.rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill="#6B4526" initial={false} animate={{ opacity: wet ? 0.5 : 0 }} transition={{ duration: 0.6 }} />
        <path d={b.pipe} stroke="#1B2559" strokeWidth="4" strokeDasharray="2 5" strokeLinecap="round" />
        {wet && !reduce && (
          <m.path d={b.pipe} stroke="#BDEDEC" strokeWidth="6" strokeDasharray="2 10" strokeLinecap="round" opacity=".55" animate={{ strokeDashoffset: [0, -22] }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }} />
        )}
        {b.palms.map(([x, y]) => (
          <Palm key={`${x}-${y}`} x={x} y={y} wet={wet} />
        ))}
        <text x={b.label[0]} y={b.label[1]} textAnchor="middle" direction={dir} fontSize={z === "farm" ? 12 : 14} fontWeight="700" fill={wet ? "#0B7472" : "#1B2559"} style={T}>
          {name(z)}
        </text>
      </g>,
      z,
    );
  };

  return (
    <div className="space-y-3">
      <div className="relative" dir="ltr">
        <svg
          viewBox="0 0 600 460"
          className="w-full h-auto"
          role="img"
          aria-label={
            ar
              ? "رسم من الأعلى: ماء الوضوء يمر بصندوق مصفاة ثم محبس يرسله بالدور إلى صفوف الأشجار حول المسجد وإلى المزرعة المجاورة"
              : "Plan from above: wudu water passes a trap box, then a valve sends it in turn to the rows of trees around the mosque and to the farm next door"
          }
        >
          {/* ground, the mosque's plot, the farm next door */}
          <rect x="0" y="0" width="600" height="460" rx="22" fill="#E8C68E" />
          <rect x="16" y="16" width="452" height="428" rx="14" fill="#F2DDB0" stroke="#C9975A" strokeWidth="3" />
          <rect x="482" y="16" width="102" height="428" rx="14" fill="#E0BD84" stroke="#A97A44" strokeWidth="2" strokeDasharray="6 5" opacity={farm ? 1 : 0.5} />

          {/* pipes from the valve (buried; drawn under the beds) */}
          {part(
            "pipe",
            <g>
              {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                const d = ROUTE[z]
                  .slice(0, -1)
                  .map((p, k) => `${k ? "L" : "M"}${p[0]} ${p[1]}`)
                  .join(" ");
                const off = z === "farm" && !farm;
                return <path key={z} d={d} fill="none" stroke="#1B2559" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" opacity={off ? 0.25 : 1} strokeDasharray={off ? "8 6" : undefined} />;
              })}
            </g>,
          )}

          {(["A", "B", "C", "farm"] as Zone[]).map(bed)}

          {/* mosque from above: prayer hall, dome, minaret, mihrab */}
          <m.g initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: ease.out }} style={{ transformOrigin: "240px 145px" }}>
            <rect x="140" y="60" width="200" height="170" rx="6" fill="#FFF4DC" stroke="#E2CFA4" strokeWidth="2" />
            <path d="M228 60 a12 12 0 0 1 24 0 Z" fill="#E2CFA4" />
            <circle cx="240" cy="142" r="50" fill="#19B3B1" stroke="#0B7472" strokeWidth="3" />
            <circle cx="240" cy="142" r="30" fill="none" stroke="#0B7472" strokeWidth="1.5" opacity=".5" />
            <circle cx="240" cy="142" r="7" fill="#F2A900" />
            <circle cx="322" cy="80" r="13" fill="#F2A900" stroke="#1B2559" strokeWidth="2" />
            <text x="240" y="216" textAnchor="middle" direction={dir} fontSize="13" fontWeight="700" fill="#1B2559" opacity=".75" style={T}>
              {ar ? "المسجد" : "Mosque"}
            </text>
          </m.g>

          {/* wudu area with running taps */}
          {part(
            "wudu",
            <g>
              <rect x="180" y="230" width="120" height="34" rx="4" fill="#2C3873" />
              {[198, 226, 254, 282].map((x, k) => (
                <g key={x}>
                  <circle cx={x} cy="240" r="4" fill="#F2A900" />
                  {reduce ? <circle cx={x} cy="253" r="3" fill="#BDEDEC" /> : <m.circle cx={x} cy="253" r="3" fill="#BDEDEC" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: k * 0.2 }} />}
                </g>
              ))}
            </g>,
          )}
          <text x="174" y="252" textAnchor={ar ? "start" : "end"} direction={dir} fontSize="12" fontWeight="700" fill="#1B2559" style={T}>
            {ar ? "الوضوء" : "Wudu"}
          </text>

          {/* trap box */}
          {part(
            "trap",
            <g>
              <path d="M240 264 V292" stroke="#1B2559" strokeWidth="6" />
              <rect x="220" y="290" width="40" height="28" rx="5" fill="#F2A900" stroke="#1B2559" strokeWidth="2" />
              {[0, 1, 2].map((k) => (
                <path key={k} d={`M${226 + k * 10} 295 v18`} stroke="#1B2559" strokeWidth="1.3" strokeDasharray="2 2" />
              ))}
              <path d="M240 318 V328" stroke="#1B2559" strokeWidth="6" />
            </g>,
          )}
          <text x="214" y="309" textAnchor={ar ? "start" : "end"} direction={dir} fontSize="12" fontWeight="700" fill="#1B2559" style={T}>
            {ar ? "مصفاة" : "Trap"}
          </text>

          {/* droplets on the route that is open right now */}
          {flowing && [0, 1, 2, 3].map((i) => <Droplet key={`${now}-${day}-${i}`} route={ROUTE[now]} i={i} reduce={reduce} />)}

          {/* the valve: its handle points at the side being watered */}
          {part(
            "valve",
            <g>
              <circle cx={SPLIT[0]} cy={SPLIT[1]} r="16" fill={mode === "smart" ? "#19B3B1" : "#1B2559"} stroke="#FFF4DC" strokeWidth="2.5" />
              <m.g initial={false} animate={{ rotate: ANGLE[now] }} transition={{ type: "spring", stiffness: 160, damping: 16 }} style={{ originX: `${SPLIT[0]}px`, originY: `${SPLIT[1]}px` }}>
                <path d={`M${SPLIT[0]} ${SPLIT[1]} h15`} stroke="#F2A900" strokeWidth="5" strokeLinecap="round" />
              </m.g>
              <circle cx={SPLIT[0]} cy={SPLIT[1]} r="4" fill="#FFF4DC" />
              {mode === "smart" && (
                <g>
                  <rect x="266" y="296" width="72" height="26" rx="7" fill="#1B2559" />
                  <text x="302" y="314" textAnchor="middle" fontSize="14" fontWeight="700" fill="#19B3B1" style={T}>
                    {Math.round(tally[now] ?? 0)} L
                  </text>
                </g>
              )}
            </g>,
          )}
        </svg>

        <div aria-live="polite" className="absolute inset-x-3 bottom-3 flex justify-center pointer-events-none">
          {active && (
            <m.p dir={dir} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-[14px] bg-cream text-indigo px-4 py-2 text-[15px] font-semibold shadow-lg text-center max-w-md">
              {labels[active][lang]}
            </m.p>
          )}
        </div>
      </div>

      {/* controls + what it means */}
      <div className="rounded-[18px] bg-indigo-soft p-4 space-y-4" dir={dir}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={ar ? "طريقة التشغيل" : "How it runs"}>
          {(
            [
              ["manual", ar ? "بدون تقنية" : "No tech", ar ? "محبس يُحوَّل باليد مرة في اليوم" : "a valve turned by hand once a day"],
              ["smart", ar ? "عدّاد ذكي" : "Smart meter", ar ? "يتحوّل وحده ويعدّ كل لتر" : "switches by itself, counts every litre"],
            ] as const
          ).map(([id, title, text]) => (
            <button key={id} role="radio" aria-checked={mode === id} onClick={() => setMode(id)} className={`press rounded-[14px] px-3 py-2 text-start ${mode === id ? "bg-turq text-indigo" : "bg-indigo text-cream/90 border border-cream/25"}`}>
              <span className="block font-bold text-[16px]">{title}</span>
              <span className="block text-[13px] leading-snug">{text}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="wudu" className="!text-cream !mb-0 !text-[15px] inline-flex items-center gap-2 w-48">
            {ar ? "وضوء في اليوم" : "Wudu per day"}
            <span className="grid place-items-center h-8 min-w-12 px-2 rounded-full bg-turq text-indigo font-display text-[18px]" dir="ltr">
              {wudu}
            </span>
          </label>
          <input id="wudu" type="range" min={50} max={800} step={50} value={wudu} onChange={(e) => setWudu(Number(e.target.value))} className="!p-0 !border-0 !bg-transparent flex-1 min-w-40 accent-turq" aria-valuetext={`${wudu}`} />
        </div>
        <label className="flex items-center gap-3 text-[15px] cursor-pointer !text-cream !mb-0">
          <input type="checkbox" checked={farm} onChange={(e) => setFarm(e.target.checked)} className="!w-6 h-6 accent-[#19B3B1]" />
          {ar ? "مشاركة الماء مع المزرعة المجاورة" : "Share with the farm next door"}
        </label>

        {/* today's litres per side, live */}
        <div className="space-y-1.5" role="group" aria-label={ar ? "لترات اليوم لكل جهة" : "Litres today per side"}>
          {zones.map((z) => {
            const v = tally[z] ?? 0;
            return (
              <div key={z} className="flex items-center gap-2 text-[14px]">
                <span className={`w-36 shrink-0 ${now === z ? "font-bold text-turq" : "text-cream/85"}`}>{name(z)}</span>
                <div className="flex-1 h-4 rounded-full bg-indigo overflow-hidden" dir="ltr">
                  <m.div className="h-full rounded-full bg-turq" initial={false} animate={{ width: `${Math.min(100, (v / litres) * 100)}%` }} transition={{ duration: 0.5, ease: ease.out }} />
                </div>
                <span className="w-16 text-end tabular-nums" dir="ltr">
                  {Math.round(v)} L
                </span>
              </div>
            );
          })}
        </div>

        <div className="text-[17px] leading-snug">
          <p>
            <span className="font-display text-[28px] text-turq" dir="ltr">
              {litres.toLocaleString("en-US")}
            </span>{" "}
            {ar ? "لتر يومياً ≈" : "litres a day ≈"} <span className="font-display text-[28px] text-saffron">{youngPalms(litres)}</span> {plural(youngPalms(litres))}
          </p>
          <p className="text-[15px] text-cream/90 mt-1">
            {mode === "smart"
              ? ar
                ? `كل جهة تأخذ حوالي ${Math.round(share)} لتر كل يوم (≈ ${youngPalms(share)} ${plural(youngPalms(share))}). الجهة التي أخذت أقل تأخذ الدور التالي.`
                : `Each side gets about ${Math.round(share)} L every day (≈ ${youngPalms(share)} ${plural(youngPalms(share))}). Whichever side has had least goes next.`
              : ar
                ? `اليوم ${day + 1}: ${name(now)} تأخذ كل الماء. كل جهة تأخذ رية عميقة كل ${zones.length} أيام. نفس الكمية بالمعدّل، بدون أي إلكترونيات.`
                : `Day ${day + 1}: ${name(now)} gets all the water. Each side gets a deep soak every ${zones.length} days. Same water on average, no electronics.`}
          </p>
          {farm && (
            <p className="text-[14px] text-cream/80 mt-1">
              {ar
                ? `حصة المزرعة (${Math.round(share)} لتر يومياً) تكفي ${youngPalms(share)} ${plural(youngPalms(share))}، أو ${grown(share)[0]}–${grown(share)[1]} نخلة كبيرة في الصيف.`
                : `The farm’s share (${Math.round(share)} L a day) is enough for ${youngPalms(share)} ${plural(youngPalms(share))}, or ${grown(share)[0]}–${grown(share)[1]} grown palms in summer.`}
            </p>
          )}
        </div>
        <p className="text-[12px] text-cream/75">
          {ar
            ? "5 لترات لكل وضوء: وسط القيم المقاسة (3–7). الفسيلة الصغيرة 51 لتراً يومياً، والنخلة الكبيرة 130–190 لتراً في ذروة الصيف (إيكبا). تصريف المكيّف يمكن أن ينضم لنفس الأنبوب كإضافة صغيرة."
            : "5 L per wudu: the middle of measured values (3–7 L). A young palm needs 51 L a day, a grown palm 130–190 L at the summer peak (ICBA). AC drip can join the same pipe as a small bonus."}
        </p>
      </div>
    </div>
  );
}
