// Who can join the pilot, shown on /join. The mosque comes first: it is the whole idea.
export const ROLES = [
  { id: "mosque", en: ["Mosque", "Let us measure the wudu water for one hour. Later, maybe, water trees around your mosque. Nothing happens without Awqaf’s approval."], ar: ["مسجد", "اسمح لنا بقياس ماء الوضوء لمدة ساعة. وبعدها ربما نسقي أشجاراً حول مسجدكم. لا شيء يبدأ بدون موافقة الأوقاف."], tone: "bg-turq text-indigo" },
  { id: "farm", en: ["Farm next to a mosque", "Take a share of the mosque’s wudu water for your young palms or shade trees."], ar: ["مزرعة بجانب مسجد", "خذ حصة من ماء الوضوء لفسائلك الصغيرة أو أشجار الظل."], tone: "bg-palm text-cream" },
  { id: "nursery", en: ["Plant nursery", "Supply young palms or Ghaf saplings for the first mosque’s rows of trees."], ar: ["مشتل", "وفّر فسائل نخيل أو شتلات غاف لصفوف الأشجار في أول مسجد."], tone: "bg-saffron text-indigo" },
] as const;
