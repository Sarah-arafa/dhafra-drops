import type { Language } from "./types";

// Worker tips, one per week, rotating. English and Arabic written for this MVP;
// Urdu and Hindi are drafts that MUST be checked by a native speaker before use.
// Missing languages fall back to English.

export const LANGUAGES: { code: Language; label: string; status: "ready" | "draft" | "missing" }[] = [
  { code: "en", label: "English", status: "ready" },
  { code: "ar", label: "العربية", status: "ready" },
  { code: "ur", label: "اردو", status: "draft" },
  { code: "hi", label: "हिन्दी", status: "draft" },
  { code: "ml", label: "മലയാളം", status: "missing" },
  { code: "bn", label: "বাংলা", status: "missing" },
];

type Tip = Partial<Record<Language, string>> & { en: string; source?: string };

export const TIPS: Tip[] = [
  {
    en: "Water early in the morning or after sunset. Less water is lost to the sun and wind.",
    ar: "اسقِ في الصباح الباكر أو بعد الغروب، فيضيع ماء أقل بسبب الشمس والرياح.",
    ur: "صبح سویرے یا غروبِ آفتاب کے بعد پانی دیں۔ دھوپ اور ہوا سے کم پانی ضائع ہوتا ہے۔",
    hi: "सुबह जल्दी या सूरज ढलने के बाद पानी दें। धूप और हवा से कम पानी बर्बाद होता है।",
  },
  {
    en: "Walk along the pipes once a week. Fix any leak or broken dripper you find.",
    ar: "امشِ على طول الأنابيب مرة كل أسبوع، وأصلح أي تسريب أو نقّاط مكسور.",
    ur: "ہفتے میں ایک بار پائپوں کے ساتھ چلیں۔ جو بھی رساؤ یا ٹوٹا ڈرپر ملے، اسے ٹھیک کریں۔",
    hi: "हफ्ते में एक बार पाइपों के साथ-साथ चलें। कोई भी लीक या टूटा ड्रिपर मिले तो ठीक करें।",
  },
  {
    en: "Keep the water at least 1 metre from the palm trunk. A wet trunk base weakens the palm.",
    ar: "أبقِ الماء على بُعد متر واحد على الأقل من جذع النخلة؛ فبلل قاعدة الجذع يُضعف النخلة.",
    ur: "پانی کھجور کے تنے سے کم از کم 1 میٹر دور رکھیں۔ تنے کی گیلی جڑ کھجور کو کمزور کرتی ہے۔",
    hi: "पानी खजूर के तने से कम से कम 1 मीटर दूर रखें। तने का गीला निचला हिस्सा पेड़ को कमज़ोर करता है।",
    source: "Abu Dhabi Farmers' Services Centre advice, reported by Gulf News",
  },
  {
    en: "Cover open water tanks. Sun and wind take water from an open tank every day.",
    ar: "غطِّ خزانات المياه المكشوفة؛ فالشمس والرياح تأخذان من الماء كل يوم.",
    ur: "کھلے پانی کے ٹینک ڈھانپ دیں۔ دھوپ اور ہوا ہر روز کھلے ٹینک سے پانی اڑا لیتی ہیں۔",
    hi: "खुली पानी की टंकियों को ढक दें। धूप और हवा हर दिन खुली टंकी से पानी उड़ा देती हैं।",
  },
  {
    en: "Check that every dripper gives the same flow. Don't leave water running on one palm to fix another.",
    ar: "تأكد أن كل نقّاط يعطي الكمية نفسها، ولا تترك الماء يجري على نخلة لتعويض أخرى.",
    ur: "دیکھیں کہ ہر ڈرپر ایک جیسا پانی دے۔ ایک کھجور کو ٹھیک کرنے کے لیے دوسری پر پانی چلتا نہ چھوڑیں۔",
    hi: "देखें कि हर ड्रिपर एक जैसा पानी दे। एक पेड़ के लिए दूसरे पर पानी चलता न छोड़ें।",
    source: "Abu Dhabi Farmers' Services Centre advice, reported by Gulf News",
  },
  {
    en: "In winter palms need much less water than in summer. Shorten the watering time.",
    ar: "في الشتاء تحتاج النخلة ماءً أقل بكثير من الصيف، فقلّل مدة السقي.",
    ur: "سردیوں میں کھجور کو گرمیوں سے بہت کم پانی چاہیے۔ پانی دینے کا وقت کم کریں۔",
    hi: "सर्दियों में खजूर को गर्मियों से बहुत कम पानी चाहिए। पानी देने का समय कम करें।",
    source: "Liwa evapotranspiration in Dec–Jan is about a third of June (Open-Meteo 2024)",
  },
];

export function tipFor(lang: Language, weekIndex: number) {
  const tip = TIPS[((weekIndex % TIPS.length) + TIPS.length) % TIPS.length];
  return tip[lang] ?? tip.en;
}

export function ownerMessage(
  lang: "en" | "ar",
  o: { code: string; weekEnding: string; usedM3: number; baseM3: number; pct: number },
) {
  const p = Math.abs(Math.round(o.pct * 100));
  const used = o.usedM3.toFixed(1);
  const base = o.baseM3.toFixed(1);
  if (lang === "ar") {
    const trend =
      o.pct < 0 ? `أقل بنسبة ${p}% من استهلاكك المعتاد (${base} م³). أحسنت! 💧` : o.pct > 0 ? `أكثر بنسبة ${p}% من استهلاكك المعتاد (${base} م³). هل هناك تسريب؟` : `مثل استهلاكك المعتاد (${base} م³).`;
    return `قطرات الظفرة – ${o.code}\nالأسبوع المنتهي في ${o.weekEnding}:\nاستخدمت مزرعتك ${used} م³، ${trend}\nأرسل صورة العدّاد الأسبوع القادم.`;
  }
  const trend =
    o.pct < 0 ? `${p}% less than your usual ${base} m³. Well done! 💧` : o.pct > 0 ? `${p}% more than your usual ${base} m³. Any leaks?` : `the same as your usual ${base} m³.`;
  return `Dhafra Drops – ${o.code}\nWeek ending ${o.weekEnding}:\nYour farm used ${used} m³, ${trend}\nPlease send next week's meter photo.`;
}
