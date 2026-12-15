import type { Metadata, Viewport } from "next";
import { Alexandria, Rakkas } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";

const display = Rakkas({ variable: "--font-display", weight: "400", subsets: ["latin", "arabic"] });
const ui = Alexandria({ variable: "--font-ui", subsets: ["latin", "arabic"] });

export const metadata: Metadata = {
  title: "قطرات الظفرة · Dhafra Drops",
  description: "ضخ أقل، آبار أعذب: بطاقة ماء أسبوعية لمزارع الظفرة على واتساب، وماء الوضوء والمكيّفات من المسجد للفسائل. Less pumping, fresher wells: a weekly water card for Al Dhafra farms.",
  openGraph: {
    title: "قطرات الظفرة · Dhafra Drops",
    description: "انضم للتجربة مجاناً · Join the free pilot: one meter photo a week, a simple card back.",
    locale: "ar_AE",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#1B2559" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* language + direction before first paint, so Arabic phones never see the page flip */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=new URLSearchParams(location.search).get("lang");var l=p||localStorage.getItem("drops-lang")||((navigator.language||"").toLowerCase().indexOf("ar")===0?"ar":"en");if(l==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl"}}catch(e){}`,
          }}
        />
      </head>
      <body className={`${display.variable} ${ui.variable} font-sans antialiased`}>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
