"use client";

import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { ease } from "@/lib/motion";
import { PER_WUDU, ZONE_NAME, ghafTrees, grownPalms, manualZone, nextZone, youngPalms, zonesFor, type Zone } from "@/lib/rotation";

// A live model of one mosque (CSS 3D, no WebGL). It first tells the story one step at a time
// (people make wudu → today it goes down the drain → filter → valve → buried pipe → how much → farm next door),
// then hands over the controls. Animations are CSS/SVG only (transform, animateMotion), so they stay smooth.
// Numbers: ~5 L per wudu (middle of MEASURED 3–7 L); young palm ~51 L/day; mature Ghaf ~53 L/day in July; grown palm ~180 L/day at the summer peak. See src/lib/rotation.ts.

type Mode = "manual" | "smart";
type Part = "wudu" | "trap" | "valve" | "pipe" | "side" | "farm" | "mosque";

const W = 600;
const H = 460;
const TILT = { x: 56, z: -38 };
const SPLIT = [240, 340];
const ROUTE: Record<Zone, number[][]> = {
  A: [[240, 266], SPLIT, [77, 340], [77, 84]],
  B: [[240, 266], SPLIT, [405, 340], [405, 84]],
  C: [[240, 266], SPLIT, [240, 412], [330, 412]],
  farm: [[240, 266], SPLIT, [240, 360], [533, 360], [533, 70]],
};
const DRAIN = [[240, 266], [240, 384], [130, 384], [130, 470]]; // today: straight to the sewer
const ANGLE: Record<Zone, number> = { A: 180, B: 0, C: 90, farm: 50 };
const BED: Record<Zone, { x: number; y: number; w: number; h: number; palms: number[][]; pipe: string; label: number[] }> = {
  A: { x: 34, y: 60, w: 86, h: 320, palms: [[77, 100], [77, 180], [77, 260], [77, 336]], pipe: "M77 372 V70", label: [77, 404] },
  B: { x: 362, y: 60, w: 86, h: 320, palms: [[405, 100], [405, 180], [405, 260], [405, 336]], pipe: "M405 372 V70", label: [405, 404] },
  C: { x: 140, y: 392, w: 200, h: 40, palms: [[172, 412], [240, 412], [308, 412]], pipe: "M150 412 H330", label: [300, 452] },
  farm: { x: 492, y: 64, w: 82, h: 366, palms: [[533, 104], [533, 184], [533, 264], [533, 344], [533, 412]], pipe: "M533 422 V70", label: [512, 452] },
};
const PALM_H = 44;
const PEOPLE = 6;
const LOOP = 12; // seconds for one worshipper (matches .wudu-walk in globals.css)
const STORY_END = 7; // steps 0–6 tell the story; 7 = your turn

const path = (pts: number[][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");

function labelsFor(mode: Mode): Record<Part, { en: string; ar: string }> {
  return {
    mosque: { en: "The mosque", ar: "المسجد" },
    wudu: { en: "Wudu water drains. No toilet water.", ar: "ماء الوضوء ينزل. بدون ماء المراحيض." },
    trap: { en: "A filter catches hair and sand.", ar: "مصفاة تحبس الشعر والرمل." },
    valve: mode === "manual" ? { en: "The valve picks a side.", ar: "المحبس يختار جهة." } : { en: "The meter sends water to the thirstiest side.", ar: "العدّاد يرسل الماء للجهة الأعطش." },
    pipe: { en: "A buried pipe soaks the roots.", ar: "أنبوب مدفون يسقي الجذور." },
    side: { en: "A row of young trees.", ar: "صف من الأشجار الصغيرة." },
    farm: { en: "The farm next door: one more side.", ar: "المزرعة المجاورة: جهة إضافية." },
  };
}

function Box({ x, y, w, d, h, top, side, front, children }: { x: number; y: number; w: number; d: number; h: number; top: string; side: string; front: string; children?: React.ReactNode }) {
  const face = "absolute [backface-visibility:visible]";
  return (
    <div className="absolute [transform-style:preserve-3d]" style={{ left: 0, top: 0 }}>
      <div className={face} style={{ left: x, top: y - h, width: w, height: h, background: side, transformOrigin: "50% 100%", transform: "rotateX(-90deg)" }} />
      <div className={face} style={{ left: x, top: y + d - h, width: w, height: h, background: front, transformOrigin: "50% 100%", transform: "rotateX(-90deg)" }} />
      <div className={face} style={{ left: x - h, top: y, width: h, height: d, background: front, transformOrigin: "100% 50%", transform: "rotateY(90deg)" }} />
      <div className={face} style={{ left: x + w, top: y, width: h, height: d, background: side, transformOrigin: "0% 50%", transform: "rotateY(-90deg)" }} />
      <div className={face} style={{ left: x, top: y, width: w, height: d, background: top, transform: `translateZ(${h}px)` }}>
        {children}
      </div>
    </div>
  );
}

function Canopy({ wet }: { wet: boolean }) {
  return (
    <svg viewBox="-22 -22 44 44" width="44" height="44" aria-hidden>
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const r = (a * Math.PI) / 180;
        const c = (v: number) => Math.round(v * 10) / 10;
        return <path key={a} d={`M0 0 q${c(Math.cos(r + 0.5) * 10)} ${c(Math.sin(r + 0.5) * 10)} ${c(Math.cos(r) * 19)} ${c(Math.sin(r) * 19)}`} stroke={wet ? "#1F7A4D" : "#3F8455"} strokeWidth="5" fill="none" strokeLinecap="round" />;
      })}
      <circle r="3.5" fill="#7E5530" />
    </svg>
  );
}

/** Drops running along a route (SVG animateMotion: cheap and smooth). */
function Drops({ route, color = "#19B3B1" }: { route: number[][]; color?: string }) {
  const len = route.slice(1).reduce((a, p, k) => a + Math.hypot(p[0] - route[k][0], p[1] - route[k][1]), 0);
  const dur = len / 140;
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} r="5" fill={color} stroke="#FFF4DC" strokeWidth="1.2">
          <animateMotion dur={`${dur}s`} begin={`${(i * dur) / 4}s`} repeatCount="indefinite" path={path(route)} />
        </circle>
      ))}
    </>
  );
}

/** Stands up on a point of the ground and faces the camera. */
function Stand({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: React.ReactNode }) {
  return (
    <div className="absolute pointer-events-none [transform-style:preserve-3d]" style={{ left: x, top: y, transform: `translateZ(${z}px)` }}>
      <div style={{ transform: `rotateZ(${-TILT.z}deg) rotateX(${-TILT.x}deg)`, transformOrigin: "0 0" }}>
        <div className="-translate-x-1/2 -translate-y-full">{children}</div>
      </div>
    </div>
  );
}

function Tag({ x, y, z = 0, k, dir, tone = "plain", children }: { x: number; y: number; z?: number; k: number; dir: "ltr" | "rtl"; tone?: "plain" | "strong" | "focus"; children: React.ReactNode }) {
  const cls = tone === "focus" ? "bg-saffron text-indigo ring-4 ring-saffron/40" : tone === "strong" ? "bg-turq text-indigo" : "bg-cream text-indigo";
  return (
    <Stand x={x} y={y} z={z}>
      <span dir={dir} className={`block whitespace-nowrap rounded-full px-2.5 py-1 font-bold shadow ${cls}`} style={{ fontSize: Math.min(26, (tone === "focus" ? 15 : 13) / Math.max(k, 0.45)) }}>
        {children}
      </span>
    </Stand>
  );
}

function Person({ body = "#F4F1EA", cover = "#F4F1EA", head = "#9A6644", size = 1 }: { body?: string; cover?: string; head?: string; size?: number }) {
  return (
    <svg viewBox="0 0 20 40" width={15 * size} height={30 * size} aria-hidden>
      <rect x="4" y="13" width="12" height="25" rx="5" fill={body} stroke="#1B2559" strokeOpacity=".25" />
      <circle cx="10" cy="8" r="5.5" fill={head} />
      <path d="M4 9 a6 6 0 0 1 12 0 v5 h-12 z" fill={cover} stroke="#1B2559" strokeOpacity=".2" />
    </svg>
  );
}
const LOOKS = [{}, { body: "#22201F", cover: "#22201F" }, { cover: "#C8473B" }, { body: "#E7E2D6" }, { body: "#2F5DA8", cover: "#22201F", head: "#C99A70" }, {}];

export function MosqueWaterHero({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const reduce = !!useReducedMotion();
  const dir = ar ? ("rtl" as const) : ("ltr" as const);
  const T = (en: string, a: string) => (ar ? a : en);
  const [mode, setMode] = useState<Mode>("manual");
  const [farm, setFarm] = useState(false);
  const [wudu, setWudu] = useState(200);
  const [tree, setTree] = useState<"young" | "ghaf" | "grown">("young");
  const [active, setActive] = useState<Part | null>(null);
  const zones = zonesFor(farm);
  const litres = wudu * PER_WUDU;
  const share = litres / zones.length;

  // the story, then your turn
  const [story, setStory] = useState(0);
  const [playing, setPlaying] = useState(true);
  const free = story >= STORY_END;
  const built = story >= 2 || free; // before step 2 there is no filter, valve or pipe yet: water goes down the drain
  useEffect(() => {
    if (free || !playing) return;
    const id = setTimeout(() => setStory((s) => s + 1), story === 3 ? 7500 : 5000);
    return () => clearTimeout(id);
  }, [story, playing, free]);
  useEffect(() => {
    if (free) return;
    setFarm(story >= 6);
    setMode("manual");
  }, [story, free]);

  // live counter: one worshipper finishes wudu every LOOP / PEOPLE seconds
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setDone((n) => n + 1), (LOOP / PEOPLE) * 1000);
    return () => clearInterval(id);
  }, [reduce]);

  // fit the stage to the box
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.8);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / (e.contentRect.width < 560 ? 880 : 800))); // a little smaller on phones so edge labels stay inside
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // which side gets water: by hand = one side a day; smart = small batches to the side with least today
  const [tally, setTally] = useState<Partial<Record<Zone, number>>>({});
  const [day, setDay] = useState(0);
  const [now, setNow] = useState<Zone>("A");
  const [lastWet, setLastWet] = useState<Partial<Record<Zone, number>>>({ A: 0 });
  const nextDay = () => {
    const d = day + 1;
    const z = manualZone(zones, d);
    setDay(d);
    setNow(z);
    setTally({ [z]: litres });
    setLastWet((w) => ({ ...w, [z]: d }));
  };
  useEffect(() => {
    const zs = zonesFor(farm);
    const sh = litres / zs.length;
    setDay(0);
    setNow("A");
    setLastWet({ A: 0 });
    if (mode === "manual" || reduce) {
      setTally(mode === "smart" ? Object.fromEntries(zs.map((z) => [z, sh])) : { A: litres });
      return;
    }
    let t: Partial<Record<Zone, number>> = {};
    const step = () => {
      if (zs.reduce((a, z) => a + (t[z] ?? 0), 0) >= litres - 0.01) t = {};
      const z = nextZone(zs, t);
      t = { ...t, [z]: (t[z] ?? 0) + sh / 4 };
      setNow(z);
      setTally(t);
    };
    step();
    const id = setInterval(step, 1100);
    return () => clearInterval(id);
  }, [mode, farm, litres, reduce]);
  // story step 3 ("one side each day"): the days go by on their own
  const nextDayRef = useRef(nextDay);
  nextDayRef.current = nextDay;
  useEffect(() => {
    if (story !== 3 || reduce) return;
    const id = setInterval(() => nextDayRef.current(), 1800);
    return () => clearInterval(id);
  }, [story, reduce]);

  const labels = labelsFor(mode);
  const name = (z: Zone) => ZONE_NAME[z][lang];
  const tip = (id: Part) =>
    free
      ? {
          role: "button" as const,
          tabIndex: 0,
          "aria-label": labels[id][lang],
          onMouseEnter: () => setActive(id),
          onMouseLeave: () => setActive(null),
          onFocus: () => setActive(id),
          onBlur: () => setActive(null),
        }
      : {};
  const target = mode === "smart" ? share : litres;
  const unit = (l: number) => `${tree === "grown" ? grownPalms(l) : tree === "ghaf" ? ghafTrees(l) : youngPalms(l)}`;
  const unitWord = tree === "grown" ? T("grown palms in summer", "نخلة كبيرة في الصيف") : tree === "ghaf" ? T("mature Ghaf trees in July", "شجرة غاف كبيرة في يوليو") : T("young palms", "فسيلة صغيرة");
  const L = T("L", "لتر");

  // one sentence per step
  const lines = [
    T("Every day, people make wudu at the mosque.", "كل يوم، يتوضأ الناس في المسجد."),
    T("Today, all that water goes straight down the drain.", "اليوم، كل هذا الماء يذهب مباشرة إلى المجاري."),
    T("Instead, it is caught. A simple filter takes out hair and sand.", "بدلاً من ذلك، يُجمع. ومصفاة بسيطة تزيل الشعر والرمل."),
    T("A valve sends it to one side of the mosque. Each day, the next side.", "محبس يرسله إلى جهة من المسجد. وكل يوم، الجهة التالية."),
    T("A pipe under the ground waters the trees’ roots. No puddles.", "أنبوب تحت الأرض يسقي جذور الأشجار. بدون برك."),
    T(`${wudu} people a day ≈ ${litres.toLocaleString("en-US")} L ≈ water for ${youngPalms(litres)} young palms.`, `${wudu} شخص يومياً ≈ ${litres.toLocaleString("en-US")} لتر ≈ ماء ${youngPalms(litres)} فسيلة صغيرة.`),
    T("A farm next door? It can be one more side.", "مزرعة مجاورة؟ يمكن أن تكون جهة إضافية."),
  ];
  const focus: (Part | "drain" | null)[] = ["wudu", "drain", "trap", "valve", "pipe", null, "farm"];
  const f = free ? null : focus[story];
  const showDrops = story >= 2 || free;
  const flowing = showDrops && (now !== "farm" || farm);

  return (
    <div className="space-y-3">
      <div ref={box} className="relative w-full select-none" style={{ aspectRatio: "800 / 560" }} dir="ltr">
        <div className="absolute inset-0 [perspective:1600px] [perspective-origin:50%_30%]">
          <div className="absolute left-1/2 top-1/2" style={{ transform: `translate(-50%, -50%) scale(${k})`, width: W, height: H }}>
            <div className="twin-tilt relative [transform-style:preserve-3d]" style={{ width: W, height: H, transform: `rotateX(${TILT.x}deg) rotateZ(${TILT.z}deg)` }}>
              <div className="absolute" style={{ left: 0, top: H - 26, width: W, height: 26, background: "#A97A44", transformOrigin: "50% 100%", transform: "rotateX(90deg)" }} />
              <div className="absolute" style={{ left: -26, top: 0, width: 26, height: H, background: "#8F6236", transformOrigin: "100% 50%", transform: "rotateY(-90deg)" }} />

              {/* the ground: plot, farm, pipes, beds, drops */}
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="absolute inset-0" aria-hidden>
                <defs>
                  <pattern id="gravel" width="9" height="9" patternUnits="userSpaceOnUse">
                    <rect width="9" height="9" fill="#9C8E78" />
                    <circle cx="2.5" cy="2.5" r="1.8" fill="#B9AC95" />
                    <circle cx="7" cy="6.5" r="1.5" fill="#857761" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width={W} height={H} rx="18" fill="#E8C68E" />
                <rect x="16" y="16" width="452" height="428" rx="14" fill="#F2DDB0" stroke="#C9975A" strokeWidth="3" />
                <rect x="482" y="16" width="102" height="428" rx="14" fill="#E0BD84" stroke="#A97A44" strokeWidth="2" strokeDasharray="6 5" opacity={farm ? 1 : 0.5} />
                {/* today: the drain to the sewer */}
                <path d={path(DRAIN)} fill="none" stroke="#7D7466" strokeWidth="7" strokeLinejoin="round" opacity={story === 1 && !free ? 1 : built ? 0.12 : 0.5} strokeDasharray="10 6" />
                {/* the new pipes, once built */}
                {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                  const off = z === "farm" && !farm;
                  return <path key={z} d={path(ROUTE[z].slice(1, -1))} fill="none" stroke="#1B2559" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" opacity={!built ? 0 : off ? 0.25 : 1} strokeDasharray={off ? "8 6" : undefined} style={{ transition: "opacity 600ms" }} />;
                })}
                {built && <path d="M240 264 V292 M240 318 V323" stroke="#1B2559" strokeWidth="7" />}
                {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                  const b = BED[z];
                  const on = z !== "farm" || farm;
                  const wet = built && on && now === z;
                  return (
                    <g key={z} opacity={on ? 1 : 0.4}>
                      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill="url(#gravel)" />
                      {built && <path d={b.pipe} stroke={wet ? "#19B3B1" : "#1B2559"} strokeWidth="7" strokeLinecap="round" />}
                      {built && <path d={b.pipe} stroke="#E8C68E" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />}
                      {wet && !reduce && (
                        <path d={b.pipe} stroke="#BDEDEC" strokeWidth="16" strokeDasharray="3 11" strokeLinecap="round" opacity=".5">
                          <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="1s" repeatCount="indefinite" />
                        </path>
                      )}
                    </g>
                  );
                })}
                {!reduce && story === 1 && !free && <Drops route={DRAIN} color="#9A917F" />}
                {!reduce && flowing && <Drops key={`${now}-${day}`} route={ROUTE[now]} />}
                {built && (
                  <>
                    <circle cx={SPLIT[0]} cy={SPLIT[1]} r="17" fill={mode === "smart" ? "#19B3B1" : "#1B2559"} stroke="#FFF4DC" strokeWidth="3" />
                    <g style={{ transform: `rotate(${ANGLE[now]}deg)`, transformOrigin: `${SPLIT[0]}px ${SPLIT[1]}px`, transition: "transform 500ms cubic-bezier(.3,1.4,.5,1)" }}>
                      <path d={`M${SPLIT[0]} ${SPLIT[1]} h16`} stroke="#F2A900" strokeWidth="6" strokeLinecap="round" />
                    </g>
                    <circle cx={SPLIT[0]} cy={SPLIT[1]} r="4.5" fill="#FFF4DC" />
                  </>
                )}
              </svg>

              {built && <div {...tip("valve")} className="absolute rounded-full outline-none" style={{ left: SPLIT[0] - 22, top: SPLIT[1] - 22, width: 44, height: 44, transform: "translateZ(1px)" }} />}

              {/* sand over each bed: dark where it was just watered, drying over the next days */}
              {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                const b = BED[z];
                const on = z !== "farm" || farm;
                const wet = on && now === z;
                const since = !built || !on ? 9 : mode === "manual" ? (lastWet[z] === undefined ? 9 : day - lastWet[z]!) : wet ? 0 : 9;
                return (
                  <div
                    key={z}
                    {...tip(z === "farm" ? "farm" : "side")}
                    className="absolute rounded-[10px] outline-none"
                    style={{
                      left: b.x,
                      top: b.y,
                      width: b.w,
                      height: b.h,
                      opacity: on ? 1 : 0.45,
                      backgroundColor: ["#8E6236", "#A8784A", "#B98A54"][since] ?? "#C99A5B",
                      transition: "background-color 600ms, opacity 400ms",
                      backgroundImage: "radial-gradient(#B0824E 1.2px, transparent 1.4px)",
                      backgroundSize: "8px 8px",
                    }}
                  />
                );
              })}

              {/* palms */}
              {(["A", "B", "C", "farm"] as Zone[]).flatMap((z) =>
                BED[z].palms.map(([x, y]) => {
                  const on = z !== "farm" || farm;
                  return (
                    <div key={`${z}-${x}-${y}`} className="absolute pointer-events-none [transform-style:preserve-3d]" style={{ left: 0, top: 0 }}>
                      <div className="absolute" style={{ left: x - 3, top: y - PALM_H, width: 6, height: PALM_H, background: "#7E5530", transformOrigin: "50% 100%", transform: "rotateX(-90deg)", opacity: on ? 1 : 0.4 }} />
                      <div className="absolute" style={{ left: x - 3, top: y - PALM_H, width: 6, height: PALM_H, background: "#6B4526", transformOrigin: "50% 100%", transform: "rotateX(-90deg) rotateY(90deg)", opacity: on ? 1 : 0.4 }} />
                      <div className="absolute" style={{ left: x - 22, top: y - 22, width: 44, height: 44, transform: `translateZ(${PALM_H}px)`, opacity: on ? 1 : 0.4 }}>
                        <Canopy wet={built && on && now === z} />
                      </div>
                    </div>
                  );
                }),
              )}

              {/* the mosque, minaret, wudu block, filter box */}
              <div {...tip("mosque")} className="outline-none [transform-style:preserve-3d]">
                <Box x={140} y={60} w={200} d={170} h={56} top="#FFF4DC" side="#C9B58A" front="#D9C59A">
                  <svg viewBox="0 0 200 170" width="200" height="170" aria-hidden>
                    <circle cx="100" cy="82" r="52" fill="#0B7472" />
                    <circle cx="100" cy="82" r="48" fill="#19B3B1" />
                    <circle cx="86" cy="68" r="18" fill="#BDEDEC" opacity=".55" />
                    <circle cx="100" cy="82" r="6" fill="#F2A900" />
                  </svg>
                </Box>
                <Box x={308} y={66} w={28} d={28} h={118} top="#F2A900" side="#D18F00" front="#E39C00" />
              </div>
              <div {...tip("wudu")} className="outline-none [transform-style:preserve-3d]">
                <Box x={180} y={230} w={120} d={34} h={22} top="#2C3873" side="#1B2559" front="#232E66">
                  <div className="flex h-full items-center justify-around px-2">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="tap-blink h-3 w-3 rounded-full bg-[#BDEDEC]" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </Box>
              </div>
              {built && (
                <div {...tip("trap")} className="outline-none [transform-style:preserve-3d]">
                  <Box x={220} y={292} w={40} d={28} h={12} top="#F2A900" side="#C98A00" front="#DD9800" />
                </div>
              )}

              {/* worshippers: walk in, stop at the taps, go inside */}
              {!reduce &&
                Array.from({ length: PEOPLE }, (_, i) => (
                  <div key={i} className="wudu-walk absolute left-0 top-0 [transform-style:preserve-3d] will-change-transform" style={{ animationDelay: `-${(i * LOOP) / PEOPLE}s` }}>
                    <Stand x={0} y={0}>
                      <div className="wudu-fade" style={{ animationDelay: `-${(i * LOOP) / PEOPLE}s` }}>
                        <Person size={1.4} {...LOOKS[i]} />
                      </div>
                    </Stand>
                  </div>
                ))}
              {done > 0 && (
                <Stand x={262} y={250} z={40}>
                  <span key={done} className="twin-float block whitespace-nowrap rounded-full bg-turq text-indigo px-2 py-0.5 text-[13px] font-bold" dir={dir}>
                    +{PER_WUDU} {L}
                  </span>
                </Stand>
              )}
              {built && mode === "manual" && (
                <Stand x={SPLIT[0] + 34} y={SPLIT[1] + 14}>
                  <Person body="#5B6B8C" cover="#F4F1EA" size={1.15} />
                </Stand>
              )}

              {/* labels: side names once built; the part being talked about is highlighted */}
              {built &&
                zones.map((z) => (
                  <Tag key={z} k={k} dir={dir} x={BED[z].label[0]} y={BED[z].label[1]} z={z === "farm" ? 52 : 8} tone={f === "farm" && z === "farm" ? "focus" : now === z ? "strong" : "plain"}>
                    {name(z)}
                  </Tag>
                ))}
              <Tag k={k} dir={dir} x={240} y={252} z={64} tone={f === "wudu" ? "focus" : "plain"}>
                {T("Wudu", "الوضوء")}
              </Tag>
              {f === "drain" && (
                <Tag k={k} dir={dir} x={130} y={440} z={10} tone="focus">
                  {T("Drain → sewer", "تصريف ← مجاري")}
                </Tag>
              )}
              {f === "trap" && (
                <Tag k={k} dir={dir} x={240} y={300} z={30} tone="focus">
                  {T("Filter", "مصفاة")}
                </Tag>
              )}
              {f === "valve" && (
                <Tag k={k} dir={dir} x={SPLIT[0]} y={SPLIT[1]} z={26} tone="focus">
                  {T("Valve", "محبس")}
                </Tag>
              )}
              {f === "pipe" && (
                <Tag k={k} dir={dir} x={BED[now].label[0]} y={BED[now].label[1] - 120} z={58} tone="focus">
                  {T("Buried pipe", "أنبوب مدفون")}
                </Tag>
              )}
              {free && mode === "smart" && (
                <Tag k={k} dir={dir} x={176} y={378} z={50} tone="strong">
                  {Math.round(tally[now] ?? 0)} / {Math.round(share)} {L}
                </Tag>
              )}
            </div>
          </div>
        </div>

        {done > 0 && (
          <div className="absolute top-2 start-2 rounded-full bg-cream text-indigo px-3 min-h-10 grid place-items-center text-[15px] font-bold shadow tabular-nums" dir={dir}>
            {T(`👣 ${done} wudu · 💧 ${done * PER_WUDU} L`, `👣 ${done} وضوء · 💧 ${done * PER_WUDU} لتر`)}
          </div>
        )}
        {free && active && (
          <div className="absolute inset-x-3 bottom-1 flex justify-center pointer-events-none">
            <p key={active} dir={dir} className="twin-rise rounded-[14px] bg-cream text-indigo px-4 py-2 text-[16px] font-bold shadow-lg text-center max-w-md">
              {labels[active][lang]}
            </p>
          </div>
        )}
      </div>

      {/* the story: one sentence at a time */}
      {!free ? (
        <div className="rounded-[18px] bg-cream text-indigo p-4 sm:p-5" dir={dir}>
          <p key={story} className="twin-rise min-h-[3.2em] text-[21px] sm:text-[24px] font-bold leading-snug">
            <span className="text-indigo/50">{story + 1}/{STORY_END}</span> {lines[story]}
          </p>
          {story === 5 && <p className="text-[13px] text-indigo/70">{T("Example: 5 L per wudu, the middle of measured values (3–7 L). Young palm ~51 L a day.", "مثال: 5 لترات لكل وضوء، وسط القيم المقاسة (3–7). الفسيلة ~51 لتراً يومياً.")}</p>}
          <div className="mt-3 flex items-center gap-2">
            <button onClick={() => setStory((s) => Math.max(0, s - 1))} disabled={story === 0} className="press h-11 w-11 rounded-full border-2 border-indigo/25 text-[18px] disabled:opacity-30" aria-label={T("Back", "السابق")}>
              <span className="inline-block rtl:rotate-180">←</span>
            </button>
            <button onClick={() => setPlaying((p) => !p)} className="press h-11 w-11 rounded-full border-2 border-indigo/25 text-[14px]" aria-label={playing ? T("Pause", "إيقاف") : T("Play", "تشغيل")}>
              {playing ? "❚❚" : "▶"}
            </button>
            <div className="flex-1 flex gap-1.5 justify-center" aria-hidden>
              {Array.from({ length: STORY_END }, (_, i) => (
                <button key={i} tabIndex={-1} onClick={() => setStory(i)} className={`h-2.5 rounded-full transition-all ${i === story ? "w-7 bg-indigo" : "w-2.5 bg-indigo/25"}`} />
              ))}
            </div>
            <button onClick={() => setStory((s) => s + 1)} className="press min-h-11 px-5 rounded-full bg-indigo text-cream font-bold text-[16px]">
              {story === STORY_END - 1 ? T("Try it yourself", "جرّبها بنفسك") : <span className="inline-block rtl:rotate-180">→</span>}
            </button>
          </div>
        </div>
      ) : (
        controls()
      )}
    </div>
  );

  // the controls, shown after the story
  function controls() {
    return (
      <div className="rounded-[18px] bg-indigo-soft p-4 space-y-4" dir={dir}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[19px] font-bold">{T("Your turn: change anything.", "دورك: غيّر أي شيء.")}</p>
          <button onClick={() => setStory(0)} className="text-[14px] underline text-cream/85">
            {T("Watch the story again ↻", "شاهد القصة مرة أخرى ↻")}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-indigo p-1 text-[15px] font-bold" role="radiogroup" aria-label={T("How it runs", "طريقة التشغيل")}>
            {(
              [
                ["manual", T("✋ By hand", "✋ باليد")],
                ["smart", T("⏱ Smart meter", "⏱ عدّاد ذكي")],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={mode === id} onClick={() => setMode(id)} className={`rounded-full px-4 min-h-10 ${mode === id ? "bg-turq text-indigo" : "text-cream/85"}`}>
                {label}
              </button>
            ))}
          </div>
          {mode === "manual" && (
            <button onClick={nextDay} className="press rounded-full bg-saffron text-indigo px-4 min-h-10 font-bold text-[15px]">
              {T(`Day ${day + 1} · Next day ▸`, `اليوم ${day + 1} · اليوم التالي ◂`)}
            </button>
          )}
          <button onClick={() => setFarm((v) => !v)} aria-pressed={farm} className={`press rounded-full px-4 min-h-10 font-bold text-[15px] border-2 ${farm ? "bg-cream text-indigo border-cream" : "border-cream/40 text-cream/90"}`}>
            {farm ? "✓ " : "+ "}
            {T("Farm next door", "المزرعة المجاورة")}
          </button>
        </div>
        <p className="text-[16px] font-semibold text-turq">{mode === "manual" ? T("One side a day: a deep soak.", "جهة كل يوم: رية عميقة.") : T("The least-watered side goes next.", "الجهة الأقل ماءً تأخذ الدور.")}</p>

        <div className="space-y-1.5" role="group" aria-label={T("Litres today per side", "لترات اليوم لكل جهة")}>
          {zones.map((z) => {
            const v = tally[z] ?? 0;
            return (
              <div key={z} className="flex items-center gap-2 text-[14px]">
                <span className={`w-32 shrink-0 ${now === z ? "font-bold text-turq" : "text-cream/85"}`}>{name(z)}</span>
                <div className="flex-1 h-4 rounded-full bg-indigo overflow-hidden" dir={dir}>
                  <m.div className="h-full rounded-full bg-turq" initial={false} animate={{ width: `${Math.min(100, (v / target) * 100)}%` }} transition={{ duration: 0.5, ease: ease.out }} />
                </div>
                <span className="w-24 text-end tabular-nums" dir={dir}>
                  {Math.round(v)} {L}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-semibold">{T("Wudu today", "وضوء اليوم")}</span>
          <div className="inline-flex items-center rounded-full bg-indigo" dir="ltr">
            <button onClick={() => setWudu((w) => Math.max(50, w - 50))} className="press h-10 w-10 rounded-full text-[22px] font-bold" aria-label={T("Fewer", "أقل")}>
              −
            </button>
            <span className="min-w-14 text-center font-display text-[22px] text-turq tabular-nums">{wudu}</span>
            <button onClick={() => setWudu((w) => Math.min(800, w + 50))} className="press h-10 w-10 rounded-full text-[22px] font-bold" aria-label={T("More", "أكثر")}>
              +
            </button>
          </div>
          {(
            [
              [80, T("Small", "صغير")],
              [200, T("Town", "بلدة")],
              [400, T("Friday", "جمعة")],
            ] as const
          ).map(([n, label]) => (
            <button key={n} onClick={() => setWudu(n)} className={`press rounded-full px-3 min-h-9 text-[14px] font-semibold border ${wudu === n ? "bg-cream text-indigo border-cream" : "border-cream/30 text-cream/90"}`}>
              {label}
            </button>
          ))}
        </div>

        <div>
          <p className="text-[18px] leading-snug">
            <span className="font-display text-[30px] text-turq" dir={dir}>
              {litres.toLocaleString("en-US")} {L}
            </span>{" "}
            ≈{" "}
            <span className="font-display text-[30px] text-saffron" dir="ltr">
              {unit(litres)}
            </span>{" "}
            {unitWord}
          </p>
          <div className="mt-2 inline-flex flex-wrap rounded-full bg-indigo p-1 text-[13px] font-semibold" role="radiogroup" aria-label={T("Tree type", "نوع الشجر")}>
            {(
              [
                ["young", T("🌱 Young palms", "🌱 فسائل")],
                ["ghaf", T("🌳 Ghaf (July)", "🌳 غاف (يوليو)")],
                ["grown", T("🌴 Grown palms (summer)", "🌴 نخل كبير (صيف)")],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={tree === id} onClick={() => setTree(id)} className={`rounded-full px-3 min-h-9 ${tree === id ? "bg-cream text-indigo" : "text-cream/85"}`}>
                {label}
              </button>
            ))}
          </div>
          {farm && tree === "grown" && <p className="mt-2 text-[15px] text-saffron">{T("For big palms: only a small top-up.", "للنخل الكبير: إضافة صغيرة فقط.")}</p>}
        </div>

        <details className="text-[13px] text-cream/80">
          <summary className="cursor-pointer font-semibold">{T("ⓘ Example numbers, not measured yet. Where from?", "ⓘ مثال، لم يُقَس بعد. من أين الأرقام؟")}</summary>
          <p className="mt-2">
            {T(
              "5 L per wudu: the middle of measured values (3–7 L). Young palm ~51 L a day (field study, Qassim, 2005). Mature Ghaf ~53 L a day in July (Madinat Zayed, 2018). Grown palm ~180 L at the summer peak (ICBA / EAD). By hand, litres are estimated and bucket-checked.",
              "5 لترات لكل وضوء: وسط القيم المقاسة (3–7). الفسيلة ~51 لتراً يومياً (دراسة حقلية، القصيم 2005). الغاف الكبير ~53 لتراً يومياً في يوليو (مدينة زايد، 2018). النخلة الكبيرة ~180 لتراً في ذروة الصيف (إيكبا وهيئة البيئة). باليد: الكمية تقدير، ونتحقق بالسطل.",
            )}
          </p>
        </details>
      </div>
    );
  }
}
