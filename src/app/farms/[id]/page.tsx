"use client";

import { use, useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { KhoosStreak, WeekBars } from "@/components/Art";
import { Btn, Figure, SectionTitle } from "@/components/Shell";
import { BONUS_POINTS, daysBetween, fmt, intervals, leaguePoints, pct, photoStreak, summarise } from "@/lib/calc";
import { ease } from "@/lib/motion";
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

/** Preview of exactly what the owner/worker will see in WhatsApp (not sent yet), with copy + open buttons. */
function Bubble({ text, label, rtl, to = "" }: { text: string; label: string; rtl?: boolean; to?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-2">
      <p className="text-[12px] uppercase tracking-[0.1em] text-ink/75">{label}</p>
      <div className="relative max-w-sm rounded-[14px] rounded-ss-[3px] bg-[#F7F8F5] border border-ink/10 px-4 py-3">
        <span aria-hidden className="absolute -start-[7px] top-0 w-0 h-0 border-t-[10px] border-t-[#F7F8F5] border-s-[8px] border-s-transparent" />
        <p dir={rtl ? "rtl" : "ltr"} lang={rtl ? "ar" : undefined} className="whitespace-pre-wrap text-[16px] leading-relaxed">
          {text}
        </p>
        <p className="mt-1 text-end text-[12px] text-ink/75">draft · not sent</p>
      </div>
      <div className="flex gap-2">
        <Btn variant="quiet" className="!min-h-11 text-[14px]" onClick={() => navigator.clipboard.writeText(text).then(() => (setDone(true), setTimeout(() => setDone(false), 1500)))}>
          {done ? "Copied ✓" : "Copy"}
        </Btn>
        <a className="press inline-flex items-center min-h-11 px-4 rounded-doc border border-saved text-saved text-[14px] font-medium" target="_blank" rel="noreferrer" href={`https://wa.me/${to}?text=${encodeURIComponent(text)}`}>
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
  useEffect(() => setReading((r) => (r.date ? r : { ...r, date: today() })), []);
  const [bonus, setBonus] = useState({ type: "leak_fix" as BonusType, note: "", photo: "" });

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
  const weeksIn = firstDate ? Math.min(farm.baselineWeeks, Math.floor(daysBetween(firstDate, today()) / 7) + 1) : 0;
  const msg =
    sum.latest && sum.baselinePerWeek && sum.latestPerWeek !== undefined && sum.pctChange !== undefined
      ? { code: farm.code, weekEnding: sum.latest.to, usedM3: sum.latestPerWeek, baseM3: sum.baselinePerWeek, pct: sum.pctChange }
      : null;
  const value = parseFloat(reading.value);
  const validNumber = Number.isFinite(value) && value >= 0;
  const lower = validNumber && last && value < last.readingM3;
  const daysSince = last && reading.date ? daysBetween(last.date, reading.date) : 0;
  const weekRate = last && daysSince > 0 && validNumber ? ((value - last.readingM3) / daysSince) * 7 : undefined;
  // an extra digit makes a "900% more" report: catch it before it reaches the owner
  const spike = weekRate !== undefined && sum.baselinePerWeek !== undefined && weekRate > sum.baselinePerWeek * 2.5;
  const warning = lower
    ? `This is lower than the last reading (${last!.readingM3}). Meters only go up: check the photo before saving.`
    : spike
      ? `That is about ${fmt(weekRate!, 0)} m³ a week, more than 2.5× this farm's usual ${fmt(sum.baselinePerWeek!, 0)}. Check for an extra digit.`
      : null;
  const ownerWa = waNumber(farm.ownerContact);
  const workerWa = waNumber(farm.workerContact);
  const sent = s.sentReports.some((r) => r.farmId === farm.id && r.week === sum.latest?.to);

  const headline = msg
    ? msg.pct < 0
      ? `${farm.code} used ${Math.abs(Math.round(msg.pct * 100))}% less water than usual last week.`
      : msg.pct > 0
        ? `${farm.code} used ${Math.round(msg.pct * 100)}% more water than usual last week.`
        : `${farm.code} used the same as usual last week.`
    : `${farm.code} is in its starting period: week ${Math.max(weeksIn, 1)} of ${farm.baselineWeeks}.`;

  return (
    <div className="space-y-12">
      <section className="grid gap-8 lg:grid-cols-[1.3fr_1fr] items-end">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-ink/75">
            {farm.area} · {farm.palmCount ?? "?"} palms · {farm.group === "report" ? "gets reports" : "comparison farm"} · {farm.ownerName}
          </p>
          {farm.demo && <span className="inline-block mt-2 font-mono text-[11px] tracking-[0.2em] text-lime bg-over px-2 py-0.5 rounded-doc">DEMO FARM</span>}
          <m.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: ease.out }} className="font-serif text-[40px] sm:text-[48px] leading-[1.03] tracking-tight mt-3">
            {headline}
          </m.h1>
          <div className="mt-5 flex items-center gap-3 text-[14px] text-ink/75">
            <KhoosStreak weeks={photoStreak(farm, s.readings)} />
            <span>weekly meter photos</span>
          </div>
        </div>
        {msg && <WeekBars usual={msg.baseM3} now={msg.usedM3} className="w-full max-w-xs h-auto mx-auto" />}
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-x-8">
        <Figure label="Usual week" note={`first ${farm.baselineWeeks} weeks`}>
          {sum.baselinePerWeek ? `${fmt(sum.baselinePerWeek, 0)} m³` : "—"}
        </Figure>
        <Figure label="Last week" note={sum.pctChange !== undefined ? pct(sum.pctChange) : undefined}>
          {sum.latestPerWeek !== undefined ? `${fmt(sum.latestPerWeek, 0)} m³` : "—"}
        </Figure>
        <Figure label="Saved so far" note="since the starting period">
          {fmt(sum.savedM3, 0)} m³
        </Figure>
        <Figure label="League points" note={farm.leagueOptIn ? "in the league" : "not in the league"}>
          {points}
        </Figure>
      </section>

      {farm.group === "report" && (
        <section>
          <SectionTitle
            aside={
              msg && (
                <Btn
                  className="!min-h-11 text-[14px]"
                  disabled={sent}
                  onClick={() => update((d) => void d.sentReports.push({ farmId: farm.id, week: sum.latest!.to, at: new Date().toISOString() }))}
                >
                  {sent ? "Sent this week ✓" : "Mark as sent"}
                </Btn>
              )
            }
          >
            This week’s messages
          </SectionTitle>
          <div className="grid gap-8 md:grid-cols-3">
            {msg ? (
              <>
                <Bubble label="Owner · Arabic" text={ownerMessage("ar", msg)} rtl to={ownerWa} />
                <Bubble label="Owner · English" text={ownerMessage("en", msg)} to={ownerWa} />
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
        </section>
      )}

      <section>
        <SectionTitle aside={`${readings.length} photos`}>Meter readings</SectionTitle>
        <form
          className="grid gap-4 sm:grid-cols-[1fr_1fr_1.2fr_auto] items-end"
          onPaste={async (e) => {
            // paste a photo copied from WhatsApp Web straight into the form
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
            <input id="rv" inputMode="decimal" required placeholder={last ? String(last.readingM3) : "e.g. 1284.5"} className="num !text-[22px]" value={reading.value} onChange={(e) => /^\d*\.?\d*$/.test(e.target.value) && setReading({ ...reading, value: e.target.value })} />
          </div>
          <label
            htmlFor="rp"
            className="!normal-case !tracking-normal !text-[14px] !mb-0 cursor-pointer flex items-center gap-3 min-h-[46px] px-3 rounded-doc border border-dashed border-aquifer/40 bg-white/60 hover:bg-white"
          >
            {reading.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={reading.photo} alt="Meter photo" className="h-9 w-9 object-cover rounded-doc" />
            ) : (
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-aquifer" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
            )}
            <span className="text-ink/80">{reading.photo ? "Photo attached" : "Add or paste the meter photo"}</span>
            <input id="rp" type="file" accept="image/*" className="sr-only" onChange={async (e) => e.target.files?.[0] && setReading({ ...reading, photo: await compressPhoto(e.target.files[0]) })} />
          </label>
          <Btn type="submit">Add reading</Btn>
        </form>
        <AnimatePresence>
          {warning && (
            <m.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-over text-[15px] font-medium">
              {warning}
            </m.p>
          )}
        </AnimatePresence>
        <table className="w-full text-[15px] mt-6">
          <thead>
            <tr className="text-[12px] uppercase tracking-[0.1em] text-ink/75">
              <th className="text-start font-medium pb-2">Date</th>
              <th className="text-end font-medium pb-2">Meter</th>
              <th className="text-end font-medium pb-2">Used</th>
              <th className="text-end font-medium pb-2">Per week</th>
              <th className="text-end font-medium pb-2">Photo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {readings.map((r) => {
              const i = iv.find((x) => x.to === r.date);
              return (
                <tr key={r.id} className="border-t border-ink/10">
                  <td className="py-2.5 num">
                    {r.date}
                    {i?.inBaseline && <span className="ms-2 font-sans text-[12px] text-ink/75">starting period</span>}
                  </td>
                  <td className="text-end num">{fmt(r.readingM3, 1)}</td>
                  <td className="text-end num">{i ? `${fmt(i.m3, 0)} m³ / ${i.days} d` : "—"}</td>
                  <td className="text-end num">{i ? `${fmt(i.m3PerDay * 7, 0)} m³` : "—"}</td>
                  <td className="text-end">
                    {r.photo ? (
                      <a href={r.photo} target="_blank" rel="noreferrer" className="text-aquifer underline underline-offset-2">
                        view
                      </a>
                    ) : (
                      <span className="text-over text-[13px]">no photo · unverified</span>
                    )}
                  </td>
                  <td className="text-end">
                    <button
                      aria-label={`Delete reading of ${r.date}`}
                      className="press min-h-11 min-w-11 text-ink/75 hover:text-over"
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
          <SectionTitle>Bonus actions</SectionTitle>
          <ul className="divide-y divide-ink/10 mb-5">
            {myBonus.map((b) => (
              <li key={b.id} className="py-3 flex gap-3 items-center">
                <span className="flex-1">
                  {BONUS_LABEL[b.type]}
                  <span className="block text-[13px] text-ink/75">{b.note}</span>
                </span>
                <span className="num">+{BONUS_POINTS[b.type]}</span>
                <button
                  className={`press text-[13px] rounded-doc px-2.5 py-1.5 border ${b.approved ? "border-saved text-saved" : "border-ink/30"}`}
                  onClick={() => update((d) => void (d.bonus.find((x) => x.id === b.id)!.approved = !b.approved))}
                >
                  {b.approved ? "approved ✓" : "approve"}
                </button>
              </li>
            ))}
            {!myBonus.length && <li className="py-3 text-ink/75">None yet.</li>}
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
            <input aria-label="Before/after photo" type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setBonus({ ...bonus, photo: await compressPhoto(e.target.files[0]) })} />
            <Btn type="submit" variant="quiet" className="justify-self-start">
              Add action
            </Btn>
          </form>
        </section>

        <section>
          <SectionTitle>Palm health</SectionTitle>
          <p className="text-ink/80 mb-4">One photo a month, so no farm “saves” water by letting its palms suffer.</p>
          <div className="flex gap-3 flex-wrap mb-4">
            {s.palmPhotos
              .filter((p) => p.farmId === farm.id)
              .map((p) => (
                <figure key={p.id} className="text-[12px] num text-ink/75">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.photo} alt={`Palms in ${p.month}`} className="h-24 w-24 object-cover rounded-doc" />
                  <figcaption className="mt-1">{p.month}</figcaption>
                </figure>
              ))}
          </div>
          <input
            aria-label="Add palm photo"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const photo = await compressPhoto(file, 360);
              update((d) => void d.palmPhotos.push({ id: uid(), farmId: farm.id, month: today().slice(0, 7), photo }));
              e.target.value = "";
            }}
          />
        </section>
      </div>
    </div>
  );
}
