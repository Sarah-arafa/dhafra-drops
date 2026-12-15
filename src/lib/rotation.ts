// "Every wudu waters a tree": the numbers and the turn-taking rule, in one place.
// MEASURED = from a published study (see docs/research/wudu-water.md). ESTIMATE = our arithmetic.

export const PER_WUDU = 5; // L per wudu: middle of MEASURED 3–7 L (Saudi, Oman, Malaysia)
export const PER_AC = 56; // L/day per AC unit: MEASURED in humid Jeddah (much less in inland Liwa)
export const YOUNG_PALM = 51.3; // L/day a young date palm needs: MEASURED (Al-Humaid & Kassem 2005)
export const GROWN_PALM = [130, 190] as const; // L/day a grown date palm uses at the summer peak: MEASURED (ICBA)
export const BUSY_MOSQUE = [1500, 2000] as const; // L/day of wudu water at one busy mosque: MEASURED (Riyadh, 2026)

export type Zone = "A" | "B" | "C" | "farm";
export const ZONE_NAME: Record<Zone, { en: string; ar: string }> = {
  A: { en: "Side A", ar: "الجهة أ" },
  B: { en: "Side B", ar: "الجهة ب" },
  C: { en: "Side C", ar: "الجهة ج" },
  farm: { en: "Farm next door", ar: "المزرعة المجاورة" },
};

export const zonesFor = (farm: boolean): Zone[] => (farm ? ["A", "B", "C", "farm"] : ["A", "B", "C"]);

/**
 * Smart meter rule: the water goes to the side that has had the LEAST today.
 * Ties go in order (A, B, C, farm). So when one side has had its share, the next one gets the water.
 */
export function nextZone(zones: Zone[], today: Partial<Record<Zone, number>>): Zone {
  return zones.reduce((best, z) => ((today[z] ?? 0) < (today[best] ?? 0) ? z : best), zones[0]);
}

/** No-tech rule: the caretaker turns the valve once a day, so each side gets a whole day's water in turn. */
export const manualZone = (zones: Zone[], day: number): Zone => zones[day % zones.length];

export const youngPalms = (litres: number) => Math.floor(litres / YOUNG_PALM);
