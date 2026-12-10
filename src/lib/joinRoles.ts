// Who can join the pilot, shown on /join.
export const ROLES = [
  { id: "farm", en: ["Date farm", "Send one photo of your water meter each week for 2 weeks. Get a simple card back (some farms get theirs at the end, so we can compare)."], ar: ["مزرعة نخيل", "أرسل صورة عدّاد الماء مرة في الأسبوع لمدة أسبوعين، وتصلك بطاقة بسيطة (بعض المزارع تصلها في النهاية حتى نقارن)."], tone: "bg-palm text-cream" },
  { id: "ac", en: ["Place with air conditioners", "Majlis, café, hotel or farmhouse: let us measure your AC drain water for one hour."], ar: ["مكان فيه مكيّفات", "مجلس أو مقهى أو فندق أو بيت مزرعة: اسمح لنا بقياس ماء تصريف المكيّف لمدة ساعة."], tone: "bg-turq text-indigo" },
  { id: "nursery", en: ["Plant nursery", "Show a clay-pot kit next to the young palms you sell."], ar: ["مشتل", "اعرض طقم اليحلة بجانب الفسائل التي تبيعها."], tone: "bg-saffron text-indigo" },
] as const;
