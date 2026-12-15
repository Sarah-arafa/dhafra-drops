// Data model for Dhafra Drops. Mirrors the planned Supabase tables.

export type Language = "en" | "ar";

export interface Farm {
  id: string;
  code: string; // anonymous label used in the league, e.g. "Farm 07"
  ownerName: string;
  ownerContact: string;
  workerContact: string;
  workerLanguage: Language;
  area: string;
  palmCount?: number;
  hasMeter: boolean;
  hasOpenTank: boolean;
  leagueOptIn: boolean;
  group: "report" | "comparison"; // pilot: comparison farms only send photos
  consent: boolean;
  baselineWeeks: number;
  createdAt: string;
  demo?: boolean;
}

export interface MeterReading {
  id: string;
  farmId: string;
  date: string; // YYYY-MM-DD
  readingM3: number; // cumulative meter value
  photo?: string; // small compressed data URL (MVP)
  verified: boolean;
}

export type BonusType = "leak_fix" | "tank_cover" | "drops_connected";

export interface BonusAction {
  id: string;
  farmId: string;
  type: BonusType;
  note: string;
  photo?: string;
  approved: boolean;
  at: string;
}

export interface PalmPhoto {
  id: string;
  farmId: string;
  month: string; // YYYY-MM
  photo: string;
}

export interface DropsDevice {
  id: string;
  name: string;
  siteType: "home-prototype" | "majlis" | "farmhouse" | "mosque" | "school";
  location: "inland" | "coastal" | "home";
  farmId?: string;
  installedOn: string;
  demo?: boolean;
}

export interface DropsReading {
  id: string;
  deviceId: string;
  date: string;
  litres: number;
  hours?: number; // collection period, if not a full day (e.g. 1-hour bucket test)
  zone?: "A" | "B" | "C" | "farm"; // which side of the mosque got this water (smart meter or the caretaker's log)
  note?: string;
}

export interface State {
  version: 1;
  farms: Farm[];
  readings: MeterReading[];
  bonus: BonusAction[];
  palmPhotos: PalmPhoto[];
  devices: DropsDevice[];
  drops: DropsReading[];
  sentReports: { farmId: string; week: string; at: string }[];
}
