"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/farms", label: "Farms" },
  { href: "/league", label: "League" },
  { href: "/drops", label: "Drops device" },
  { href: "/tips", label: "Tips" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const s = useStore();
  const hasDemo = s.farms.some((f) => f.demo) || s.devices.some((d) => d.demo);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-water text-white">
        <div className="mx-auto max-w-4xl px-4 py-3 flex items-center gap-3">
          <Link href="/" className="font-bold text-lg tracking-tight flex items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="h-7 w-7" />
            Dhafra Drops
          </Link>
          <nav className="flex gap-1 ms-auto text-sm overflow-x-auto">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`px-2.5 py-1.5 rounded-full whitespace-nowrap ${active(n.href) ? "bg-white text-water" : "hover:bg-white/10"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {hasDemo && (
        <div className="bg-gold/25 text-date text-xs">
          <p className="mx-auto max-w-4xl px-4 py-2">
            Demo data is showing (Farm 01, Farm 02). It is made up to show how reports work. Remove it on the Farms page before collecting real proof.
          </p>
        </div>
      )}
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-6">{children}</main>
      <footer className="text-center text-xs text-date/60 py-6">Dhafra Drops · save a drop, catch a drop · MVP v0.1</footer>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white shadow-sm ring-1 ring-date/10 p-5 ${className}`}>{children}</div>;
}

export function Button({
  children,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  const base = "rounded-full px-5 py-2.5 font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed";
  const style = variant === "primary" ? "bg-water text-white hover:bg-water/90" : "border border-date/30 text-date hover:bg-date/5";
  return (
    <button {...props} className={`${base} ${style} ${props.className ?? ""}`}>
      {children}
    </button>
  );
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-date/70">{label}</p>
      <p className="text-2xl font-bold text-date">{value}</p>
      {sub && <p className="text-xs text-date/60 mt-1">{sub}</p>}
    </Card>
  );
}
