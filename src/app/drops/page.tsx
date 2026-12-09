"use client";

import { useEffect, useState } from "react";
import { m } from "motion/react";
import { Jar, PotPalm } from "@/components/Art";
import { CountUp } from "@/components/CountUp";
import { Btn, Figure, SectionTitle } from "@/components/Shell";
import { fmt } from "@/lib/calc";
import { ease } from "@/lib/motion";
import { today, uid, update, useStore } from "@/lib/store";
import type { DropsDevice } from "@/lib/types";

const OFFSHOOT_L_PER_DAY = 51.3;

function Days({ data }: { data: { date: string; litres: number }[] }) {
  const max = Math.max(...data.map((d) => d.litres), 0.1);
  return (
    <div className="ledger flex items-end gap-1.5 h-44 pt-6 border-b border-ink" role="img" aria-label="Litres per day">
      {data.map((d, i) => (
        <div key={d.date} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-1">
          <span className="num text-[11px] text-ink/75">{fmt(d.litres, 1)}</span>
          <m.div className="w-full max-w-7 bg-water" style={{ height: `${(d.litres / max) * 78}%`, originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: Math.min(i, 10) * 0.03, ease: ease.out }} />
          <span className="num text-[10px] text-ink/75">{d.date.slice(5).replace("-", "/")}</span>
        </div>
      ))}
    </div>
  );
}

export default function DropsPage() {
  const s = useStore();
  const [deviceId, setDeviceId] = useState(s.devices[0]?.id ?? "");
  const device = s.devices.find((d) => d.id === deviceId) ?? s.devices[0];
  const logs = s.drops.filter((d) => d.deviceId === device?.id).sort((a, b) => a.date.localeCompare(b.date));
  const lastLog = logs.at(-1);
  const [entry, setEntry] = useState({ date: "", litres: "", hours: "24", note: "" });
  useEffect(() => setEntry((e) => (e.date ? e : { ...e, date: today() })), []);
  const [dev, setDev] = useState({ name: "", siteType: "majlis" as DropsDevice["siteType"], location: "inland" as DropsDevice["location"] });

  const byDay = Object.entries(logs.reduce<Record<string, number>>((acc, d) => ((acc[d.date] = (acc[d.date] ?? 0) + d.litres), acc), {})).map(([date, litres]) => ({ date, litres }));
  const total = logs.reduce((a, d) => a + d.litres, 0);
  const full = logs.filter((d) => !d.hours || d.hours >= 24);
  const avg = full.length ? full.reduce((a, d) => a + d.litres, 0) / full.length : undefined;
  const offshootDays = total / OFFSHOOT_L_PER_DAY;

  return (
    <div className="space-y-12">
      <section className="grid gap-10 md:grid-cols-[auto_1fr] items-center">
        <div className="flex items-end gap-2 mx-auto">
          <Jar fill={Math.min(1, total / 50)} className="w-44 h-auto" />
          <PotPalm stage={offshootDays >= 7 ? 2 : offshootDays >= 1 ? 1 : 0} className="w-28 h-auto" />
        </div>
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-ink/75">Catch a drop · AC water</p>
            <select aria-label="Device" className="!w-auto !py-1.5 !text-[15px]" value={device?.id} onChange={(e) => setDeviceId(e.target.value)}>
              {s.devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <h1 className="font-serif text-[40px] sm:text-[48px] leading-[1.03] tracking-tight mt-3">
            {total > 0 ? (
              <>
                <CountUp to={total} decimals={1} /> litres caught that would have gone down the drain.
              </>
            ) : (
              "Water that would go down the drain, measured litre by litre."
            )}
          </h1>
          <p className="mt-4 text-ink/80 max-w-prose">
            AC drain → mesh filter → short pipe by gravity → buried clay pot beside a young palm. No tank, no spray, never for drinking.
          </p>
          <div className="grid grid-cols-3 gap-x-6 mt-4">
            <Figure label="Average day">{avg !== undefined ? `${fmt(avg, 1)} L` : "—"}</Figure>
            <Figure label="Days logged">{byDay.length}</Figure>
            <Figure label="Offshoot-days" note="~51 L / young palm / day">
              {fmt(offshootDays, 1)}
            </Figure>
          </div>
        </div>
      </section>

      <section className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionTitle>Log today</SectionTitle>
          <p className="text-ink/80 mb-4">Empty the bucket into a measuring jug, or weigh it: 1 kg = 1 litre.</p>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const litres = parseFloat(entry.litres);
              if (!device || !entry.date || !Number.isFinite(litres) || litres < 0) return;
              update((d) => void d.drops.push({ id: uid(), deviceId: device.id, date: entry.date, litres, hours: parseFloat(entry.hours) || undefined, note: entry.note || undefined }));
              setEntry({ ...entry, litres: "", note: "" });
            }}
          >
            <div>
              <label htmlFor="litres">Litres</label>
              <input id="litres" inputMode="decimal" required placeholder={lastLog ? `yesterday: ${lastLog.litres}` : "e.g. 3.5"} className="num !text-[28px] !py-3" value={entry.litres} onChange={(e) => /^\d*\.?\d*$/.test(e.target.value) && setEntry({ ...entry, litres: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="date">Date</label>
                <input id="date" type="date" required value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} />
              </div>
              <div>
                <label htmlFor="hours">Hours collected</label>
                <input id="hours" inputMode="decimal" value={entry.hours} onChange={(e) => setEntry({ ...entry, hours: e.target.value })} />
              </div>
            </div>
            <div>
              <label htmlFor="note">Note</label>
              <input id="note" placeholder="AC on all day? Hot or humid?" value={entry.note} onChange={(e) => setEntry({ ...entry, note: e.target.value })} />
            </div>
            <Btn type="submit">Log litres</Btn>
          </form>
        </div>
        <div>
          <SectionTitle aside={<span className="num">{byDay.length} days</span>}>Litres per day</SectionTitle>
          {byDay.length ? <Days data={byDay.slice(-21)} /> : <p className="text-ink/75">No measurements yet. The first one goes here.</p>}
          <ul className="mt-4 divide-y divide-ink/10 text-[15px]">
            {[...logs].reverse().slice(0, 10).map((d) => (
              <li key={d.id} className="py-2 flex gap-4">
                <span className="num w-24">{d.date}</span>
                <span className="num w-20 text-end">{fmt(d.litres, 2)} L</span>
                <span className="text-ink/75 flex-1">{d.hours && d.hours < 24 ? `${d.hours} h test` : "full day"}{d.note ? ` · ${d.note}` : ""}</span>
                <button
                  aria-label={`Delete log of ${d.date}`}
                  className="press min-h-11 min-w-11 -my-2 text-ink/75 hover:text-over"
                  onClick={() => confirm(`Delete the log of ${d.date}?`) && update((x) => void (x.drops = x.drops.filter((y) => y.id !== d.id)))}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-w-3xl">
        <SectionTitle>Add a site</SectionTitle>
        <p className="text-ink/80 mb-4">A mosque bucket test (1 hour at noon, 1 hour after Isha), or a farm majlis connection.</p>
        <form
          className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr_auto] items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const id = uid();
            update((d) => void d.devices.push({ id, ...dev, installedOn: today() }));
            setDeviceId(id);
            setDev({ name: "", siteType: "majlis", location: "inland" });
          }}
        >
          <div>
            <label htmlFor="dn">Name</label>
            <input id="dn" required value={dev.name} onChange={(e) => setDev({ ...dev, name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="dt">Type</label>
            <select id="dt" value={dev.siteType} onChange={(e) => setDev({ ...dev, siteType: e.target.value as DropsDevice["siteType"] })}>
              {["majlis", "farmhouse", "mosque", "school", "home-prototype"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dl">Where</label>
            <select id="dl" value={dev.location} onChange={(e) => setDev({ ...dev, location: e.target.value as DropsDevice["location"] })}>
              <option value="inland">Inland</option>
              <option value="coastal">Coastal</option>
              <option value="home">Home</option>
            </select>
          </div>
          <Btn type="submit" variant="quiet">
            Add
          </Btn>
        </form>
      </section>
    </div>
  );
}
