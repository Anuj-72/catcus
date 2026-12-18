import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

// DM Sans is used at `opsz` 14 everywhere in the design, so the axis is loaded
// here and applied through the .u-dm utility in globals.css. The homepage-only
// display faces load in HomePage.tsx so other routes do not download them.
const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  // The template adds the brand suffix to every page title; the root route uses
  // the default. The tab icon is `app/icon.svg`, which Next serves at a
  // content-hashed URL, so changing the file always busts the favicon cache.
  title: {
    default: "Catcus",
    template: "%s | Catcus",
  },
  description: "Your space is ready.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body>{children}</body>
    </html>
  );
}
