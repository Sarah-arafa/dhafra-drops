"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

const SHEETS = [
  { href: "/", n: "01", label: "Overview", ar: "نظرة عامة" },
  { href: "/farms", n: "02", label: "Farms", ar: "المزارع" },
  { href: "/league", n: "03", label: "League", ar: "الدوري" },
  { href: "/drops", n: "04", label: "AC water", ar: "ماء المكيّفات" },
  { href: "/tips", n: "05", label: "Tips", ar: "نصائح" },
];

function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
}

function Mark() {
  return (
    <svg viewBox="0 0 40 30" className="w-10 h-auto" aria-hidden>
      <rect x="2" y="2" width="36" height="26" fill="none" stroke="#6E7A45" strokeWidth="4" />
      {[8, 14, 20, 26, 32].map((x) => (
        <g key={x}>
          <circle cx={x} cy="8" r="1.9" fill="#4F5E32" />
          <circle cx={x} cy="22" r="1.9" fill="#4F5E32" />
        </g>
      ))}
      <rect x="7" y="12" width="26" height="6" fill="#2F8FA3" />
    </svg>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const s = useStore();
  const hasDemo = s.farms.some((f) => f.demo);
  const [week, setWeek] = useState("");
  const [ready, setReady] = useState(false); // data lives in this browser: don't flash seed data before it loads
  useEffect(() => {
    setWeek(String(isoWeek()).padStart(2, "0"));
    setReady(true);
  }, []);

  // /l is the public league link shared with farm owners: no operator chrome at all
  if (path.startsWith("/l")) return <main className="min-h-dvh plan">{ready ? children : null}</main>;

  const current = SHEETS.find((x) => (x.href === "/" ? path === "/" : path.startsWith(x.href))) ?? SHEETS[0];

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="mx-auto w-full max-w-6xl px-5 pt-5">
        <div className="flex flex-wrap items-stretch justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Mark />
            <span className="leading-none">
              <span className="block maplabel text-[28px] tracking-tight">Dhafra Drops</span>
              <span className="block text-[17px] font-medium mt-1" lang="ar" dir="rtl">
                قطرات الظفرة
              </span>
            </span>
          </Link>
          {/* drawing title block */}
          <dl className="grid grid-cols-2 sm:grid-cols-3 border border-ink/70 text-[13px] leading-tight self-start" dir="ltr">
            {[
              ["Sheet", `${current.n} / 05`],
              ["Area", "Al Dhafra"],
              ["Week", week || "—"],
            ].map(([k, v]) => (
              <div key={k} className={`px-3 py-1.5 border-e border-ink/30 last:border-e-0 ${k === "Area" ? "hidden sm:block" : ""}`}>
                <dt className="maplabel text-ink/75 text-[12px]">{k}</dt>
                <dd className="font-meter text-[18px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <nav className="mt-4 flex gap-1 overflow-x-auto border-b border-ink/25 [mask-image:linear-gradient(90deg,#000_88%,transparent)] sm:[mask-image:none]" aria-label="Sheets">
          {SHEETS.map((x) => {
            const on = x === current;
            return (
              <Link
                key={x.href}
                href={x.href}
                aria-current={on ? "page" : undefined}
                className={`group relative flex items-baseline gap-2 whitespace-nowrap min-h-11 px-3 pt-2.5 pb-2 -mb-px border border-b-0 rounded-t-[3px] ${on ? "bg-[#F6F1E6] border-ink/25 text-ink" : "border-transparent text-ink/75 hover:text-ink"}`}
              >
                <span className="font-meter text-[15px] text-dune-ink">{x.n}</span>
                <span className="maplabel text-[17px]">{x.label}</span>
              </Link>
            );
          })}
        </nav>
        {hasDemo && (
          <p className="mt-2 text-[14px] text-ink/80 flex items-center gap-2">
            <span className="maplabel text-[12px] text-sabkha bg-sarooj-text px-1.5 py-0.5 rounded-doc">DEMO</span>
            Farm 01 and Farm 02 are made-up examples. Remove them on sheet 02 before collecting real proof.
          </p>
        )}
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-5 py-7">{ready ? children : <div className="min-h-[70vh]" />}</main>
      <footer className="mx-auto w-full max-w-6xl px-5 pb-8 flex justify-between text-[13px] text-ink/75 border-t border-ink/20 pt-3">
        <span>Save a drop, catch a drop · <span lang="ar">وفّر الماي، يدوم الطوي</span></span>
        <span className="font-meter text-[15px]">v0.3</span>
      </footer>
    </div>
  );
}

export function Btn({ variant = "primary", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "quiet" }) {
  const style = variant === "primary" ? "bg-palm text-sabkha hover:bg-[#435029]" : "border border-ink/40 text-ink hover:bg-ink/5";
  return <button {...p} className={`press inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-doc font-medium disabled:opacity-40 disabled:pointer-events-none ${style} ${className}`} />;
}

/** Sheet heading: a plan-style label with a north-arrow tick instead of a generic H2. */
export function SheetHeading({ n, children, aside, ar }: { n?: string; children: React.ReactNode; aside?: React.ReactNode; ar?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-4">
      <h2 className="flex items-baseline gap-3">
        {n && <span className="font-meter text-[18px] text-dune-ink">{n}</span>}
        <span className="maplabel text-[26px] leading-none">{children}</span>
        {ar && (
          <span className="text-[17px] text-ink/80" lang="ar">
            {ar}
          </span>
        )}
      </h2>
      {aside && <div className="text-[14px] text-ink/80">{aside}</div>}
    </div>
  );
}
