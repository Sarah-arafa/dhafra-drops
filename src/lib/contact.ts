// Who runs Dhafra Drops, and where "Join" answers go.
// Set NEXT_PUBLIC_WHATSAPP (international format, digits only, e.g. 9715XXXXXXXX) on Vercel or in .env.local.
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");
export const BUILDER = {
  en: "A student entry in the Tatweer Hackathon, Al Dhafra. Not a government body or a company.",
  ar: "مشروع طلابي مشارك في هاكاثون تطوير – الظفرة. ليس جهة حكومية ولا شركة.",
};

export const waLink = (text: string) => (WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}` : "");
