"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Btn as Button } from "@/components/Shell";
import { uid, update, useStore } from "@/lib/store";
import { LANGUAGES } from "@/lib/tips";
import type { Farm, Language } from "@/lib/types";

export default function NewFarm() {
  const s = useStore();
  const router = useRouter();
  const [f, setF] = useState({
    ownerName: "",
    ownerContact: "",
    workerContact: "",
    workerLanguage: "ar" as Language,
    area: "",
    palmCount: "",
    hasMeter: true,
    hasOpenTank: false,
    leagueOptIn: true,
    group: "report" as Farm["group"],
    consent: false,
  });
  const set = (patch: Partial<typeof f>) => setF({ ...f, ...patch });

  // Pilot: alternate new farms between groups unless chosen by hand (random split is done in the pilot plan)
  const nextCode = `Farm ${String(s.farms.filter((x) => !x.demo).length + 1).padStart(2, "0")}`;

  return (
    <section className="max-w-2xl">
      <h1 className="maplabel text-[44px] leading-none mb-3">Add a farm</h1>
      <p className="text-ink/85 mb-6 border-t border-ink/25 pt-3">
        Fill this in during the call. The farm will appear in the league as <b>{nextCode}</b>, never by name.
      </p>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const id = uid();
          update((d) =>
            void d.farms.push({
              id,
              code: nextCode,
              ownerName: f.ownerName,
              ownerContact: f.ownerContact,
              workerContact: f.workerContact,
              workerLanguage: f.workerLanguage,
              area: f.area,
              palmCount: f.palmCount ? Number(f.palmCount) : undefined,
              hasMeter: f.hasMeter,
              hasOpenTank: f.hasOpenTank,
              leagueOptIn: f.leagueOptIn,
              group: f.group,
              consent: f.consent,
              baselineWeeks: 3,
              createdAt: new Date().toLocaleDateString("en-CA"),
            }),
          );
          router.push(`/farms/${id}`);
        }}
      >
        <div>
          <label>Owner name (kept private)</label>
          <input required value={f.ownerName} onChange={(e) => set({ ownerName: e.target.value })} />
        </div>
        <div>
          <label>Owner WhatsApp</label>
          <input required value={f.ownerContact} onChange={(e) => set({ ownerContact: e.target.value })} />
        </div>
        <div>
          <label>Worker WhatsApp (person who waters)</label>
          <input value={f.workerContact} onChange={(e) => set({ workerContact: e.target.value })} />
        </div>
        <div>
          <label>Worker language</label>
          <select value={f.workerLanguage} onChange={(e) => set({ workerLanguage: e.target.value as Language })}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
                {l.status === "draft" ? " (draft)" : l.status === "missing" ? " (English for now)" : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Area</label>
          <input required placeholder="e.g. Liwa, Madinat Zayed, Ghayathi" value={f.area} onChange={(e) => set({ area: e.target.value })} />
        </div>
        <div>
          <label>Approx. number of palms</label>
          <input type="number" min={0} value={f.palmCount} onChange={(e) => set({ palmCount: e.target.value })} />
        </div>
        <div>
          <label>Pilot group</label>
          <select value={f.group} onChange={(e) => set({ group: e.target.value as Farm["group"] })}>
            <option value="report">Report group (gets weekly reports)</option>
            <option value="comparison">Comparison group (photos only)</option>
          </select>
        </div>
        <div className="space-y-2 pt-1">
          {(
            [
              ["hasMeter", "Has a readable water meter"],
              ["hasOpenTank", "Has an open water tank"],
              ["leagueOptIn", "Wants to join the league (anonymous)"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex gap-2 items-center font-normal mb-0 normal-case tracking-normal text-[15px] text-ink/80">
              <input type="checkbox" className="w-auto" checked={f[k]} onChange={(e) => set({ [k]: e.target.checked })} />
              {label}
            </label>
          ))}
        </div>
        <label className="sm:col-span-2 flex gap-2 items-start font-normal rounded-doc bg-[#F6F1E6] border border-ink/25 p-4 normal-case tracking-normal text-[15px] text-ink/80">
          <input type="checkbox" className="w-auto mt-1" checked={f.consent} onChange={(e) => set({ consent: e.target.checked })} />
          <span>
            The owner agreed (by phone or WhatsApp) that Dhafra Drops stores their contact details and meter readings to send weekly reports. Their numbers stay
            private; the league only shows an anonymous code. They can leave and ask for deletion at any time.
          </span>
        </label>
        <Button type="submit" disabled={!f.consent} className="sm:col-span-2 justify-self-start">
          Save farm
        </Button>
      </form>
    </section>
  );
}
