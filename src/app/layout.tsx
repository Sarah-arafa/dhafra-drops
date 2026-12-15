import type { Metadata, Viewport } from "next";
import { Alexandria, Rakkas } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";

const display = Rakkas({ variable: "--font-display", weight: "400", subsets: ["latin", "arabic"] });
const ui = Alexandria({ variable: "--font-ui", subsets: ["latin", "arabic"] });

export const metadata: Metadata = {
  title: "قطرات الظفرة · Dhafra Drops",
  description: "كل وضوء يسقي شجرة: ماء الوضوء يسقي الفسائل وأشجار الغاف حول مساجد الظفرة، كل جهة بدورها. Every wudu waters a tree: wudu water waters young palms and Ghaf trees around Al Dhafra mosques, side by side in turn.",
  openGraph: {
    title: "قطرات الظفرة · Dhafra Drops",
    description: "كل وضوء يسقي شجرة · Every wudu waters a tree. Free pilot for Al Dhafra mosques.",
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
