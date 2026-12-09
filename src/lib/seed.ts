import type { MeterReading, State } from "./types";

// DEMO farms and readings, made up to show how reports and the league work.
// They are flagged `demo` and can be removed in one click on the Farms page.
// The home prototype device starts EMPTY: only real bucket measurements go in.

function demoReadings(farmId: string, start: string, weeklyM3: number[]): MeterReading[] {
  let total = 1000;
  const d0 = new Date(start + "T00:00:00");
  const out: MeterReading[] = [{ id: `${farmId}-r0`, farmId, date: start, readingM3: total, verified: true }];
  weeklyM3.forEach((w, i) => {
    total += w;
    const d = new Date(d0.getTime() + (i + 1) * 7 * 86_400_000);
    out.push({ id: `${farmId}-r${i + 1}`, farmId, date: d.toLocaleDateString("en-CA"), readingM3: total, verified: true });
  });
  return out;
}

export function seedState(): State {
  return {
    version: 1,
    farms: [
      {
        id: "demo-farm-1",
        code: "Farm 01",
        ownerName: "Demo owner A",
        ownerContact: "—",
        workerContact: "—",
        workerLanguage: "ur",
        area: "Liwa (demo)",
        palmCount: 100,
        hasMeter: true,
        hasOpenTank: true,
        leagueOptIn: true,
        group: "report",
        consent: true,
        baselineWeeks: 3,
        createdAt: "2026-10-12",
        demo: true,
      },
      {
        id: "demo-farm-2",
        code: "Farm 02",
        ownerName: "Demo owner B",
        ownerContact: "—",
        workerContact: "—",
        workerLanguage: "ar",
        area: "Madinat Zayed (demo)",
        palmCount: 60,
        hasMeter: true,
        hasOpenTank: false,
        leagueOptIn: true,
        group: "comparison",
        consent: true,
        baselineWeeks: 3,
        createdAt: "2026-10-12",
        demo: true,
      },
    ],
    readings: [
      ...demoReadings("demo-farm-1", "2026-10-12", [72, 70, 74, 69, 66, 67, 64, 63]),
      ...demoReadings("demo-farm-2", "2026-10-12", [40, 42, 41, 41, 40, 42, 41, 40]),
    ],
    bonus: [
      { id: "demo-b1", farmId: "demo-farm-1", type: "leak_fix", note: "Demo: replaced a cracked dripper line", approved: true, at: "2026-11-20" },
    ],
    palmPhotos: [],
    devices: [
      {
        id: "home-prototype",
        name: "Home prototype (bucket test)",
        siteType: "home-prototype",
        location: "home",
        installedOn: new Date().toLocaleDateString("en-CA"),
      },
    ],
    drops: [],
    sentReports: [],
  };
}
