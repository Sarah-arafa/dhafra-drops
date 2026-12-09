"use client";

// Local MVP store (browser localStorage). Same pattern as Dhafra Pass:
// every write goes through `update`, so it can be swapped for Supabase later.

import { useSyncExternalStore } from "react";
import { seedState } from "./seed";
import type { State } from "./types";

const KEY = "dhafra-drops-v1";
const SERVER_STATE = seedState();
let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  try {
    const raw = window.localStorage.getItem(KEY);
    state = raw ? (JSON.parse(raw) as State) : seedState();
  } catch {
    state = seedState();
  }
  return state;
}

export function update(fn: (draft: State) => void) {
  const next = structuredClone(read());
  fn(next);
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    alert("Browser storage is full. Remove some photos or export your data.");
  }
  listeners.forEach((l) => l());
}

export function resetAll() {
  update((d) => Object.assign(d, seedState()));
}

export function removeDemo() {
  update((d) => {
    const demoFarms = new Set(d.farms.filter((f) => f.demo).map((f) => f.id));
    d.farms = d.farms.filter((f) => !demoFarms.has(f.id));
    d.readings = d.readings.filter((r) => !demoFarms.has(r.farmId));
    d.bonus = d.bonus.filter((b) => !demoFarms.has(b.farmId));
    d.palmPhotos = d.palmPhotos.filter((p) => !demoFarms.has(p.farmId));
    d.sentReports = d.sentReports.filter((r) => !demoFarms.has(r.farmId));
    const demoDevices = new Set(d.devices.filter((x) => x.demo).map((x) => x.id));
    d.devices = d.devices.filter((x) => !demoDevices.has(x.id));
    d.drops = d.drops.filter((x) => !demoDevices.has(x.deviceId));
  });
}

export function useStore(): State {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => SERVER_STATE,
  );
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => new Date().toLocaleDateString("en-CA");

/** Shrink a photo to a small JPEG data URL so it fits in browser storage (MVP only). */
export function compressPhoto(file: File, maxSide = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.6));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
