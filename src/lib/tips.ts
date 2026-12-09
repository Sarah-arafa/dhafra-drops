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
    ar: "اسقِ النخل الصبح بدري أو بعد المغرب، حتى لا يتبخر الماء من الشمس والهواء.",
    ur: "صبح سویرے یا غروبِ آفتاب کے بعد پانی دیں۔ دھوپ اور ہوا سے کم پانی ضائع ہوتا ہے۔",
    hi: "सुबह जल्दी या सूरज ढलने के बाद पानी दें। धूप और हवा से कम पानी बर्बाद होता है।",
  },
  {
    en: "Walk along the pipes once a week. Fix any leak or broken dripper you find.",
    ar: "امشِ مع خطوط الري مرة كل أسبوع، وأصلح أي تسريب أو نقّاطة مكسورة.",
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
    en: "If one palm gets too little water, fix its dripper. Don't run the whole line longer.",
    ar: "إذا نخلة ما يوصلها ماء كفاية، أصلح نقّاطتها بدل ما تطوّل مدة السقي على الخط كله.",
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

const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "7 ديسمبر" / "7 Dec": no ISO dates in messages (they flip in right-to-left text). */
export function shortDate(lang: "en" | "ar", iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return lang === "ar" ? `${d} ${AR_MONTHS[m - 1]}` : `${d} ${EN_MONTHS[m - 1]}`;
}

/** "Farm 01" → "مزرعة 01" */
export function farmName(lang: "en" | "ar", code: string) {
  return lang === "ar" ? code.replace(/^Farm/, "مزرعة") : code;
}

/** Weekly report: greeting, whole numbers, plain units, positive and never accusing. */
export function ownerMessage(lang: "en" | "ar", o: { code: string; weekEnding: string; usedM3: number; baseM3: number; pct: number }) {
  const p = Math.abs(Math.round(o.pct * 100));
  const used = Math.round(o.usedM3);
  const base = Math.round(o.baseM3);
  const d = shortDate(lang, o.weekEnding);
  if (lang === "ar") {
    const line =
      p === 0
        ? `استهلكت المزرعة ${used} متر مكعب، مثل المعتاد (${base} متر مكعب).`
        : o.pct < 0
          ? `استهلكت المزرعة ${used} متر مكعب، أقل من المعتاد بـ ${p}٪ (المعتاد ${base} متر مكعب). ما شاء الله، أحسنتم! 💧`
          : `استهلكت المزرعة ${used} متر مكعب، أكثر من المعتاد بـ ${p}٪ (المعتاد ${base} متر مكعب). يُستحسن التأكد من عدم وجود تسريب في الخطوط.`;
    return `السلام عليكم، تقرير ${farmName("ar", o.code)} الأسبوعي 💧\nالأسبوع المنتهي ${d}:\n${line}\nنرجو إرسال صورة العدّاد الأسبوع الجاي. شاكرين تعاونكم.`;
  }
  const line =
    p === 0
      ? `your farm used ${used} cubic metres, the same as usual (${base}).`
      : o.pct < 0
        ? `your farm used ${used} cubic metres, ${p}% less than usual (${base}). Well done! 💧`
        : `your farm used ${used} cubic metres, ${p}% more than usual (${base}). It may be worth checking the lines for leaks.`;
  return `Hello, here is ${o.code}'s weekly report 💧\nWeek ending ${d}: ${line}\nPlease send next week's meter photo. Thank you!`;
}

/** During the 3-week starting period: show progress so the owner keeps sending photos. */
export function baselineMessage(lang: "en" | "ar", o: { code: string; week: number; of: number }) {
  const left = Math.max(0, o.of - o.week);
  if (lang === "ar")
    return `السلام عليكم 🌴 وصلتنا صورة الأسبوع ${o.week} من ${o.of} ✓ مشكورين.\n${left ? `باقي ${left} ${left === 1 ? "أسبوع" : "أسابيع"} وتوصلكم أول مقارنة.` : "الأسبوع الجاي توصلكم أول مقارنة."}`;
  return `Hello 🌴 Week ${o.week} of ${o.of} photo received ✓ Thank you.\n${left ? `${left} more week${left === 1 ? "" : "s"} until your first comparison.` : "Your first comparison comes next week."}`;
}
