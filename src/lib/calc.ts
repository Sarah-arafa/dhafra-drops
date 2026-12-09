// Water maths for the Farm Water League. Pure functions, no storage.
//
// Meters are cumulative, so use between two photos = difference / days.
// Each farm is compared with ITSELF: baseline = average daily use over its
// first `baselineWeeks` weeks of readings.

import type { Farm, MeterReading } from "./types";

const DAY = 86_400_000;
const toDate = (d: string) => new Date(d + "T00:00:00");
export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / DAY);

export interface Interval {
  from: string;
  to: string;
  days: number;
  m3: number;
  m3PerDay: number;
  inBaseline: boolean;
}

export function intervals(farm: Farm, readings: MeterReading[]): Interval[] {
  const rs = readings.filter((r) => r.farmId === farm.id).sort((a, b) => a.date.localeCompare(b.date));
  if (rs.length < 2) return [];
  const start = rs[0].date;
  const out: Interval[] = [];
  for (let i = 1; i < rs.length; i++) {
    const days = daysBetween(rs[i - 1].date, rs[i].date);
    if (days <= 0) continue;
    const m3 = rs[i].readingM3 - rs[i - 1].readingM3;
    if (m3 < 0) continue; // meter reset or typo: skip, flag in UI
    out.push({
      from: rs[i - 1].date,
      to: rs[i].date,
      days,
      m3,
      m3PerDay: m3 / days,
      inBaseline: daysBetween(start, rs[i].date) <= farm.baselineWeeks * 7,
    });
  }
  return out;
}

const avgRate = (xs: Interval[]) => {
  const days = xs.reduce((a, x) => a + x.days, 0);
  return days ? xs.reduce((a, x) => a + x.m3, 0) / days : undefined;
};

export interface FarmSummary {
  baselinePerWeek?: number;
  latest?: Interval;
  latestPerWeek?: number;
  pctChange?: number; // negative = saving
  last4wPct?: number;
  savedM3: number; // since baseline ended (can be negative)
  baselineDone: boolean;
}

export function summarise(farm: Farm, readings: MeterReading[]): FarmSummary {
  const iv = intervals(farm, readings);
  const base = avgRate(iv.filter((x) => x.inBaseline));
  const after = iv.filter((x) => !x.inBaseline);
  const latest = iv.at(-1);
  const summary: FarmSummary = { savedM3: 0, baselineDone: after.length > 0, latest };
  if (base === undefined) return summary;
  summary.baselinePerWeek = base * 7;
  if (latest && !latest.inBaseline) {
    summary.latestPerWeek = latest.m3PerDay * 7;
    summary.pctChange = (latest.m3PerDay - base) / base;
  }
  const last = after.filter((x) => daysBetween(x.to, latest!.to) < 28);
  const lastRate = avgRate(last);
  if (lastRate !== undefined) summary.last4wPct = (lastRate - base) / base;
  summary.savedM3 = after.reduce((a, x) => a + (base - x.m3PerDay) * x.days, 0);
  return summary;
}

/** League points: 2 per % saved over the last 4 weeks, plus approved bonus actions. */
export const BONUS_POINTS = { leak_fix: 20, tank_cover: 30, drops_connected: 50 } as const;

export function leaguePoints(s: FarmSummary, approvedBonus: { type: keyof typeof BONUS_POINTS }[]) {
  const saving = s.last4wPct !== undefined ? Math.max(0, Math.round(-s.last4wPct * 100)) * 2 : 0;
  return saving + approvedBonus.reduce((a, b) => a + BONUS_POINTS[b.type], 0);
}

export const fmt = (n: number, digits = 1) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
export const pct = (x: number) => `${x > 0 ? "+" : ""}${Math.round(x * 100)}%`;

/** Weekly use (m³/week) for each interval, oldest first: used for sparklines. */
export function weeklySeries(farm: Farm, readings: MeterReading[]) {
  return intervals(farm, readings).map((x) => x.m3PerDay * 7);
}

/** One flag per week since the first reading: did a meter photo/reading arrive that week? */
export function photoStreak(farm: Farm, readings: MeterReading[], upTo = new Date().toLocaleDateString("en-CA")) {
  const rs = readings.filter((r) => r.farmId === farm.id).map((r) => r.date).sort();
  if (!rs.length) return [];
  const weeks = Math.max(1, Math.ceil((daysBetween(rs[0], upTo) + 1) / 7));
  const out = Array<boolean>(weeks).fill(false);
  rs.forEach((d) => {
    const w = Math.floor(daysBetween(rs[0], d) / 7);
    if (w < weeks) out[w] = true;
  });
  return out.slice(-12);
}
