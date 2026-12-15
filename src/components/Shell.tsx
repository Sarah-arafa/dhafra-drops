"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BUILDER } from "@/lib/contact";
import { usePathname } from "next/navigation";
import { LangProvider, useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";

const TEAM = [
  { href: "/team", label: "Overview" },
  { href: "/drops", label: "Mosque water" },
  { href: "/farms", label: "Farms (league, paused)" },
  { href: "/league", label: "League" },
  { href: "/tips", label: "Worker tips" },
];
const isTeam = (p: string) => TEAM.some((t) => (t.href === "/team" ? p.startsWith("/team") : p.startsWith(t.href)));

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" className="w-10 h-10 shrink-0" aria-hidden>
        <rect width="64" height="64" rx="14" fill={light ? "#FFF4DC" : "#1B2559"} />
        <path d="M32 10C25 21 19 28 19 36a13 13 0 0 0 26 0c0-8-6-15-13-26z" fill="#19B3B1" />
        <path d="M26 38a6 6 0 0 0 6 6" stroke={light ? "#1B2559" : "#FFF4DC"} strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-[24px] ${light ? "text-cream" : "text-indigo"}`}>Dhafra Drops</span>
        <span className={`block font-display text-[18px] mt-0.5 ${light ? "text-cream/90" : "text-indigo/90"}`} lang="ar">
          قطرات الظفرة
        </span>
      </span>
    </span>
  );
}

function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="press min-h-11 px-4 rounded-full border-2 border-cream/60 text-cream font-semibold" aria-label={lang === "en" ? "التبديل إلى العربية" : "Switch to English"}>
      {lang === "en" ? "عربي" : "English"}
    </button>
  );
}

function PublicShell({ children, ready }: { children: React.ReactNode; ready: boolean }) {
  const { lang, t } = useLang();
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className="min-h-dvh flex flex-col">
      <header className="bg-indigo">
        <div className="mx-auto max-w-5xl px-5 py-4 flex items-center justify-between gap-4">
          <Link href="/">
            <Logo light />
          </Link>
          <LangToggle />
        </div>
      </header>
      <main className="flex-1">{ready ? children : <div className="min-h-[70vh]" />}</main>
      <footer className="bg-indigo-deep text-cream/85">
        <div className="mx-auto max-w-5xl px-5 py-6 flex flex-wrap items-center justify-between gap-3 text-[15px]">
          <span>
            {t("name")} · {lang === "ar" ? "الظفرة، أبوظبي" : "Al Dhafra, Abu Dhabi"}
            <span className="block text-[13px] text-cream/70 mt-1">{BUILDER[lang]}</span>
          </span>
          <span className="flex flex-wrap gap-x-5">
            <Link href="/partners" className="inline-flex items-center min-h-11 underline underline-offset-4">
              {lang === "ar" ? "للمساجد والمزارع المجاورة" : "For mosques and farms nearby"}
            </Link>
            <Link href="/join" className="inline-flex items-center min-h-11 underline underline-offset-4 font-semibold text-saffron">
              {lang === "ar" ? "انضم للتجربة" : "Join the pilot"}
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}

function TeamShell({ children, ready }: { children: React.ReactNode; ready: boolean }) {
  const path = usePathname();
  const s = useStore();
  const hasDemo = s.farms.some((f) => f.demo);
  return (
    <div className="min-h-dvh flex flex-col bg-white">
      <header className="bg-indigo text-cream">
        <div className="mx-auto max-w-6xl px-5 pt-4 flex flex-wrap items-center justify-between gap-3">
          <Link href="/team" className="flex items-center gap-3">
            <Logo light />
            <span className="rounded-full bg-saffron text-indigo text-[13px] font-bold px-2.5 py-1">TEAM</span>
          </Link>
          <Link href="/" className="inline-flex items-center min-h-11 text-[15px] underline underline-offset-4">
            ← Public page
          </Link>
        </div>
        <nav className="mx-auto max-w-6xl px-5 mt-3 flex gap-1 overflow-x-auto" aria-label="Team">
          {TEAM.map((x) => {
            const on = x.href === "/team" ? path === "/team" : path.startsWith(x.href);
            return (
              <Link
                key={x.href}
                href={x.href}
                aria-current={on ? "page" : undefined}
                className={`whitespace-nowrap inline-flex items-center min-h-12 px-4 rounded-t-[8px] font-semibold ${on ? "bg-white text-indigo" : "text-cream/85 hover:text-cream"}`}
              >
                {x.label}
              </Link>
            );
          })}
        </nav>
      </header>
      {hasDemo && (
        <p className="mx-auto max-w-6xl w-full px-5 pt-3 text-[15px] text-ink/85 flex items-center gap-2">
          <span className="rounded-full bg-madder text-white text-[12px] font-bold px-2 py-0.5">EXAMPLE DATA</span>
          All 7 example farms (Farm 01–07) are made up. Remove them in Farms before collecting real proof.
        </p>
      )}
      <main className="flex-1 mx-auto w-full max-w-6xl px-5 py-7">{ready ? children : <div className="min-h-[70vh]" />}</main>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false); // data lives in this browser: don't flash seed data before it loads
  useEffect(() => setReady(true), []);
  if (isTeam(path)) return <TeamShell ready={ready}>{children}</TeamShell>;
  return (
    <LangProvider>
      <PublicShell ready={ready}>{children}</PublicShell>
    </LangProvider>
  );
}

export function Btn({ variant = "primary", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "quiet" }) {
  const style = variant === "primary" ? "bg-indigo text-cream hover:bg-indigo-soft" : "border-2 border-indigo/30 text-indigo hover:bg-mist";
  return <button {...p} className={`press inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-full font-semibold disabled:opacity-40 disabled:pointer-events-none ${style} ${className}`} />;
}

/** Section heading in the team console. */
export function SheetHeading({ children, aside, ar }: { n?: string; children: React.ReactNode; aside?: React.ReactNode; ar?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
      <h2 className="flex items-baseline gap-3">
        <span className="font-display text-[30px] leading-none text-indigo">{children}</span>
        {ar && (
          <span className="font-display text-[22px] text-indigo/80" lang="ar">
            {ar}
          </span>
        )}
      </h2>
      {aside && <div className="text-[15px] text-ink/85">{aside}</div>}
    </div>
  );
}
