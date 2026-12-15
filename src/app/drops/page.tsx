"use client";

import { useEffect, useState } from "react";
import { m } from "motion/react";
import { Jerrycans, Odometer } from "@/components/Plan";
import { Btn, SheetHeading } from "@/components/Shell";
import { fmt } from "@/lib/calc";
import { ease } from "@/lib/motion";
import { today, uid, update, useStore } from "@/lib/store";
import type { DropsDevice, DropsReading } from "@/lib/types";
import { ZONE_NAME, youngPalms } from "@/lib/rotation";

export default function DropsPage() {
  const s = useStore();
  const [deviceId, setDeviceId] = useState(s.devices[0]?.id ?? "");
  const device = s.devices.find((d) => d.id === deviceId) ?? s.devices[0];
  const logs = s.drops.filter((d) => d.deviceId === device?.id).sort((a, b) => a.date.localeCompare(b.date));
  const lastLog = logs.at(-1);
  const [entry, setEntry] = useState({ date: "", litres: "", hours: "24", note: "", zone: "" as "" | NonNullable<DropsReading["zone"]> });
  const [dev, setDev] = useState({ name: "", siteType: "mosque" as DropsDevice["siteType"], location: "inland" as DropsDevice["location"] });
  useEffect(() => setEntry((e) => (e.date ? e : { ...e, date: today() })), []);

  const byDay = Object.entries(logs.reduce<Record<string, number>>((acc, d) => ((acc[d.date] = (acc[d.date] ?? 0) + d.litres), acc), {})).map(([date, litres]) => ({ date, litres }));
  const total = logs.reduce((a, d) => a + d.litres, 0);
  const full = logs.filter((d) => !d.hours || d.hours >= 24);
  const avg = full.length ? full.reduce((a, d) => a + d.litres, 0) / full.length : undefined;
  const max = Math.max(...byDay.map((d) => d.litres), 0.1);
  const zones = (["A", "B", "C", "farm"] as const).map((z) => ({ z, litres: logs.filter((d) => d.zone === z).reduce((a, d) => a + d.litres, 0) }));
  const zoneMax = Math.max(...zones.map((x) => x.litres), 0.1);

  return (
    <div className="space-y-14">
      <section className="grid gap-10 md:grid-cols-[auto_1fr] items-center">
        <div className="plan border border-ink/30 p-6 w-60 mx-auto">
          <p className="maplabel text-[18px] mb-3">Litres per side · لكل جهة</p>
          <ul className="space-y-2">
            {zones.map(({ z, litres }) => (
              <li key={z} className="text-[15px]">
                <span className="flex justify-between">
                  <span>{ZONE_NAME[z].en}</span>
                  <span className="font-meter">{fmt(litres, 0)} L</span>
                </span>
                <span className="block h-3 bg-ink/10">
                  <span className="block h-full bg-water" style={{ width: `${(litres / zoneMax) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-ink/80">≈ {youngPalms(total / Math.max(1, byDay.length))} young palms a day on average</p>
        </div>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-meter text-[16px] text-dune-ink">Mosque water · ماء الوضوء</p>
            <select aria-label="Device" className="!w-auto !py-2 !text-[15px]" value={device?.id} onChange={(e) => setDeviceId(e.target.value)}>
              {s.devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-2">
            <span className="text-[64px]">
              <Odometer value={total} decimals={1} />
            </span>
            <span className="maplabel text-[22px] pb-2">litres caught</span>
          </div>
          <p className="mt-3 text-[18px] max-w-xl leading-snug">
            Wudu water that usually goes down the drain. Here it passes a trap box, then a valve sends it to each side of the mosque in turn, through a buried pipe
            with holes under the trees. No tank, no spray, never for drinking.
          </p>
          <div className="mt-4">{total > 0 ? <Jerrycans litres={total} /> : <p className="text-ink/80">Empty until the first real bucket measurement.</p>}</div>
          <p className="mt-2 text-[14px] text-ink/80">
            1 jerrycan = 20 L · average full day {avg !== undefined ? `${fmt(avg, 1)} L` : "—"} · {byDay.length} days logged
          </p>
        </div>
      </section>

      <section className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <SheetHeading n="04.1" ar="سجّل اليوم">
            Log today
          </SheetHeading>
          <p className="text-ink/85 mb-4">Empty the bucket into a measuring jug, or weigh it: 1 kg = 1 litre.</p>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const litres = parseFloat(entry.litres);
              if (!device || !entry.date || !Number.isFinite(litres) || litres < 0) return;
              update((d) => void d.drops.push({ id: uid(), deviceId: device.id, date: entry.date, litres, hours: parseFloat(entry.hours) || undefined, note: entry.note || undefined, zone: entry.zone || undefined }));
              setEntry({ ...entry, litres: "", note: "" });
            }}
          >
            <div>
              <label htmlFor="litres">Litres</label>
              <input id="litres" inputMode="decimal" required placeholder={lastLog ? `last time: ${lastLog.litres}` : "e.g. 3.5"} className="font-meter !text-[32px] !py-2" value={entry.litres} onChange={(e) => /^\d*\.?\d*$/.test(e.target.value) && setEntry({ ...entry, litres: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="date">Date</label>
                <input id="date" type="date" required value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} />
              </div>
              <div>
                <label htmlFor="hours">Hours collected</label>
                <input id="hours" inputMode="decimal" value={entry.hours} onChange={(e) => /^\d*\.?\d*$/.test(e.target.value) && setEntry({ ...entry, hours: e.target.value })} />
              </div>
            </div>
            <div>
              <label htmlFor="zone">Which side got it</label>
              <select id="zone" value={entry.zone} onChange={(e) => setEntry({ ...entry, zone: e.target.value as typeof entry.zone })}>
                <option value="">Not split yet (bucket test)</option>
                {(["A", "B", "C", "farm"] as const).map((z) => (
                  <option key={z} value={z}>
                    {ZONE_NAME[z].en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="note">Note</label>
              <input id="note" placeholder="Friday? How many at Dhuhr?" value={entry.note} onChange={(e) => setEntry({ ...entry, note: e.target.value })} />
            </div>
            <Btn type="submit">Log litres</Btn>
          </form>
        </div>
        <div>
          <SheetHeading n="04.2" ar="لترات كل يوم" aside={`${byDay.length} days`}>
            Litres per day
          </SheetHeading>
          {byDay.length ? (
            <div className="flex items-end gap-1.5 h-48 border-b border-ink/60 plan pt-4" role="img" aria-label={`Litres per day: ${fmt(total, 1)} litres over ${byDay.length} days`}>
              {byDay.slice(-21).map((d, i) => (
                <div key={d.date} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-1">
                  <span className="font-meter text-[13px]">{fmt(d.litres, 1)}</span>
                  <m.div className="w-full max-w-8 bg-water" style={{ height: `${(d.litres / max) * 78}%`, originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: Math.min(i, 10) * 0.03, ease: ease.out }} />
                  <span className="font-meter text-[12px] text-ink/80">{d.date.slice(5).replace("-", "/")}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="plan border border-dashed border-ink/40 p-6 text-[16px] text-ink/85 space-y-1">
              <p className="maplabel text-[20px]">First test: 1 hour after Dhuhr</p>
              <p>With Awqaf’s approval, put a bucket (or a meter) on the wudu drain for one hour after Dhuhr, count the worshippers, and log it with “Hours collected = 1”.</p>
            </div>
          )}
          <ul className="mt-4 divide-y divide-ink/15 border-y border-ink/15 text-[15px]">
            {[...logs].reverse().slice(0, 10).map((d) => (
              <li key={d.id} className="py-1 flex items-center gap-4">
                <span className="font-meter text-[17px] w-28">{d.date}</span>
                <span className="font-meter text-[17px] w-20 text-end">{fmt(d.litres, 2)} L</span>
                <span className="text-ink/80 flex-1">
                  {d.hours && d.hours < 24 ? `${d.hours} h test` : "full day"}
                  {d.zone ? ` · ${ZONE_NAME[d.zone].en}` : ""}
                  {d.note ? ` · ${d.note}` : ""}
                </span>
                <button
                  aria-label={`Delete log of ${d.date}`}
                  className="press min-h-11 min-w-11 text-ink/75 hover:text-sarooj"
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
        <SheetHeading n="04.3" ar="أضف موقعاً">
          Add a site
        </SheetHeading>
        <p className="text-ink/85 mb-4">A mosque (1 hour after Dhuhr, 1 hour after Isha), or a farm next to a mosque.</p>
        <form
          className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr_auto] items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const id = uid();
            update((d) => void d.devices.push({ id, ...dev, installedOn: today() }));
            setDeviceId(id);
            setDev({ name: "", siteType: "mosque", location: "inland" });
          }}
        >
          <div>
            <label htmlFor="dn">Name</label>
            <input id="dn" required value={dev.name} onChange={(e) => setDev({ ...dev, name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="dt">Type</label>
            <select id="dt" value={dev.siteType} onChange={(e) => setDev({ ...dev, siteType: e.target.value as DropsDevice["siteType"] })}>
              {["mosque", "farmhouse", "majlis", "school", "home-prototype"].map((x) => (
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
