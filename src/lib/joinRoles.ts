// Who can join the pilot, shown on /join.
export const ROLES = [
  { id: "farm", en: ["Date farm", "Send one photo of your water meter each week for 2 weeks. Get a simple card back (some farms get theirs at the end, so we can compare)."], ar: ["مزرعة نخيل", "أرسل صورة عدّاد الماء مرة في الأسبوع لمدة أسبوعين، وتصلك بطاقة بسيطة (بعض المزارع تصلها في النهاية حتى نقارن)."], tone: "bg-palm text-cream" },
  { id: "ac", en: ["Mosque, majlis or place with ACs", "Let us measure the wudu or AC drain water for one hour. For mosques we ask Awqaf first."], ar: ["مسجد أو مجلس أو مكان فيه مكيّفات", "اسمح لنا بقياس ماء الوضوء أو تصريف المكيّف لمدة ساعة. للمساجد نطلب إذن الأوقاف أولاً."], tone: "bg-turq text-indigo" },
  { id: "nursery", en: ["Plant nursery", "Show a clay-pot kit next to the young palms you sell."], ar: ["مشتل", "اعرض طقم اليحلة بجانب الفسائل التي تبيعها."], tone: "bg-saffron text-indigo" },
] as const;
