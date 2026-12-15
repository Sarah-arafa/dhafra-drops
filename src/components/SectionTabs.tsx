"use client";

import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";

export type Tab = { id: string; label: string };

/**
 * Tabs that stay on top of the one-page site. Tapping a tab scrolls to its section;
 * scrolling lights up the tab of the section you are reading, so nobody misses a part.
 */
export function SectionTabs({ tabs, dark = false }: { tabs: Tab[]; dark?: boolean }) {
  const [on, setOn] = useState<string | undefined>(tabs[0]?.id);
  const ids = tabs.map((t) => t.id).join(",");
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = ids.split(",").map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const pick = () => {
      // the last section whose top has passed the line just under the tabs
      const line = (bar.current?.getBoundingClientRect().bottom ?? 0) + 24;
      let cur: string | undefined = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      // at the very bottom, the last tab wins
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = els.at(-1)?.id;
      setOn(cur);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, [ids]);

  // keep the lit tab visible inside the bar on small screens
  useEffect(() => {
    bar.current?.querySelector<HTMLElement>(`[data-tab="${on}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [on]);

  return (
    <nav aria-label="Sections" className={`sticky top-0 z-40 ${dark ? "bg-indigo-deep text-cream" : "bg-cream/95 text-indigo backdrop-blur"} border-b ${dark ? "border-cream/10" : "border-indigo/10"}`}>
      <div ref={bar} className="mx-auto max-w-6xl px-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((t) => {
          const active = on === t.id;
          return (
            <a
              key={t.id}
              href={`#${t.id}`}
              data-tab={t.id}
              aria-current={active ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(t.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                history.replaceState(null, "", `#${t.id}`);
              }}
              className={`relative shrink-0 whitespace-nowrap inline-flex items-center min-h-12 px-4 text-[15px] font-semibold transition-opacity ${active ? "opacity-100" : "opacity-70 hover:opacity-100"}`}
            >
              {t.label}
              {active && <m.span layoutId="tab-line" className={`absolute inset-x-3 bottom-0 h-[3px] rounded-full ${dark ? "bg-turq" : "bg-indigo"}`} transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
