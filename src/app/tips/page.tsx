import { LANGUAGES, TIPS } from "@/lib/tips";

export default function TipsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-serif text-[44px] leading-none">Worker tips</h1>
      <p className="text-[17px] text-ink/80 rule pt-3">
        One tip a week, sent to the person who actually waters, in their own language. Short enough to forward. Drafts must be checked by a native speaker before
        sending.
      </p>
      <ol>
        {TIPS.map((tip, i) => (
          <li key={i} className="grid grid-cols-[3rem_1fr] gap-4 border-t-2 border-ink py-5">
            <span className="font-serif text-[40px] leading-none tabular-nums">{i + 1}</span>
            <div className="space-y-2.5">
              {LANGUAGES.map((l) => (
                <p key={l.code} dir={["ar", "ur"].includes(l.code) ? "rtl" : "ltr"} className={`text-[16px] ${tip[l.code] ? "" : "text-ink/75"}`}>
                  <span className="inline-block min-w-16 font-mono text-[11px] uppercase tracking-[0.12em] text-aquifer me-2" dir="ltr">
                    {l.code}
                    {l.status === "draft" ? "·draft" : ""}
                  </span>
                  {tip[l.code] ?? "translation needed"}
                </p>
              ))}
              {tip.source && <p className="text-[13px] text-ink/75">Source: {tip.source}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
