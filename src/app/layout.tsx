import type { Metadata, Viewport } from "next";
import { Alexandria, Rakkas } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";

const display = Rakkas({ variable: "--font-display", weight: "400", subsets: ["latin", "arabic"] });
const ui = Alexandria({ variable: "--font-ui", subsets: ["latin", "arabic"] });

export const metadata: Metadata = {
  title: "Dhafra Drops · قطرات الظفرة",
  description: "Date farms in Al Dhafra saving water, one week at a time: a meter photo on WhatsApp, a simple weekly report back.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#1B2559" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${ui.variable} font-sans antialiased`}>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
