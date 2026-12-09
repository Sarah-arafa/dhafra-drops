"use client";

import { use, useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Odometer, Plot, TankerRow, Verdict } from "@/components/Plan";
import { PhotoDrop } from "@/components/PhotoDrop";
import { ReportCard } from "@/components/ReportCard";
import { Btn, SheetHeading } from "@/components/Shell";
import { BONUS_POINTS, daysBetween, fmt, intervals, leaguePoints, photoStreak, summarise } from "@/lib/calc";
import { compressPhoto, today, uid, update, useStore } from "@/lib/store";
import { baselineMessage, LANGUAGES, ownerMessage, tipFor } from "@/lib/tips";
import type { BonusType } from "@/lib/types";

const BONUS_LABEL: Record<BonusType, string> = {
  leak_fix: "Fixed a leak",
  tank_cover: "Covered an open tank",
  drops_connected: "Connected AC water to young palms",
};

/** UAE mobile in any format → "9715XXXXXXXX" for wa.me, or "" if it isn't one. */
function waNumber(raw: string) {
  let d = raw.replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632)).replace(/\D/g, "");
  if (d.startsWith("00971")) d = d.slice(5);
  else if (d.startsWith("971")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? `971${d}` : "";
}

/** Preview of a WhatsApp text (not sent yet), with copy + open buttons. */
function Bubble({ text, label, rtl, to = "" }: { text: string; label: string; rtl?: boolean; to?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-2">
      <p className="maplabel text-[14px] text-ink/80">{label}</p>
      <div className="relative max-w-sm rounded-[12px] rounded-ss-[2px] bg-[#F6F1E6] border border-ink/20 px-4 py-3">
        <p dir={rtl ? "rtl" : "ltr"} lang={rtl ? "ar" : undefined} className="whitespace-pre-wrap text-[16px] leading-relaxed">
          {text}
        </p>
        <p className="mt-1 text-end text-[12px] text-ink/75">draft · not sent</p>
      </div>
      <div className="flex gap-2">
        <Btn variant="quiet" className="text-[14px]" onClick={() => navigator.clipboard.writeText(text).then(() => (setDone(true), setTimeout(() => setDone(false), 1500)))}>
          {done ? "Copied ✓" : "Copy text"}
        </Btn>
        <a className="press inline-flex items-center min-h-11 px-4 rounded-doc border border-palm text-palm text-[14px] font-medium" target="_blank" rel="noreferrer" href={`https://wa.me/${to}?text=${encodeURIComponent(text)}`}>
          Open in WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function FarmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const s = useStore();
  const farm = s.farms.find((f) => f.id === id);
  const [reading, setReading] = useState({ date: "", value: "", photo: "" });
  const [bonus, setBonus] = useState({ type: "leak_fix" as BonusType, note: "", photo: "" });
  const [cardLang, setCardLang] = useState<"en" | "ar">("en");
  useEffect(() => setReading((r) => (r.date ? r : { ...r, date: today() })), []);

  if (!farm) return <p>Farm not found.</p>;

  const sum = summarise(farm, s.readings);
  const iv = intervals(farm, s.readings);
  const readings = s.readings.filter((r) => r.farmId === farm.id).sort((a, b) => b.date.localeCompare(a.date));
  const last = readings[0];
  const myBonus = s.bonus.filter((b) => b.farmId === farm.id);
  const points = leaguePoints(sum, myBonus.filter((b) => b.approved));
  const lang = LANGUAGES.find((l) => l.code === farm.workerLanguage);
  const tip = tipFor(farm.workerLanguage, readings.length);
  const firstDate = readings.at(-1)?.date;
  const weeksIn = firstDate && reading.date ? Math.min(farm.baselineWeeks, Math.floor(daysBetween(firstDate, reading.date) / 7) + 1) : 1;
  const msg =
    sum.latest && sum.baselinePerWeek && sum.latestPerWeek !== undefined && sum.pctChange !== undefined
      ? { code: farm.code, weekEnding: sum.latest.to, usedM3: sum.latestPerWeek, baseM3: sum.baselinePerWeek, pct: sum.pctChange }
      : null;
  const sent = s.sentReports.some((r) => r.farmId === farm.id && r.week === sum.latest?.to);
  const ownerWa = waNumber(farm.ownerContact);
  const workerWa = waNumber(farm.workerContact);

  // reading checks: meters only go up, and an extra digit makes a "900% more" report
  const value = parseFloat(reading.value);
  const validNumber = Number.isFinite(value) && value >= 0;
  const lower = validNumber && last && value < last.readingM3;
  const daysSince = last && reading.date ? daysBetween(last.date, reading.date) : 0;
  const weekRate = last && daysSince > 0 && validNumber ? ((value - last.readingM3) / daysSince) * 7 : undefined;
  const spike = weekRate !== undefined && sum.baselinePerWeek !== undefined && weekRate > sum.baselinePerWeek * 2.5;
  const warning = lower
    ? `Lower than the last reading (${last!.readingM3}). Meters only go up: check the photo.`
    : spike
      ? `That is about ${fmt(weekRate!, 0)} m³ a week, over 2.5× this farm's usual ${fmt(sum.baselinePerWeek!, 0)}. Check for an extra digit.`
      : null;

  const streak = photoStreak(farm, s.readings);
  const statement = msg
    ? `Used ${Math.round(msg.usedM3)} m³ in the week to ${msg.weekEnding}: ${msg.pct < 0 ? `${Math.abs(Math.round(msg.pct * 100))}% less than` : msg.pct > 0 ? `${Math.round(msg.pct * 100)}% more than` : "the same as"} its usual ${Math.round(msg.baseM3)} m³.`
    : `First 3 weeks: week ${Math.max(weeksIn, 1)} of ${farm.baselineWeeks}. The first comparison comes after ${farm.baselineWeeks} weeks of meter photos.`;

  return (
    <div className="space-y-14">
      {/* the farm, drawn */}
      <section className="grid gap-8 lg:grid-cols-[1fr_1.1fr] items-center">
        <div className="plan border border-ink/30 p-6">
          <Plot saved={-(sum.pctChange ?? 0)} kind={farm.group === "comparison" ? "comparison" : msg ? "report" : "starting"} palms={farm.palmCount} delay={1.3} className="w-full h-auto" title={`${farm.code}, seen from above`} />
          <p className="mt-3 flex justify-between font-meter text-[15px] text-ink/80" dir="ltr">
            <span>{farm.area}</span>
            <span>{farm.palmCount ?? "?"} palms</span>
          </p>
        </div>
        <div>
          <p className="font-meter text-[16px] text-dune-ink">
            {farm.group === "report" ? "Gets weekly cards" : "No cards (comparison farm)"}
            {farm.demo && <span className="ms-2 maplabel text-[12px] text-sabkha bg-sarooj-text px-1.5 py-0.5 rounded-doc">DEMO</span>}
          </p>
          <h1 className="maplabel text-[56px] leading-none mt-2">{farm.code}</h1>
          <p className="text-[15px] text-ink/80 mt-1">
            {farm.ownerName} · worker language {lang?.label}
          </p>
          {msg && <Verdict pct={msg.pct} delay={2.6} className="mt-5" />}
          <p className="mt-3 text-[22px] leading-snug max-w-xl">{statement}</p>
          <div className="mt-6 grid sm:grid-cols-2 gap-6 items-end">
            <div>
              <p className="maplabel text-[14px] text-ink/80 mb-2">Meter, latest photo</p>
              <div className="flex items-center gap-3">
                <span className="text-[38px]">{last ? <Odometer value={last.readingM3} decimals={1} /> : "—"}</span>
                {last?.photo ? (
                  <a href={last.photo} target="_blank" rel="noreferrer" title="Open the WhatsApp photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={last.photo} alt="Meter photo" className="h-14 w-14 object-cover border-2 border-dune rounded-doc" />
                  </a>
                ) : last ? (
                  <span className="text-[13px] text-sarooj-text leading-tight">
                    no photo
                    <br />
                    unverified
                  </span>
                ) : null}
              </div>
            </div>
            <div>
              <p className="maplabel text-[14px] text-ink/80 mb-2">Weekly photos</p>
              <div className="flex gap-1" role="img" aria-label={`${streak.filter(Boolean).length} of ${streak.length} weekly photos received`}>
                {streak.map((ok, i) => (
                  <span key={i} className={`h-6 w-4 border ${ok ? "bg-dune border-dune-shade" : "border-ink/30"}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* tankers */}
      {msg && (
        <section>
          <SheetHeading n="02.1" ar="بالصهاريج">
            Last week, in water tankers (1 tanker = 10,000 litres)
          </SheetHeading>
          <div className="grid grid-cols-[7rem_1fr] gap-y-4 items-center">
            <span className="maplabel text-[17px] text-ink/80">Usual</span>
            <TankerRow m3={msg.baseM3} ghost max={14} label={`usual ${Math.round(msg.baseM3)} m³`} drive delay={1.8} />
            <span className="maplabel text-[17px]">Last week</span>
            <TankerRow m3={msg.usedM3} max={14} label={`last week ${Math.round(msg.usedM3)} m³`} drive delay={2.1} />
          </div>
          <p className="mt-3 text-[14px] text-ink/80">1 tanker = 10 m³ · {points} league points</p>
        </section>
      )}

      {/* week by week */}
      {iv.length > 0 && (
        <section>
          <SheetHeading n="02.2" ar="أسبوعاً بأسبوع">
            Week by week
          </SheetHeading>
          {(() => {
            const max = Math.max(...iv.map((y) => y.m3PerDay * 7), sum.baselinePerWeek ?? 0) * 1.15;
            const base = sum.baselinePerWeek;
            return (
              <div className="relative h-44 border-b border-ink/60">
                {base !== undefined && (
                  <div className="absolute inset-x-0 border-t-2 border-dashed border-ink/70 z-10" style={{ bottom: `${(base / max) * 82}%` }}>
                    <span className="absolute end-0 -top-6 font-meter text-[15px] bg-sabkha px-1">usual {Math.round(base)} m³</span>
                  </div>
                )}
                <div className="absolute inset-0 flex items-end gap-2">
                  {iv.map((x, i) => {
                    const perWeek = x.m3PerDay * 7;
                    const below = base !== undefined && perWeek < base;
                    return (
                      <div key={x.to} className="flex-1 h-full flex flex-col justify-end items-center gap-1 min-w-0">
                        <span className="font-meter text-[15px]">{Math.round(perWeek)}</span>
                        <m.div
                          className={`w-[40%] max-w-6 ${x.inBaseline ? "bg-ink/25" : below ? "bg-water" : "bg-[repeating-linear-gradient(45deg,#B5532F_0_3px,transparent_3px_6px)] border border-sarooj"}`}
                          style={{ height: `${(perWeek / max) * 82}%`, originY: 1 }}
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                        />
                        <span className="font-meter text-[14px] text-ink/85">{x.to.slice(5).replace("-", "/")}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
          <p className="mt-2 text-[14px] text-ink/80">Grey = first 3 weeks (sets the farm’s normal week) · turquoise = less than normal · hatched red = more than normal · thousands of litres per week.</p>
        </section>
      )}

      {/* messages */}
      {farm.group === "report" && (
        <section id="messages" className="scroll-mt-6">
          <SheetHeading
            n="02.3"
            ar="رسائل هذا الأسبوع"
            aside={
              msg && (
                <Btn disabled={sent} onClick={() => update((d) => void d.sentReports.push({ farmId: farm.id, week: sum.latest!.to, at: new Date().toISOString() }))}>
                  {sent ? "Sent this week ✓" : "Mark as sent"}
                </Btn>
              )
            }
          >
            This week’s card and messages
          </SheetHeading>
          <div className="grid gap-10 lg:grid-cols-[auto_1fr]">
            {msg && (
              <div className="space-y-2">
                <div className="flex gap-2" role="radiogroup" aria-label="Card language">
                  {(["en", "ar"] as const).map((l) => (
                    <button key={l} role="radio" aria-checked={cardLang === l} onClick={() => setCardLang(l)} className={`press min-h-11 px-4 rounded-full border-2 font-semibold ${cardLang === l ? "bg-indigo text-cream border-indigo" : "border-indigo/30 text-indigo"}`}>
                      {l === "en" ? "English card" : "بطاقة عربية"}
                    </button>
                  ))}
                </div>
                <ReportCard code={farm.code} weekEnding={msg.weekEnding} usedM3={msg.usedM3} baseM3={msg.baseM3} pct={msg.pct} meter={last?.readingM3} ownerName={farm.ownerName} lang={cardLang} />
              </div>
            )}
            <div className="grid gap-8 md:grid-cols-2 content-start">
              {msg ? (
                <>
                  <Bubble label="Caption to send with the card · Arabic" text={ownerMessage("ar", { ...msg, ownerName: farm.ownerName })} rtl to={ownerWa} />
                  <Bubble label="Caption · English" text={ownerMessage("en", { ...msg, ownerName: farm.ownerName })} to={ownerWa} />
                </>
              ) : (
                <>
                  <Bubble label="Owner · Arabic" text={baselineMessage("ar", { code: farm.code, week: Math.max(weeksIn, 1), of: farm.baselineWeeks })} rtl to={ownerWa} />
                  <Bubble label="Owner · English" text={baselineMessage("en", { code: farm.code, week: Math.max(weeksIn, 1), of: farm.baselineWeeks })} to={ownerWa} />
                </>
              )}
              <Bubble
                label={`Worker tip · ${lang?.label}${lang?.status === "draft" ? " (draft: check with a native speaker)" : lang?.status === "missing" ? " (English until translated)" : ""}`}
                text={tip}
                rtl={["ar", "ur"].includes(farm.workerLanguage)}
                to={workerWa}
              />
            </div>
          </div>
        </section>
      )}

      {/* readings */}
      <section id="readings" className="scroll-mt-6">
        <SheetHeading n="02.4" ar="قراءات العدّاد" aside={`${readings.length} photos`}>
          Meter readings
        </SheetHeading>
        <form
          className="grid gap-4 sm:grid-cols-[1fr_1fr_1.3fr_auto] items-end"
          onPaste={async (e) => {
            const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
            if (file) setReading({ ...reading, photo: await compressPhoto(file) });
          }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!validNumber || !reading.date) return;
            update((d) => void d.readings.push({ id: uid(), farmId: farm.id, date: reading.date, readingM3: value, photo: reading.photo || undefined, verified: !!reading.photo }));
            setReading({ date: today(), value: "", photo: "" });
          }}
        >
          <div>
            <label htmlFor="rd">Photo date</label>
            <input id="rd" type="date" required value={reading.date} onChange={(e) => setReading({ ...reading, date: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rv">Meter shows (m³)</label>
            <input id="rv" inputMode="decimal" required placeholder={last ? String(last.readingM3) : "e.g. 1284.5"} className="font-meter !text-[24px]" value={reading.value} onChange={(e) => /^\d*\.?\d*$/.test(e.target.value) && setReading({ ...reading, value: e.target.value })} />
          </div>
          <label htmlFor="rp" className="cursor-pointer !mb-0 flex items-center gap-3 min-h-[48px] px-3 rounded-doc border border-dashed border-ink/40 bg-[#F6F1E6] hover:bg-white !font-sans !font-normal !text-[15px]">
            {reading.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={reading.photo} alt="Meter photo" className="h-9 w-9 object-cover rounded-doc" />
            ) : (
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
            )}
            <span>{reading.photo ? "Photo attached" : "Add or paste the meter photo"}</span>
            <input id="rp" type="file" accept="image/*" className="sr-only" onChange={async (e) => e.target.files?.[0] && setReading({ ...reading, photo: await compressPhoto(e.target.files[0]) })} />
          </label>
          <Btn type="submit">Add reading</Btn>
        </form>
        <AnimatePresence>
          {warning && (
            <m.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-sarooj-text text-[15px] font-medium">
              {warning}
            </m.p>
          )}
        </AnimatePresence>
        <table className="w-full text-[15px] mt-6">
          <thead>
            <tr className="maplabel text-[14px] text-ink/80 border-b border-ink/40">
              <th className="text-start font-semibold pb-2">Date</th>
              <th className="text-end font-semibold pb-2">Meter</th>
              <th className="text-end font-semibold pb-2">Used</th>
              <th className="text-end font-semibold pb-2">Per week</th>
              <th className="text-end font-semibold pb-2">Photo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {readings.map((r) => {
              const i = iv.find((x) => x.to === r.date);
              return (
                <tr key={r.id} className="border-b border-ink/15">
                  <td className="py-2 font-meter text-[17px]">
                    {r.date}
                    {i?.inBaseline && <span className="ms-2 font-sans text-[12px] text-ink/75">first 3 weeks</span>}
                  </td>
                  <td className="text-end font-meter text-[17px]">{fmt(r.readingM3, 1)}</td>
                  <td className="text-end font-meter text-[17px]">{i ? `${fmt(i.m3, 0)} m³ / ${i.days} d` : "—"}</td>
                  <td className="text-end font-meter text-[17px]">{i ? `${fmt(i.m3PerDay * 7, 0)} m³` : "—"}</td>
                  <td className="text-end">
                    {r.photo ? (
                      <a href={r.photo} target="_blank" rel="noreferrer" className="underline text-water-deep">
                        view
                      </a>
                    ) : (
                      <span className="text-sarooj-text text-[13px]">no photo yet</span>
                    )}
                  </td>
                  <td className="text-end">
                    <button
                      aria-label={`Delete reading of ${r.date}`}
                      className="press min-h-11 min-w-11 text-ink/75 hover:text-sarooj"
                      onClick={() => confirm(`Delete the reading of ${r.date}?`) && update((d) => void (d.readings = d.readings.filter((x) => x.id !== r.id)))}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="grid gap-12 md:grid-cols-2">
        <section>
          <SheetHeading n="02.5" ar="أعمال إضافية">
            Extra good actions
          </SheetHeading>
          <ul className="divide-y divide-ink/15 mb-5 border-y border-ink/15">
            {myBonus.map((b) => (
              <li key={b.id} className="py-3 flex gap-3 items-center">
                <span className="flex-1">
                  {BONUS_LABEL[b.type]}
                  <span className="block text-[13px] text-ink/80">{b.note}</span>
                </span>
                <span className="font-meter text-[18px]">+{BONUS_POINTS[b.type]}</span>
                <button
                  className={`press min-h-11 text-[13px] rounded-doc px-3 border ${b.approved ? "border-palm text-palm" : "border-ink/40"}`}
                  onClick={() => update((d) => void (d.bonus.find((x) => x.id === b.id)!.approved = !b.approved))}
                >
                  {b.approved ? "approved ✓" : "approve"}
                </button>
              </li>
            ))}
            {!myBonus.length && <li className="py-3 text-ink/80">None yet.</li>}
          </ul>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              update((d) => void d.bonus.push({ id: uid(), farmId: farm.id, type: bonus.type, note: bonus.note, photo: bonus.photo || undefined, approved: false, at: today() }));
              setBonus({ type: "leak_fix", note: "", photo: "" });
            }}
          >
            <select aria-label="Action" value={bonus.type} onChange={(e) => setBonus({ ...bonus, type: e.target.value as BonusType })}>
              {Object.entries(BONUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input aria-label="Note" placeholder="What was done?" value={bonus.note} onChange={(e) => setBonus({ ...bonus, note: e.target.value })} />
            <PhotoDrop label="Add a before/after photo" photo={bonus.photo} onPhoto={(photo) => setBonus({ ...bonus, photo })} />
            <Btn type="submit" variant="quiet" className="justify-self-start">
              Add action
            </Btn>
          </form>
        </section>
        <section>
          <SheetHeading n="02.6" ar="صحة النخيل">
            Palm health
          </SheetHeading>
          <p className="text-ink/85 mb-4">One photo a month, so no farm “saves” water by letting its palms suffer.</p>
          <div className="flex gap-3 flex-wrap mb-4">
            {s.palmPhotos
              .filter((p) => p.farmId === farm.id)
              .map((p) => (
                <figure key={p.id} className="font-meter text-[14px] text-ink/80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.photo} alt={`Palms in ${p.month}`} className="h-24 w-24 object-cover border border-ink/30" />
                  <figcaption className="mt-1">{p.month}</figcaption>
                </figure>
              ))}
          </div>
          <PhotoDrop
            label="Add this month's palm photo"
            maxSide={360}
            onPhoto={(photo) => update((d) => void d.palmPhotos.push({ id: uid(), farmId: farm.id, month: today().slice(0, 7), photo }))}
          />
        </section>
      </div>
    </div>
  );
}
