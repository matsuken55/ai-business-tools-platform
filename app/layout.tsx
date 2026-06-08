import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "仕事のムダ診断ラボ",
    template: "%s | 仕事のムダ診断ラボ"
  },
  description:
    "メール、見積もり、LP、FAQ、マニュアル、AI活用など、小さな業務の悩みを1分で診断します。",
  openGraph: {
    title: "仕事のムダ診断ラボ",
    description: "仕事のムダ、1分で診断。",
    type: "website",
    locale: "ja_JP"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
