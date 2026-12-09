import { LANGUAGES, TIPS } from "@/lib/tips";

export default function TipsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-date">Worker tip library</h1>
      <p className="text-date/70">
        One tip a week, in the worker&apos;s own language. Text first; voice notes later. Drafts must be checked by a native speaker before sending.
      </p>
      {TIPS.map((tip, i) => (
        <div key={i} className="rounded-2xl bg-white shadow-sm ring-1 ring-date/10 p-5 space-y-2">
          <p className="text-xs text-date/60">
            Week {i + 1}
            {tip.source && ` · Source: ${tip.source}`}
          </p>
          {LANGUAGES.map((l) => (
            <p key={l.code} dir={["ar", "ur"].includes(l.code) ? "rtl" : "ltr"} className={`text-sm ${tip[l.code] ? "" : "text-date/40"}`}>
              <span className="text-xs font-semibold text-water me-2">{l.label}</span>
              {tip[l.code] ?? "— translation needed —"}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
