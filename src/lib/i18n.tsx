"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "ar";

// Public pages only (story, my farm, how it works). The team console stays English.
const dict = {
  name: { en: "Dhafra Drops", ar: "قطرات الظفرة" },
  headline: { en: "Every wudu waters a tree.", ar: "كل وضوء يسقي شجرة." },
  sub: {
    en: "Wudu water goes down the drain five times a day. In Al Dhafra it can water young palms and Ghaf trees around the mosque instead, with each side taking its turn, and the farm next door too.",
    ar: "ماء الوضوء يذهب للمجاري خمس مرات في اليوم. في الظفرة يمكن أن يسقي الفسائل وأشجار الغاف حول المسجد، كل جهة بدورها، والمزرعة المجاورة أيضاً.",
  },
  why: {
    en: "Farms here water date palms from wells. Pumping too much makes the well water salty. Every litre saved keeps it sweet.",
    ar: "المزارع هنا تسقي النخيل من الآبار، والضخ الزائد يملّح ماي الطوي. كل لتر نوفّره يحافظ عليه حلو.",
  },
  step1: { en: "The farm sends a photo of its water meter", ar: "المزرعة ترسل صورة عدّاد الماء" },
  step2: { en: "We compare it with the farm’s normal week", ar: "نقارنها بأسبوع المزرعة المعتاد" },
  step3: { en: "The farm gets a simple card on WhatsApp, in English or Arabic", ar: "تصل المزرعة بطاقة بسيطة على واتساب، بالعربي أو الإنجليزي" },
  howTitle: { en: "How it works", ar: "كيف تعمل" },
  exampleCard: { en: "This is the card a farm receives", ar: "هذه البطاقة التي تصل المزرعة" },
  example: { en: "Example", ar: "مثال" },
  seeExample: { en: "See an example farm’s week", ar: "شاهد أسبوع مزرعة نموذجية" },
  howWeKnow: { en: "How we know it works", ar: "كيف نعرف أنها تنجح" },
  soFar: { en: "Saved so far", ar: "وفّرنا حتى الآن" },
  litres: { en: "litres", ar: "لتر" },
  aboutTankers: { en: "about", ar: "حوالي" },
  tankers: { en: "water tankers", ar: "تانكر ماء" },
  exampleData: { en: "Example numbers until real farms join", ar: "أرقام توضيحية حتى تنضم مزارع حقيقية" },
  acTitle: { en: "Also: catching air-conditioner water", ar: "وأيضاً: نجمع ماء المكيّفات" },
  acText: {
    en: "Air conditioners drip clean water that usually goes down the drain. We send it to young palms through a clay pot buried in the soil.",
    ar: "المكيّفات تقطّر ماءً نظيفاً يذهب عادةً للمجاري. نوصله للفسائل الصغيرة عبر يحلة مدفونة في التراب.",
  },
  acSoFar: { en: "litres caught so far", ar: "لتر جمعناها حتى الآن" },
  team: { en: "Team login", ar: "دخول الفريق" },
  myFarm: { en: "Your farm this week", ar: "مزرعتك هذا الأسبوع" },
  learning: { en: "Learning your farm’s normal week", ar: "نتعرّف على أسبوع مزرعتك المعتاد" },
  photosOf: { en: "photos received of", ar: "صور وصلت من" },
  firstReport: { en: "Your first card comes after 3 weekly photos.", ar: "أول بطاقة تصلك بعد 3 صور أسبوعية." },
  leagueTitle: { en: "How farms are doing", ar: "كيف حال المزارع" },
  leagueSub: {
    en: "Farms are grouped by how much less water they used than their own normal week (last 4 weeks). No names, no meter numbers.",
    ar: "المزارع في مجموعات حسب توفيرها مقارنة بأسبوعها المعتاد (آخر 4 أسابيع). بدون أسماء ولا قراءات عدّادات.",
  },
  leagueOpens: { en: "The league opens when 3 farms have joined", ar: "تبدأ المقارنة بين المزارع عند انضمام 3 مزارع" },
  back: { en: "Back to the story", ar: "العودة للقصة" },
} as const;

export type Key = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({ lang: "en", setLang: () => {}, t: (k) => dict[k].en });

export function LangProvider({ children, force }: { children: React.ReactNode; force?: Lang }) {
  const [lang, setLangState] = useState<Lang>(force ?? "en");
  useEffect(() => {
    if (force) return;
    try {
      const param = new URLSearchParams(location.search).get("lang");
      const saved = localStorage.getItem("drops-lang");
      const choice = param ?? saved ?? (navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en");
      if (choice === "ar" || choice === "en") setLangState(choice);
    } catch {}
  }, [force]);
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("drops-lang", l);
    } catch {}
  };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k][lang] }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
