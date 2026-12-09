"use client";

import { use, useState } from "react";
import { Button, Card, Stat } from "@/components/Shell";
import { BONUS_POINTS, daysBetween, fmt, intervals, leaguePoints, pct, summarise } from "@/lib/calc";
import { compressPhoto, today, uid, update, useStore } from "@/lib/store";
import { LANGUAGES, ownerMessage, tipFor } from "@/lib/tips";
import type { BonusType } from "@/lib/types";

const BONUS_LABEL: Record<BonusType, string> = {
  leak_fix: "Fixed a leak",
  tank_cover: "Covered an open tank",
  drops_connected: "Connected Dhafra Drops (AC water to young palms)",
};

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex gap-2">
      <Button
        variant="ghost"
        className="text-sm px-3 py-1.5"
        onClick={() => navigator.clipboard.writeText(text).then(() => (setDone(true), setTimeout(() => setDone(false), 1500)))}
      >
        {done ? "Copied ✓" : "Copy"}
      </Button>
      <a className="rounded-full border border-palm text-palm text-sm px-3 py-1.5 font-semibold" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>
        WhatsApp
      </a>
    </div>
  );
}

export default function FarmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const s = useStore();
  const farm = s.farms.find((f) => f.id === id);
  const [reading, setReading] = useState({ date: today(), value: "", photo: "" });
  const [bonus, setBonus] = useState({ type: "leak_fix" as BonusType, note: "", photo: "" });

  if (!farm) return <Card>Farm not found.</Card>;

  const sum = summarise(farm, s.readings);
  const iv = intervals(farm, s.readings);
  const readings = s.readings.filter((r) => r.farmId === farm.id).sort((a, b) => b.date.localeCompare(a.date));
  const myBonus = s.bonus.filter((b) => b.farmId === farm.id);
  const points = leaguePoints(sum, myBonus.filter((b) => b.approved));
  const weekIndex = readings.length;
  const lang = LANGUAGES.find((l) => l.code === farm.workerLanguage);
  const msgData =
    sum.latest && sum.baselinePerWeek && sum.latestPerWeek !== undefined && sum.pctChange !== undefined
      ? { code: farm.code, weekEnding: sum.latest.to, usedM3: sum.latestPerWeek, baseM3: sum.baselinePerWeek, pct: sum.pctChange }
      : null;
  const tip = tipFor(farm.workerLanguage, weekIndex);
  const firstDate = readings.at(-1)?.date;
  const baselineLeft = firstDate ? farm.baselineWeeks * 7 - daysBetween(firstDate, today()) : farm.baselineWeeks * 7;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm text-date/70">
            {farm.area} · {farm.group} group · {farm.palmCount ?? "?"} palms · worker language: {lang?.label}
          </p>
          <h1 className="text-2xl font-bold text-date">
            {farm.code} <span className="text-base font-normal text-date/60">({farm.ownerName})</span>
          </h1>
        </div>
        <p className="text-sm">{farm.leagueOptIn ? "In the league" : "Not in the league"}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Baseline use / week" value={sum.baselinePerWeek ? `${fmt(sum.baselinePerWeek)} m³` : "–"} sub={`first ${farm.baselineWeeks} weeks`} />
        <Stat label="Latest week" value={sum.latestPerWeek !== undefined ? `${fmt(sum.latestPerWeek)} m³` : "–"} sub={sum.pctChange !== undefined ? pct(sum.pctChange) : undefined} />
        <Stat label="Saved since baseline" value={`${fmt(sum.savedM3)} m³`} />
        <Stat label="League points" value={points} />
      </div>

      {farm.group === "report" && (
        <Card className="space-y-4">
          <h2 className="font-bold text-date">This week&apos;s messages</h2>
          {msgData ? (
            <div className="grid gap-4 md:grid-cols-2">
              {(["en", "ar"] as const).map((l) => {
                const text = ownerMessage(l, msgData);
                return (
                  <div key={l} className="space-y-2">
                    <p className="text-xs uppercase text-date/60">Owner · {l === "en" ? "English" : "Arabic"}</p>
                    <pre dir={l === "ar" ? "rtl" : "ltr"} className="whitespace-pre-wrap font-sans rounded-xl bg-sand p-3 text-sm">
                      {text}
                    </pre>
                    <Copy text={text} />
                  </div>
                );
              })}
              <div className="space-y-2 md:col-span-2">
                <p className="text-xs uppercase text-date/60">
                  Worker tip · {lang?.label} {lang?.status === "draft" && "(draft translation: check with a native speaker)"}
                  {lang?.status === "missing" && "(no translation yet: English shown)"}
                </p>
                <p dir={["ar", "ur"].includes(farm.workerLanguage) ? "rtl" : "ltr"} className="rounded-xl bg-sand p-3 text-sm">
                  {tip}
                </p>
                <div className="flex flex-wrap gap-2 items-center">
                  <Copy text={tip} />
                  <Button
                    className="text-sm px-3 py-1.5"
                    onClick={() => update((d) => void d.sentReports.push({ farmId: farm.id, week: sum.latest!.to, at: new Date().toISOString() }))}
                    disabled={s.sentReports.some((r) => r.farmId === farm.id && r.week === sum.latest?.to)}
                  >
                    {s.sentReports.some((r) => r.farmId === farm.id && r.week === sum.latest?.to) ? "Marked as sent ✓" : "Mark as sent"}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-date/70">
              Baseline in progress: reports start after {farm.baselineWeeks} weeks of meter photos
              {baselineLeft > 0 ? ` (about ${baselineLeft} days to go)` : ""}. Keep asking for one photo a week.
            </p>
          )}
        </Card>
      )}

      <Card className="space-y-4">
        <h2 className="font-bold text-date">Meter readings</h2>
        <form
          className="grid gap-3 sm:grid-cols-4 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            update((d) =>
              void d.readings.push({ id: uid(), farmId: farm.id, date: reading.date, readingM3: Number(reading.value), photo: reading.photo || undefined, verified: !!reading.photo }),
            );
            setReading({ date: today(), value: "", photo: "" });
          }}
        >
          <div>
            <label>Photo date</label>
            <input type="date" required value={reading.date} onChange={(e) => setReading({ ...reading, date: e.target.value })} />
          </div>
          <div>
            <label>Meter reading (m³)</label>
            <input type="number" step="0.01" min={0} required value={reading.value} onChange={(e) => setReading({ ...reading, value: e.target.value })} />
          </div>
          <div>
            <label>Photo (from WhatsApp)</label>
            <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setReading({ ...reading, photo: await compressPhoto(e.target.files[0]) })} />
          </div>
          <Button type="submit">Add reading</Button>
        </form>
        <table className="w-full text-sm">
          <thead className="text-date/60">
            <tr>
              <th className="text-start py-1">Date</th>
              <th className="text-end">Reading</th>
              <th className="text-end">Use since last</th>
              <th className="text-end">Per week</th>
              <th className="text-end">Photo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {readings.map((r) => {
              const i = iv.find((x) => x.to === r.date);
              return (
                <tr key={r.id} className="border-t border-date/10">
                  <td className="py-1.5">
                    {r.date} {i?.inBaseline && <span className="text-xs text-date/50">baseline</span>}
                  </td>
                  <td className="text-end">{fmt(r.readingM3, 2)}</td>
                  <td className="text-end">{i ? `${fmt(i.m3)} m³ / ${i.days} d` : "–"}</td>
                  <td className="text-end">{i ? `${fmt(i.m3PerDay * 7)} m³` : "–"}</td>
                  <td className="text-end">
                    {r.photo ? (
                      <a href={r.photo} target="_blank" rel="noreferrer" className="text-water underline">
                        view
                      </a>
                    ) : (
                      <span className="text-date/40">none</span>
                    )}
                  </td>
                  <td className="text-end">
                    <button className="text-red-700 text-xs" onClick={() => update((d) => void (d.readings = d.readings.filter((x) => x.id !== r.id)))}>
                      delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-bold text-date">Bonus actions</h2>
        <ul className="text-sm divide-y divide-date/10">
          {myBonus.map((b) => (
            <li key={b.id} className="py-2 flex gap-3 items-center">
              <span className="flex-1">
                {BONUS_LABEL[b.type]} · <span className="text-date/70">{b.note}</span>
              </span>
              <span className="font-semibold">+{BONUS_POINTS[b.type]}</span>
              <button
                className={`text-xs rounded-full px-2 py-1 ${b.approved ? "bg-palm/15 text-palm" : "bg-gold/30"}`}
                onClick={() => update((d) => void (d.bonus.find((x) => x.id === b.id)!.approved = !b.approved))}
              >
                {b.approved ? "approved" : "approve"}
              </button>
            </li>
          ))}
          {!myBonus.length && <li className="py-2 text-date/60">None yet.</li>}
        </ul>
        <form
          className="grid gap-3 sm:grid-cols-4 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            update((d) => void d.bonus.push({ id: uid(), farmId: farm.id, type: bonus.type, note: bonus.note, photo: bonus.photo || undefined, approved: false, at: today() }));
            setBonus({ type: "leak_fix", note: "", photo: "" });
          }}
        >
          <div>
            <label>Action</label>
            <select value={bonus.type} onChange={(e) => setBonus({ ...bonus, type: e.target.value as BonusType })}>
              {Object.entries(BONUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Note</label>
            <input value={bonus.note} onChange={(e) => setBonus({ ...bonus, note: e.target.value })} />
          </div>
          <div>
            <label>Before/after photo</label>
            <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setBonus({ ...bonus, photo: await compressPhoto(e.target.files[0]) })} />
          </div>
          <Button type="submit">Add</Button>
        </form>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-bold text-date">Monthly palm-health photo</h2>
        <p className="text-sm text-date/70">One photo a month, so no farm &quot;saves&quot; water by letting palms suffer.</p>
        <div className="flex gap-3 flex-wrap">
          {s.palmPhotos
            .filter((p) => p.farmId === farm.id)
            .map((p) => (
              <figure key={p.id} className="text-xs text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.photo} alt={`Palms ${p.month}`} className="h-24 w-24 object-cover rounded-xl" />
                <figcaption>{p.month}</figcaption>
              </figure>
            ))}
        </div>
        <input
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
      </Card>
    </div>
  );
}
