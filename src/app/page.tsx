"use client";

import Link from "next/link";
import { m } from "motion/react";
import { Jar, KhoosStreak, PotPalm, Sparkline, Strata } from "@/components/Art";
import { CountUp } from "@/components/CountUp";
import { Figure, SectionTitle } from "@/components/Shell";
import { fmt, pct, photoStreak, summarise, weeklySeries } from "@/lib/calc";
import { ease } from "@/lib/motion";
import { useStore } from "@/lib/store";

const OFFSHOOT_L_PER_DAY = 51.3; // Al-Humaid & Kassem 2005: gross need of one date-palm offshoot

export default function Overview() {
  const s = useStore();
  const rows = s.farms.map((f) => ({ f, sum: summarise(f, s.readings) }));
  const avg = (g: "report" | "comparison") => {
    const v = rows.filter((x) => x.f.group === g).map((x) => x.sum.last4wPct).filter((x): x is number => x !== undefined);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
  };
  const r = avg("report");
  const c = avg("comparison");
  const effect = r !== undefined && c !== undefined ? r - c : undefined;
  const saved = rows.filter((x) => x.f.group === "report").reduce((a, x) => a + x.sum.savedM3, 0);
  const litres = s.drops.reduce((a, d) => a + d.litres, 0);
  const days = new Set(s.drops.map((d) => d.date)).size;
  const offshootDays = litres / OFFSHOOT_L_PER_DAY;

  const headline =
    effect === undefined
      ? "No farm has finished its three-week starting period yet."
      : effect < 0
        ? `Farms getting weekly reports used ${Math.abs(Math.round(effect * 100))}% less groundwater than farms that didn’t.`
        : `Farms getting weekly reports used ${Math.round(effect * 100)}% more groundwater than farms that didn’t.`;

  return (
    <div className="space-y-12">
      {/* lead story */}
      <section className="grid gap-8 lg:grid-cols-[1.1fr_1fr] items-end">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-ink/75">Farm Water League · last 4 weeks</p>
          <m.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: ease.out }} className="font-serif text-[40px] sm:text-[52px] leading-[1.02] tracking-tight mt-3">
            {headline}
          </m.h1>
          <p className="mt-4 text-[17px] text-ink/80 max-w-prose">
            Each farm is compared with <em>its own</em> usual week, so big and small farms compete fairly. Comparison farms send meter photos but get no reports: the
            difference between the groups is the effect of Dhafra Drops.
          </p>
        </div>
        <figure>
          <Strata savedPct={effect !== undefined ? -effect : 0} className="w-full h-auto" />
          <figcaption className="mt-2 text-[13px] text-ink/75">Illustration: when farms pump less than usual, less is drawn from the aquifer below Liwa.</figcaption>
        </figure>
      </section>

      <section>
        <SectionTitle>Save a drop</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 divide-y md:divide-y-0 divide-ink/10">
          <Figure label="Farms in the pilot" note={`${rows.filter((x) => x.f.group === "report").length} with reports · ${rows.filter((x) => x.f.group === "comparison").length} comparison`}>
            <CountUp to={s.farms.length} />
          </Figure>
          <Figure label="Meter photos in" note="one per farm per week">
            <CountUp to={s.readings.length} />
          </Figure>
          <Figure label="Groundwater saved" note="report farms, vs their usual">
            <CountUp to={Math.max(0, saved)} /> <span className="text-[20px] text-ink/75">m³</span>
          </Figure>
          <Figure label="Pilot effect" note="report minus comparison">
            <span className={effect !== undefined && effect < 0 ? "text-saved" : ""}>{effect === undefined ? "—" : pct(effect)}</span>
          </Figure>
        </div>
        {/* the honest comparison, side by side: season affects both groups, the gap is the effect */}
        <div className="mt-6 grid sm:grid-cols-2 gap-6 rule pt-4">
          {([["Farms getting reports", r], ["Comparison farms (photos only)", c]] as const).map(([label, v]) => (
            <div key={label}>
              <p className="text-[14px] text-ink/80 mb-2">
                {label}: <span className="num">{v === undefined ? "—" : pct(v)}</span> vs their usual
              </p>
              <div className="relative h-3 bg-ink/10 rounded-full overflow-hidden">
                <m.div
                  className={`absolute inset-y-0 start-0 ${v !== undefined && v < 0 ? "bg-water" : "bg-over"}`}
                  style={{ width: `${Math.min(100, Math.abs(v ?? 0) * 400)}%`, originX: 0 }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, ease: ease.out }}
                />
              </div>
            </div>
          ))}
          <p className="sm:col-span-2 text-[14px] text-ink/75">
            {s.readings.filter((x) => !x.photo).length} of {s.readings.length} readings have no photo yet and count as unverified.
          </p>
        </div>
      </section>

      <section>
        <SectionTitle aside={<Link href="/farms" className="underline underline-offset-4">All farms →</Link>}>Farms this week</SectionTitle>
        <table className="w-full text-[15px]">
          <thead>
            <tr className="text-[12px] uppercase tracking-[0.1em] text-ink/75">
              <th className="text-start font-medium pb-2">Farm</th>
              <th className="text-start font-medium pb-2 hidden sm:table-cell">Photos</th>
              <th className="text-start font-medium pb-2">Weekly use</th>
              <th className="text-end font-medium pb-2">vs usual</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ f, sum }) => (
              <tr key={f.id} className="border-t border-ink/10">
                <td className="py-3">
                  <Link href={`/farms/${f.id}`} className="font-medium hover:text-aquifer">
                    {f.code}
                  </Link>
                  <span className="block text-[13px] text-ink/75">{f.area}</span>
                </td>
                <td className="hidden sm:table-cell">
                  <KhoosStreak weeks={photoStreak(f, s.readings)} />
                </td>
                <td>
                  <Sparkline values={weeklySeries(f, s.readings)} base={sum.baselinePerWeek} className="w-28 h-8" />
                </td>
                <td className={`text-end num text-[18px] ${sum.last4wPct !== undefined && sum.last4wPct < 0 ? "text-saved" : sum.last4wPct ? "text-over" : "text-ink/75"}`}>
                  {sum.last4wPct !== undefined ? pct(sum.last4wPct) : "starting"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="grid gap-8 md:grid-cols-[auto_1fr] items-center">
        <div className="flex items-end gap-2 mx-auto md:mx-0">
          <Jar fill={Math.min(1, litres / 50)} waves={1} className="w-32 h-auto" />
          <PotPalm stage={offshootDays >= 7 ? 2 : offshootDays >= 1 ? 1 : 0} className="w-24 h-auto" />
        </div>
        <div>
          <SectionTitle aside={<Link href="/drops" className="underline underline-offset-4">Log litres →</Link>}>Catch a drop</SectionTitle>
          <div className="grid grid-cols-3 gap-x-6">
            <Figure label="Litres caught">
              <CountUp to={litres} decimals={1} />
            </Figure>
            <Figure label="Days measured">
              <CountUp to={days} />
            </Figure>
            <Figure label="Offshoot-days" note="51.3 L / young palm / day (Al-Humaid & Kassem, 2005)">
              <CountUp to={offshootDays} decimals={1} />
            </Figure>
          </div>
          {litres === 0 && <p className="mt-2 text-ink/75">The jar is empty until you log a real bucket measurement. Start today: every day counts as proof.</p>}
          {litres > 0 && <p className="mt-2 text-ink/75">That’s {fmt(offshootDays)} days of water for one young palm, from water that would have gone down the drain.</p>}
        </div>
      </section>
    </div>
  );
}
