import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { getLang } from "@/lib/i18n/server";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "ml", template: "%s | ml" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#17130f" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={await getLang()} className={schibsted.variable}>
      <body>{children}</body>
    </html>
  );
}
