import type { Metadata, Viewport } from "next";
import { Archivo, Handjet, Readex_Pro } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";

const ui = Readex_Pro({ variable: "--font-ui", subsets: ["latin", "arabic"] });
const map = Archivo({ variable: "--font-map", subsets: ["latin"], axes: ["wdth"] });
const meter = Handjet({ variable: "--font-meter", subsets: ["latin", "arabic"] });

export const metadata: Metadata = {
  title: "Dhafra Drops",
  description: "Helping Al Dhafra farms pump less groundwater: a weekly report against each farm's own usual use, a friendly league, and AC water for young palms.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#4F5E32" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${ui.variable} ${map.variable} ${meter.variable} font-sans antialiased`}>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
