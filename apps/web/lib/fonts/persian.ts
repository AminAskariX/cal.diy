import { Vazirmatn } from "next/font/google";

// Next.js self-hosts the generated font assets at build time.
// Avoid preloading a Persian font for users of other languages.
export const persianFont = Vazirmatn({
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  variable: "--font-persian",
});
