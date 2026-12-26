import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import { CivicStoreProvider } from "@/lib/store/CivicStoreContext";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CivicNest HOA — AI Property Violation & Municipal Compliance OS",
  description:
    "Every violation noticed. Every fine fair. Every decision on record. Structured violation intake, published fine schedules, Bangla-English notices, cure tracking, appeals, and full audit trails for Dhaka HOAs and municipalities.",
  keywords: [
    "HOA management Bangladesh",
    "Dhaka housing society software",
    "property violation tracking",
    "municipal compliance software",
    "CivicNest HOA",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={hindSiliguri.variable}>
      <body className="min-h-screen bg-[#FAF6EE] text-[#11241E] antialiased">
        <CivicStoreProvider>{children}</CivicStoreProvider>
      </body>
    </html>
  );
}
