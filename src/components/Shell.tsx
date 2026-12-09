"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/farms", label: "Farms" },
  { href: "/league", label: "League" },
  { href: "/drops", label: "AC water" },
  { href: "/tips", label: "Tips" },
];

function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const s = useStore();
  const hasDemo = s.farms.some((f) => f.demo) || s.devices.some((d) => d.demo);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  // the date is read after mount, so server and client render the same HTML
  const [week, setWeek] = useState<string>("");
  useEffect(() => setWeek(`Week ${isoWeek()} · ${new Date().getFullYear()}`), []);

  // /l is the public league link shared with farm owners: no operator chrome at all
  if (path.startsWith("/l")) return <main className="min-h-dvh">{children}</main>;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="mx-auto w-full max-w-5xl px-5 pt-6">
        <div className="flex items-end justify-between gap-4 pb-3">
          <Link href="/" className="group">
            <span className="block font-serif text-[34px] leading-none tracking-tight">
              Dhafra <em className="text-aquifer">Drops</em>
            </span>
            <span className="block mt-1.5 font-mono text-[12px] uppercase tracking-[0.18em] text-ink/75">Almanac of water · Al Dhafra</span>
          </Link>
          <span className="hidden sm:block text-end font-mono text-[12px] uppercase tracking-[0.14em] text-ink/75 leading-relaxed">
            {week || "\u00a0"}
            <br />
            <span lang="ar" dir="rtl" className="font-sans normal-case tracking-normal text-[14px]">
              قطرات الظفرة
            </span>
          </span>
        </div>
        <div className="rule-strong" />
        <nav className="flex gap-5 overflow-x-auto py-2.5 text-[15px]">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`whitespace-nowrap inline-flex items-center min-h-11 ${active(n.href) ? "text-aquifer font-semibold border-b-2 border-aquifer" : "text-ink/75 hover:text-ink"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="rule" />
        {hasDemo && (
          <p className="py-2 text-[13px] text-ink/75">
            <span className="font-mono text-over me-2 tracking-widest">DEMO</span>
            Farm 01 and Farm 02 are made-up examples to show how reports work. Remove them on the Farms page before collecting real proof.
          </p>
        )}
      </header>
      <main className="flex-1 mx-auto w-full max-w-5xl px-5 py-6">{children}</main>
      <footer className="mx-auto w-full max-w-5xl px-5 pb-8">
        <div className="rule pt-3 flex justify-between text-[13px] text-ink/75">
          <span>Save a drop, catch a drop.</span>
          <span className="font-mono">MVP v0.2</span>
        </div>
      </footer>
    </div>
  );
}

export function Btn({ variant = "primary", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "quiet" }) {
  const style = variant === "primary" ? "bg-aquifer text-lime hover:bg-aquifer-soft" : "border border-ink/30 text-ink hover:bg-ink/5";
  return <button {...p} className={`press inline-flex items-center justify-center gap-2 min-h-12 px-5 rounded-doc font-medium disabled:opacity-40 disabled:pointer-events-none ${style} ${className}`} />;
}

/** A figure in the almanac: small caps label, big mono number, note. No card chrome. */
export function Figure({ label, children, note }: { label: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="py-3">
      <p className="text-[12px] uppercase tracking-[0.12em] text-ink/75">{label}</p>
      <p className="font-serif text-[46px] leading-none mt-2 tabular-nums [font-variant-numeric:lining-nums_tabular-nums]">{children}</p>
      {note && <p className="text-[13px] text-ink/75 mt-0.5">{note}</p>}
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 rule-strong pt-2 mb-4">
      <h2 className="font-serif text-[26px] leading-tight flex items-center gap-2.5">
        {/* a single drop as the section mark */}
        <svg viewBox="0 0 12 16" className="w-3 h-4 text-water shrink-0" aria-hidden>
          <path d="M6 0C3 5 0 8 0 11a6 6 0 0 0 12 0C12 8 9 5 6 0z" fill="currentColor" />
        </svg>
        {children}
      </h2>
      {aside && <div className="text-[14px] text-ink/75">{aside}</div>}
    </div>
  );
}
