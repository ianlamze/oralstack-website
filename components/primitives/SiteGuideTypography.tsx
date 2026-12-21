import { Inter } from "next/font/google";
import type { ComponentPropsWithoutRef } from "react";

// The global stylesheet owns the guide role. Preload its font only where a
// public page uses the role so neither fallback text nor unrelated routes pay.
const guideTypeface = Inter({ subsets: ["latin"], variable: "--font-inter" });

export function SiteGuideMain({ className = "", ...props }: ComponentPropsWithoutRef<"main">) {
  return <main {...props} className={`${guideTypeface.variable} site-guide ${className}`} />;
}

export function SiteGuideTitle({ className = "", ...props }: ComponentPropsWithoutRef<"h1">) {
  return <h1 {...props} className={`${guideTypeface.variable} site-guide-title ${className}`} />;
}
