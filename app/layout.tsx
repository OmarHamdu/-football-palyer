import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

// تحميل الخط العربي الاحترافي
const cairo = Cairo({ subsets: ["latin", "arabic"] });

export const metadata: Metadata = {
  title: "Kings Guess Game 👑",
  description: "لعبة تخمين مسيرة اللاعبين - Kings Tech",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>{children}</body>
    </html>
  );
}