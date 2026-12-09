"use client";

import { useState } from "react";
import { Button, Card, Stat } from "@/components/Shell";
import { fmt } from "@/lib/calc";
import { today, uid, update, useStore } from "@/lib/store";
import type { DropsDevice } from "@/lib/types";

const OFFSHOOT_L_PER_DAY = 51.3;

function Bars({ data }: { data: { date: string; litres: number }[] }) {
  if (!data.length) return <p className="text-sm text-date/60">No measurements yet. Empty the bucket, measure it with a jug, and log it here every day.</p>;
  const max = Math.max(...data.map((d) => d.litres), 0.1);
  return (
    <div className="flex items-end gap-1 h-40 border-b border-date/20 pt-4" role="img" aria-label="Litres per day">
      {data.map((d) => (
        <div key={d.date} className="flex-1 flex flex-col items-center justify-end h-full group min-w-0">
          <span className="text-[10px] text-date/70 opacity-0 group-hover:opacity-100">{fmt(d.litres, 2)}</span>
          <div className="w-full max-w-8 rounded-t bg-water" style={{ height: `${(d.litres / max) * 100}%` }} />
          <span className="text-[10px] text-date/50 truncate">{d.date.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}

export default function DropsPage() {
  const s = useStore();
  const [deviceId, setDeviceId] = useState(s.devices[0]?.id ?? "");
  const [entry, setEntry] = useState({ date: today(), litres: "", hours: "24", note: "" });
  const [dev, setDev] = useState({ name: "", siteType: "majlis" as DropsDevice["siteType"], location: "inland" as DropsDevice["location"] });

  const device = s.devices.find((d) => d.id === deviceId) ?? s.devices[0];
  const logs = s.drops.filter((d) => d.deviceId === device?.id).sort((a, b) => a.date.localeCompare(b.date));
  const byDay = Object.entries(
    logs.reduce<Record<string, number>>((acc, d) => ((acc[d.date] = (acc[d.date] ?? 0) + d.litres), acc), {}),
  ).map(([date, litres]) => ({ date, litres }));
  const total = logs.reduce((a, d) => a + d.litres, 0);
  const fullDays = logs.filter((d) => !d.hours || d.hours >= 24);
  const avgPerDay = fullDays.length ? fullDays.reduce((a, d) => a + d.litres, 0) / fullDays.length : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <h1 className="text-2xl font-bold text-date">Drops device</h1>
        <select className="w-auto" value={device?.id} onChange={(e) => setDeviceId(e.target.value)}>
          {s.devices.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <Card className="text-sm text-date/80 space-y-1">
        <p>
          <b>How the prototype works:</b> AC drain line → simple mesh filter → short pipe (gravity) → buried clay pot or drip line next to a young plant. No tank, no
          spray, never for drinking.
        </p>
        <p>
          <b>How to measure:</b> condensate is a slow drip, so cheap flow sensors often can&apos;t read it. Collect it in a bucket and measure with a jug or kitchen
          scale (1 kg = 1 L). Log each day, or log a 1-hour test with &quot;hours = 1&quot;.
        </p>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Total caught" value={`${fmt(total, 1)} L`} />
        <Stat label="Average full day" value={avgPerDay !== undefined ? `${fmt(avgPerDay, 1)} L` : "–"} />
        <Stat label="Days logged" value={byDay.length} />
        <Stat label="Offshoot-days" value={fmt(total / OFFSHOOT_L_PER_DAY, 1)} sub="~51 L per offshoot per day" />
      </div>

      <Card className="space-y-4">
        <h2 className="font-bold text-date">Litres per day</h2>
        <Bars data={byDay.slice(-30)} />
        <form
          className="grid gap-3 sm:grid-cols-5 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (!device) return;
            update((d) =>
              void d.drops.push({ id: uid(), deviceId: device.id, date: entry.date, litres: Number(entry.litres), hours: Number(entry.hours) || undefined, note: entry.note || undefined }),
            );
            setEntry({ ...entry, litres: "", note: "" });
          }}
        >
          <div>
            <label>Date</label>
            <input type="date" required value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} />
          </div>
          <div>
            <label>Litres</label>
            <input type="number" step="0.01" min={0} required value={entry.litres} onChange={(e) => setEntry({ ...entry, litres: e.target.value })} />
          </div>
          <div>
            <label>Hours collected</label>
            <input type="number" step="0.5" min={0.5} max={24} value={entry.hours} onChange={(e) => setEntry({ ...entry, hours: e.target.value })} />
          </div>
          <div>
            <label>Note</label>
            <input placeholder="AC on all day?" value={entry.note} onChange={(e) => setEntry({ ...entry, note: e.target.value })} />
          </div>
          <Button type="submit">Log</Button>
        </form>
        <table className="w-full text-sm">
          <tbody>
            {logs
              .toReversed()
              .map((d) => (
                <tr key={d.id} className="border-t border-date/10">
                  <td className="py-1.5">{d.date}</td>
                  <td className="text-end">{fmt(d.litres, 2)} L</td>
                  <td className="text-end text-date/60">{d.hours && d.hours < 24 ? `${d.hours} h` : "full day"}</td>
                  <td className="text-date/60 ps-3">{d.note}</td>
                  <td className="text-end">
                    <button className="text-red-700 text-xs" onClick={() => update((x) => void (x.drops = x.drops.filter((y) => y.id !== d.id)))}>
                      delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-bold text-date">Add a device or test site</h2>
        <p className="text-sm text-date/70">E.g. a mosque bucket test (noon + after Isha), or a farm majlis connection.</p>
        <form
          className="grid gap-3 sm:grid-cols-4 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const id = uid();
            update((d) => void d.devices.push({ id, ...dev, installedOn: today() }));
            setDeviceId(id);
            setDev({ name: "", siteType: "majlis", location: "inland" });
          }}
        >
          <div>
            <label>Name</label>
            <input required value={dev.name} onChange={(e) => setDev({ ...dev, name: e.target.value })} />
          </div>
          <div>
            <label>Site type</label>
            <select value={dev.siteType} onChange={(e) => setDev({ ...dev, siteType: e.target.value as DropsDevice["siteType"] })}>
              {["majlis", "farmhouse", "mosque", "school", "home-prototype"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Location</label>
            <select value={dev.location} onChange={(e) => setDev({ ...dev, location: e.target.value as DropsDevice["location"] })}>
              <option value="inland">Inland (Liwa, Madinat Zayed, Ghayathi)</option>
              <option value="coastal">Coastal (Mirfa, Ruwais)</option>
              <option value="home">Home</option>
            </select>
          </div>
          <Button type="submit">Add</Button>
        </form>
      </Card>
    </div>
  );
}
