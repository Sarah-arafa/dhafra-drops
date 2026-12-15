"use client";

import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { ease } from "@/lib/motion";
import { PER_WUDU, ZONE_NAME, ghafTrees, grownPalms, manualZone, nextZone, youngPalms, zonesFor, type Zone } from "@/lib/rotation";

// The mosque's plot as a 3D slab (CSS 3D, no WebGL): the valve sends wudu water to one side at a time.
// Wudu area → trap box → valve → each side in turn (by hand once a day, or a meter: the side with least today goes next).
// Numbers: ~5 L per wudu (middle of MEASURED 3–7 L); young palm ~51 L/day; mature Ghaf ~53 L/day in July; grown palm ~180 L/day at the summer peak. See src/lib/rotation.ts.

type Mode = "manual" | "smart";
type Part = "wudu" | "trap" | "valve" | "pipe" | "side" | "farm" | "mosque";

const W = 600;
const H = 460;
const TILT = { x: 56, z: -38 }; // the camera: fixed isometric-ish view
const SPLIT = [240, 340];
const ROUTE: Record<Zone, number[][]> = {
  A: [SPLIT, [77, 340], [77, 84]],
  B: [SPLIT, [405, 340], [405, 84]],
  C: [SPLIT, [240, 412], [330, 412]],
  farm: [SPLIT, [240, 360], [533, 360], [533, 70]],
};
const ANGLE: Record<Zone, number> = { A: 180, B: 0, C: 90, farm: 50 };
const BED: Record<Zone, { x: number; y: number; w: number; h: number; palms: number[][]; pipe: string; label: number[] }> = {
  A: { x: 34, y: 60, w: 86, h: 320, palms: [[77, 100], [77, 180], [77, 260], [77, 336]], pipe: "M77 372 V70", label: [77, 404] },
  B: { x: 362, y: 60, w: 86, h: 320, palms: [[405, 100], [405, 180], [405, 260], [405, 336]], pipe: "M405 372 V70", label: [405, 404] },
  C: { x: 140, y: 392, w: 200, h: 40, palms: [[172, 412], [240, 412], [308, 412]], pipe: "M150 412 H330", label: [300, 452] },
  farm: { x: 492, y: 64, w: 82, h: 366, palms: [[533, 104], [533, 184], [533, 264], [533, 344], [533, 412]], pipe: "M533 422 V70", label: [533, 452] },
};
const PALM_H = 44; // trunk height in scene px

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

// "Follow a drop": the four stops, in order
const TOUR: Part[] = ["wudu", "trap", "valve", "pipe"];

/** A box standing on the slab: top face + four walls, each a plain div turned into place. */
function Box({ x, y, w, d, h, top, side, front, children, onClick }: { x: number; y: number; w: number; d: number; h: number; top: string; side: string; front: string; children?: React.ReactNode; onClick?: () => void }) {
  const face = "absolute [backface-visibility:visible]";
  return (
    <div className="absolute [transform-style:preserve-3d]" style={{ left: 0, top: 0, cursor: onClick ? "pointer" : undefined }} onClick={onClick}>
      {/* north + south walls stand up from their bottom edge */}
      <div className={face} style={{ left: x, top: y - h, width: w, height: h, background: side, transformOrigin: "50% 100%", transform: "rotateX(-90deg)" }} />
      <div className={face} style={{ left: x, top: y + d - h, width: w, height: h, background: front, transformOrigin: "50% 100%", transform: "rotateX(-90deg)" }} />
      {/* west + east walls stand up from their inner edge */}
      <div className={face} style={{ left: x - h, top: y, width: h, height: d, background: front, transformOrigin: "100% 50%", transform: "rotateY(90deg)" }} />
      <div className={face} style={{ left: x + w, top: y, width: h, height: d, background: side, transformOrigin: "0% 50%", transform: "rotateY(-90deg)" }} />
      <div className={face} style={{ left: x, top: y, width: w, height: d, background: top, transform: `translateZ(${h}px)` }}>
        {children}
      </div>
    </div>
  );
}

/** A palm seen from above, as the canopy drawn on a flat card. */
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
      r="5"
      fill="#19B3B1"
      stroke="#FFF4DC"
      strokeWidth="1.2"
      initial={{ cx: route[0][0], cy: route[0][1], opacity: 0 }}
      animate={{ cx: route.map((p) => p[0]), cy: route.map((p) => p[1]), opacity: route.map((_, k) => (k === n - 1 ? 0 : 1)) }}
      transition={{ duration: total / 150, delay: i * 0.45, repeat: Infinity, ease: "linear", times }}
    />
  );
}

/** Something that stands up on a point of the ground and faces the camera. */
function Stand({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: React.ReactNode }) {
  return (
    <div className="absolute pointer-events-none [transform-style:preserve-3d]" style={{ left: x, top: y, transform: `translateZ(${z}px)` }}>
      <div style={{ transform: `rotateZ(${-TILT.z}deg) rotateX(${-TILT.x}deg)`, transformOrigin: "0 0" }}>
        <div className="-translate-x-1/2 -translate-y-full">{children}</div>
      </div>
    </div>
  );
}

/** A little person: white kandura and ghutra by default. */
function Person({ body = "#F4F1EA", cover = "#F4F1EA", head = "#9A6644", size = 1 }: { body?: string; cover?: string; head?: string; size?: number }) {
  return (
    <svg viewBox="0 0 20 40" width={15 * size} height={30 * size} aria-hidden>
      <rect x="4" y="13" width="12" height="25" rx="5" fill={body} stroke="#1B2559" strokeOpacity=".25" />
      <circle cx="10" cy="8" r="5.5" fill={head} />
      <path d="M4 9 a6 6 0 0 1 12 0 v5 h-12 z" fill={cover} stroke="#1B2559" strokeOpacity=".2" />
    </svg>
  );
}

// a worshipper's walk: in from the street, stop at the wudu taps, then into the mosque
const WALK = { left: [350, 350, 292, 292, 350, 350], top: [478, 288, 278, 278, 248, 214], times: [0, 0.3, 0.4, 0.66, 0.8, 1] };
const LOOP = 12; // seconds per worshipper
const PEOPLE = 6;

export function MosqueWaterHero({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const reduce = !!useReducedMotion();
  const [mode, setMode] = useState<Mode>("smart");
  const [farm, setFarm] = useState(true);
  const [wudu, setWudu] = useState(200);
  const [tree, setTree] = useState<"young" | "ghaf" | "grown">("young");
  const [active, setActive] = useState<Part | null>(null);
  // the live twin: worshippers keep arriving; each wudu adds ~5 L
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const first = setTimeout(() => setDone(1), LOOP * 0.66 * 1000);
    const id = setInterval(() => setDone((n) => n + 1), (LOOP / PEOPLE) * 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [reduce]);
  const zones = zonesFor(farm);
  const litres = wudu * PER_WUDU;
  const share = litres / zones.length;

  // fit the 3D stage to the width of its box
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.8);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / 800));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the live demo: smart = small batches go to whichever side has had least today; manual = one whole side per day
  const [tally, setTally] = useState<Partial<Record<Zone, number>>>({});
  const [day, setDay] = useState(0);
  const [now, setNow] = useState<Zone>("A");
  const [lastWet, setLastWet] = useState<Partial<Record<Zone, number>>>({ A: 0 }); // by hand: the day each side was last soaked
  const [tour, setTour] = useState(0); // "Follow a drop": 0 = off, 1–4 = stop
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
    if (reduce) {
      setTally(mode === "smart" ? Object.fromEntries(zs.map((z) => [z, sh])) : { A: litres });
      return;
    }
    setLastWet({ A: 0 });
    if (mode === "manual") {
      setTally({ A: litres }); // by hand: one side a day, the next one when you press "Next day"
      return;
    }
    let t: Partial<Record<Zone, number>> = {};
    const step = () => {
      if (zs.reduce((a, z) => a + (t[z] ?? 0), 0) >= litres - 0.01) t = {}; // a new day
      const z = nextZone(zs, t);
      t = { ...t, [z]: (t[z] ?? 0) + sh / 4 };
      setNow(z);
      setTally(t);
    };
    step();
    const id = setInterval(step, 1100);
    return () => clearInterval(id);
  }, [mode, farm, litres, reduce]);

  const labels = labelsFor(mode);
  const dir = ar ? ("rtl" as const) : ("ltr" as const);
  const name = (z: Zone) => ZONE_NAME[z][lang];
  const tip = (id: Part) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": labels[id][lang],
    onMouseEnter: () => setActive(id),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(id),
    onBlur: () => setActive(null),
  });
  const flowing = now !== "farm" || farm;
  // a label that always faces the camera (undo the stage's turn), placed at a point in the scene
  const Billboard = ({ x, y, z = 0, children, strong }: { x: number; y: number; z?: number; children: React.ReactNode; strong?: boolean }) => (
    <div className="absolute pointer-events-none [transform-style:preserve-3d]" style={{ left: x, top: y, transform: `translateZ(${z}px)` }}>
      <div style={{ transform: `rotateZ(${-TILT.z}deg) rotateX(${-TILT.x}deg)`, transformOrigin: "0 0" }}>
        <span dir={dir} className={`block -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full px-2.5 py-1 font-bold shadow ${strong ? "bg-turq text-indigo" : "bg-cream text-indigo"}`} style={{ fontSize: Math.min(26, 13 / Math.max(k, 0.45)) }}>
          {children}
        </span>
      </div>
    </div>
  );

  // how much of today's target each side has had: a full share fills its bar
  const target = mode === "smart" ? share : litres;
  const unit = (l: number) => `${tree === "grown" ? grownPalms(l) : tree === "ghaf" ? ghafTrees(l) : youngPalms(l)}`;
  const unitWord =
    tree === "grown" ? (ar ? "نخلة كبيرة في الصيف" : "grown palms in summer") : tree === "ghaf" ? (ar ? "شجرة غاف كبيرة في يوليو" : "mature Ghaf trees in July") : ar ? "فسيلة صغيرة" : "young palms";

  return (
    <div className="space-y-3">
      {/* the 3D scene */}
      <div ref={box} className="relative w-full select-none" style={{ aspectRatio: "800 / 560" }} dir="ltr">
        <div className="absolute inset-0 [perspective:1600px] [perspective-origin:50%_30%]">
          <div className="absolute left-1/2 top-1/2" style={{ transform: `translate(-50%, -50%) scale(${k})`, width: W, height: H }}>
            <m.div
              className="relative [transform-style:preserve-3d]"
              style={{ width: W, height: H }}
              initial={reduce ? false : { rotateX: 30, rotateZ: -20 }}
              animate={{ rotateX: TILT.x, rotateZ: TILT.z }}
              transition={{ duration: 1.1, ease: ease.out }}
            >
              {/* slab edges (the ground has thickness) */}
              <div className="absolute" style={{ left: 0, top: H - 26, width: W, height: 26, background: "#A97A44", transformOrigin: "50% 100%", transform: "rotateX(90deg)" }} />
              <div className="absolute" style={{ left: -26, top: 0, width: 26, height: H, background: "#8F6236", transformOrigin: "100% 50%", transform: "rotateY(-90deg)" }} />

              {/* the ground, drawn flat: plot, farm, pipes, and what lies under each bed's sand */}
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
                {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                  const d = ROUTE[z]
                    .slice(0, -1)
                    .map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`)
                    .join(" ");
                  const off = z === "farm" && !farm;
                  return <path key={z} d={d} fill="none" stroke="#1B2559" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" opacity={off ? 0.25 : 1} strokeDasharray={off ? "8 6" : undefined} />;
                })}
                {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                  const b = BED[z];
                  const on = z !== "farm" || farm;
                  const wet = on && now === z;
                  return (
                    <g key={z} opacity={on ? 1 : 0.4}>
                      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill="url(#gravel)" />
                      {b.palms.map(([x, y]) => (
                        <g key={`${x}-${y}`}>
                          <circle cx={x} cy={y} r="22" fill="#6B4526" opacity=".35" />
                          {[0, 1, 2, 3, 4, 5].map((r) => (
                            <path key={r} d={`M${x} ${y} l${Math.round(Math.cos(r) * 20)} ${Math.round(Math.sin(r) * 20)}`} stroke="#5E3B1C" strokeWidth="2" opacity=".7" />
                          ))}
                        </g>
                      ))}
                      <path d={b.pipe} stroke={wet ? "#19B3B1" : "#1B2559"} strokeWidth="7" strokeLinecap="round" />
                      <path d={b.pipe} stroke="#E8C68E" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
                      {wet && !reduce && (
                        <m.path d={b.pipe} stroke="#BDEDEC" strokeWidth="16" strokeDasharray="3 11" strokeLinecap="round" opacity=".5" animate={{ strokeDashoffset: [0, -28] }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
                      )}
                    </g>
                  );
                })}
                {flowing && [0, 1, 2, 3].map((i) => <Droplet key={`${now}-${day}-${i}`} route={ROUTE[now]} i={i} reduce={reduce} />)}
                {/* the valve: its handle points at the side being watered */}
                <circle cx={SPLIT[0]} cy={SPLIT[1]} r="17" fill={mode === "smart" ? "#19B3B1" : "#1B2559"} stroke="#FFF4DC" strokeWidth="3" />
                <m.g initial={false} animate={{ rotate: ANGLE[now] }} transition={{ type: "spring", stiffness: 160, damping: 16 }} style={{ originX: `${SPLIT[0]}px`, originY: `${SPLIT[1]}px` }}>
                  <path d={`M${SPLIT[0]} ${SPLIT[1]} h16`} stroke="#F2A900" strokeWidth="6" strokeLinecap="round" />
                </m.g>
                <circle cx={SPLIT[0]} cy={SPLIT[1]} r="4.5" fill="#FFF4DC" />
                <path d="M240 264 V292 M240 318 V323" stroke="#1B2559" strokeWidth="7" />
              </svg>

              {/* hit areas on the ground for the valve and pipes */}
              <div {...tip("valve")} className="absolute rounded-full outline-none" style={{ left: SPLIT[0] - 22, top: SPLIT[1] - 22, width: 44, height: 44, transform: "translateZ(1px)" }} />

              {/* the sand over each bed: darker where it is being watered */}
              {(["A", "B", "C", "farm"] as Zone[]).map((z) => {
                const b = BED[z];
                const on = z !== "farm" || farm;
                const wet = on && now === z;
                return (
                  <m.div
                    key={z}
                    {...tip(z === "farm" ? "farm" : "side")}
                    className="absolute rounded-[10px] outline-none"
                    style={{
                      left: b.x,
                      top: b.y,
                      width: b.w,
                      height: b.h,
                      backgroundColor: (() => {
                        if (!on) return "#C99A5B";
                        const since = mode === "manual" ? (lastWet[z] === undefined ? 9 : day - lastWet[z]!) : wet ? 0 : 9;
                        return ["#8E6236", "#A8784A", "#B98A54"][since] ?? "#C99A5B";
                      })(),
                      transition: "background-color 600ms",
                      backgroundImage: "radial-gradient(#B0824E 1.2px, transparent 1.4px)",
                      backgroundSize: "8px 8px",
                    }}
                    initial={false}
                    animate={{ opacity: on ? 1 : 0.45 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18 }}
                  />
                );
              })}

              {/* palms: trunks stand up, canopies float above */}
              {(["A", "B", "C", "farm"] as Zone[]).flatMap((z) =>
                BED[z].palms.map(([x, y]) => {
                  const on = z !== "farm" || farm;
                  return (
                    <div key={`${z}-${x}-${y}`} className="absolute pointer-events-none [transform-style:preserve-3d]" style={{ left: 0, top: 0 }}>
                      <div className="absolute" style={{ left: x - 3, top: y - PALM_H, width: 6, height: PALM_H, background: "#7E5530", transformOrigin: "50% 100%", transform: "rotateX(-90deg)", opacity: on ? 1 : 0.4 }} />
                      <div className="absolute" style={{ left: x - 3, top: y - PALM_H, width: 6, height: PALM_H, background: "#6B4526", transformOrigin: "50% 100%", transform: "rotateX(-90deg) rotateY(90deg)", opacity: on ? 1 : 0.4 }} />
                      <div className="absolute transition-opacity duration-500" style={{ left: x - 22, top: y - 22, width: 44, height: 44, transform: `translateZ(${PALM_H}px)`, opacity: on ? 1 : 0.4 }}>
                        <Canopy wet={on && now === z} />
                      </div>
                    </div>
                  );
                }),
              )}

              {/* the mosque, minaret, wudu block and trap box stand on the ground */}
              <div {...tip("mosque")} className="outline-none [transform-style:preserve-3d]">
                <Box x={140} y={60} w={200} d={170} h={56} top="#FFF4DC" side="#C9B58A" front="#D9C59A">
                  <svg viewBox="0 0 200 170" width="200" height="170" aria-hidden>
                    <circle cx="100" cy="82" r="52" fill="#0B7472" />
                    <circle cx="100" cy="82" r="48" fill="#19B3B1" />
                    <circle cx="86" cy="68" r="18" fill="#BDEDEC" opacity=".55" />
                    <circle cx="100" cy="82" r="6" fill="#F2A900" />
                    <path d="M88 0 a12 12 0 0 0 24 0 Z" fill="#E2CFA4" />
                  </svg>
                </Box>
                <Box x={308} y={66} w={28} d={28} h={118} top="#F2A900" side="#D18F00" front="#E39C00" />
              </div>
              <div {...tip("wudu")} className="outline-none [transform-style:preserve-3d]">
                <Box x={180} y={230} w={120} d={34} h={22} top="#2C3873" side="#1B2559" front="#232E66">
                  <div className="flex h-full items-center justify-around px-2">
                    {[0, 1, 2, 3].map((i) =>
                      reduce ? (
                        <span key={i} className="h-3 w-3 rounded-full bg-[#BDEDEC]" />
                      ) : (
                        <m.span key={i} className="h-3 w-3 rounded-full bg-[#BDEDEC]" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} />
                      ),
                    )}
                  </div>
                </Box>
              </div>
              <div {...tip("trap")} className="outline-none [transform-style:preserve-3d]">
                <Box x={220} y={292} w={40} d={28} h={12} top="#F2A900" side="#C98A00" front="#DD9800" />
              </div>

              {/* worshippers walking in to make wudu */}
              {!reduce &&
                Array.from({ length: PEOPLE }, (_, i) => (
                  <m.div
                    key={i}
                    className="absolute [transform-style:preserve-3d]"
                    style={{ left: WALK.left[0], top: WALK.top[0] }}
                    animate={{ left: WALK.left, top: WALK.top }}
                    transition={{ duration: LOOP, delay: (i * LOOP) / PEOPLE, repeat: Infinity, ease: "linear", times: WALK.times }}
                  >
                    <Stand x={0} y={0}>
                      <m.div animate={{ opacity: [0, 1, 1, 1, 1, 0] }} transition={{ duration: LOOP, delay: (i * LOOP) / PEOPLE, repeat: Infinity, times: [0, 0.06, 0.4, 0.66, 0.94, 1] }}>
                        <Person size={1.4} {...[{}, { body: "#22201F", cover: "#22201F" }, { cover: "#C8473B" }, { body: "#E7E2D6" }, { body: "#2F5DA8", cover: "#22201F", head: "#C99A70" }, {}][i]} />
                      </m.div>
                    </Stand>
                  </m.div>
                ))}
              {/* +5 L each time someone finishes wudu */}
              {done > 0 && (
                <Stand x={262} y={250} z={40}>
                  <span key={done} className="twin-float block whitespace-nowrap rounded-full bg-turq text-indigo px-2 py-0.5 text-[13px] font-bold" dir={dir}>
                    +{PER_WUDU} {ar ? "لتر" : "L"}
                  </span>
                </Stand>
              )}
              {/* by hand: the caretaker stands at the valve */}
              {mode === "manual" && (
                <Stand x={SPLIT[0] + 34} y={SPLIT[1] + 14}>
                  <m.div key={day} initial={reduce ? false : { y: -6 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
                    <Person body="#5B6B8C" cover="#F4F1EA" size={1.15} />
                  </m.div>
                </Stand>
              )}

              {/* labels that face the camera */}
              {zones.map((z) => (
                <Billboard key={z} x={BED[z].label[0]} y={BED[z].label[1]} z={8} strong={now === z}>
                  {name(z)}
                </Billboard>
              ))}
              <Billboard x={240} y={252} z={64}>
                {ar ? "الوضوء" : "Wudu"}
              </Billboard>
              {tour > 0 &&
                (() => {
                  const at: Record<string, [number, number, number]> = { wudu: [240, 230, 70], trap: [240, 292, 30], valve: [SPLIT[0], SPLIT[1], 14], pipe: [BED[now].label[0], BED[now].label[1] - 40, 20] };
                  const [x, y, z] = at[TOUR[tour - 1]];
                  return (
                    <Billboard x={x} y={y} z={z} strong>
                      <span dir="ltr">{"①②③④"[tour - 1]}</span>
                    </Billboard>
                  );
                })()}
              {mode === "smart" && (
                <Billboard x={176} y={378} z={50} strong>
                  <span dir={dir}>
                    {Math.round(tally[now] ?? 0)} / {Math.round(share)} {ar ? "لتر" : "L"}
                  </span>
                </Billboard>
              )}
            </m.div>
          </div>
        </div>


        {done > 0 && (
          <div className="absolute top-2 start-2 rounded-full bg-cream text-indigo px-3 min-h-11 grid place-items-center text-[15px] font-bold shadow tabular-nums" dir={dir}>
            {ar ? `👣 ${done} وضوء · 💧 ${done * PER_WUDU} لتر` : `👣 ${done} wudu · 💧 ${done * PER_WUDU} L`}
          </div>
        )}
        <div aria-live="polite" className="absolute inset-x-3 bottom-1 flex justify-center pointer-events-none">
          {(tour > 0 || active) && (
            <p key={tour || active} dir={dir} className="twin-rise rounded-[14px] bg-cream text-indigo px-4 py-2 text-[16px] font-bold shadow-lg text-center max-w-md">
              {labels[tour > 0 ? TOUR[tour - 1] : active!][lang]}
            </p>
          )}
        </div>
        <div className="absolute top-2 end-2" dir={dir}>
          <button onClick={() => setTour((t) => (t + 1) % (TOUR.length + 1))} className="press rounded-full bg-saffron text-indigo px-4 min-h-11 text-[15px] font-bold shadow">
            {tour === 0 ? (ar ? "تابع قطرة ◂" : "Follow a drop ▸") : tour < TOUR.length ? (ar ? `${tour}/4 · التالي ◂` : `${tour}/4 · Next ▸`) : ar ? "انتهى ✓" : "Done ✓"}
          </button>
        </div>
      </div>

      {/* controls: few words, everything is a tap */}
      <div className="rounded-[18px] bg-indigo-soft p-4 space-y-4" dir={dir}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-indigo p-1 text-[15px] font-bold" role="radiogroup" aria-label={ar ? "طريقة التشغيل" : "How it runs"}>
            {(
              [
                ["manual", ar ? "✋ باليد" : "✋ By hand"],
                ["smart", ar ? "⏱ عدّاد ذكي" : "⏱ Smart meter"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={mode === id} onClick={() => setMode(id)} className={`rounded-full px-4 min-h-10 ${mode === id ? "bg-turq text-indigo" : "text-cream/85"}`}>
                {label}
              </button>
            ))}
          </div>
          {mode === "manual" && (
            <button onClick={nextDay} className="press rounded-full bg-saffron text-indigo px-4 min-h-10 font-bold text-[15px]">
              {ar ? `اليوم ${day + 1} · اليوم التالي ◂` : `Day ${day + 1} · Next day ▸`}
            </button>
          )}
          <button onClick={() => setFarm((f) => !f)} aria-pressed={farm} className={`press rounded-full px-4 min-h-10 font-bold text-[15px] border-2 ${farm ? "bg-cream text-indigo border-cream" : "border-cream/40 text-cream/90"}`}>
            {farm ? "✓ " : "+ "}
            {ar ? "المزرعة المجاورة" : "Farm next door"}
          </button>
        </div>
        <p className="text-[16px] font-semibold text-turq">
          {mode === "manual" ? (ar ? "جهة كل يوم: رية عميقة." : "One side a day: a deep soak.") : ar ? "الجهة الأقل ماءً تأخذ الدور." : "The least-watered side goes next."}
        </p>

        {/* today's litres per side: a full bar = that side's share for today */}
        <div className="space-y-1.5" role="group" aria-label={ar ? "لترات اليوم لكل جهة" : "Litres today per side"}>
          {zones.map((z) => {
            const v = tally[z] ?? 0;
            return (
              <div key={z} className="flex items-center gap-2 text-[14px]">
                <span className={`w-32 shrink-0 ${now === z ? "font-bold text-turq" : "text-cream/85"}`}>{name(z)}</span>
                <div className="flex-1 h-4 rounded-full bg-indigo overflow-hidden" dir={dir}>
                  <m.div className="h-full rounded-full bg-turq" initial={false} animate={{ width: `${Math.min(100, (v / target) * 100)}%` }} transition={{ duration: 0.5, ease: ease.out }} />
                </div>
                <span className="w-24 text-end tabular-nums" dir={dir}>
                  {Math.round(v)} {ar ? "لتر" : "L"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-semibold">{ar ? "وضوء اليوم" : "Wudu today"}</span>
          <div className="inline-flex items-center rounded-full bg-indigo" dir="ltr">
            <button onClick={() => setWudu((w) => Math.max(50, w - 50))} className="press h-10 w-10 rounded-full text-[22px] font-bold" aria-label={ar ? "أقل" : "Fewer"}>
              −
            </button>
            <span className="min-w-14 text-center font-display text-[22px] text-turq tabular-nums">{wudu}</span>
            <button onClick={() => setWudu((w) => Math.min(800, w + 50))} className="press h-10 w-10 rounded-full text-[22px] font-bold" aria-label={ar ? "أكثر" : "More"}>
              +
            </button>
          </div>
          {(
            [
              [80, ar ? "صغير" : "Small"],
              [200, ar ? "بلدة" : "Town"],
              [400, ar ? "جمعة" : "Friday"],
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
              {litres.toLocaleString("en-US")} {ar ? "لتر" : "L"}
            </span>{" "}
            ≈{" "}
            <span className="font-display text-[30px] text-saffron" dir="ltr">
              {unit(litres)}
            </span>{" "}
            {unitWord}
          </p>
          <div className="mt-2 inline-flex rounded-full bg-indigo p-1 text-[13px] font-semibold" role="radiogroup" aria-label={ar ? "نوع الشجر" : "Tree type"}>
            {(
              [
                ["young", ar ? "🌱 فسائل" : "🌱 Young palms"],
                ["ghaf", ar ? "🌳 غاف (يوليو)" : "🌳 Ghaf (July)"],
                ["grown", ar ? "🌴 نخل كبير (صيف)" : "🌴 Grown palms (summer)"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={tree === id} onClick={() => setTree(id)} className={`rounded-full px-3 min-h-9 ${tree === id ? "bg-cream text-indigo" : "text-cream/85"}`}>
                {label}
              </button>
            ))}
          </div>
          {farm && tree === "grown" && <p className="mt-2 text-[15px] text-saffron">{ar ? "للنخل الكبير: إضافة صغيرة فقط." : "For big palms: only a small top-up."}</p>}
        </div>

        <details className="text-[13px] text-cream/80">
          <summary className="cursor-pointer font-semibold">{ar ? "ⓘ مثال، لم يُقَس بعد. من أين الأرقام؟" : "ⓘ Example numbers, not measured yet. Where from?"}</summary>
          <p className="mt-2">
            {ar
              ? "5 لترات لكل وضوء: وسط القيم المقاسة (3–7). الفسيلة ~51 لتراً يومياً (دراسة حقلية، القصيم 2005). الغاف الكبير ~53 لتراً يومياً في يوليو (مدينة زايد، 2018). النخلة الكبيرة ~180 لتراً في ذروة الصيف (إيكبا وهيئة البيئة). باليد: الكمية تقدير، ونتحقق بالسطل."
              : "5 L per wudu: the middle of measured values (3–7 L). Young palm ~51 L a day (field study, Qassim, 2005). Mature Ghaf ~53 L a day in July (Madinat Zayed, 2018). Grown palm ~180 L at the summer peak (ICBA / EAD). By hand, litres are estimated and bucket-checked."}
          </p>
        </details>
      </div>
    </div>
  );
}
