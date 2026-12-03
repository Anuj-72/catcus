import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  Crimson_Text,
  DM_Sans,
  Manrope,
  Marcellus,
  Pinyon_Script,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

// DM Sans is used at `opsz` 14 everywhere in the design, so the axis is loaded
// here and applied through the .u-dm utility in globals.css.
const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-dm-sans",
  display: "swap",
});

const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
});

const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
  display: "swap",
});

// Homepage type (design/homepage/README.md §2.2): Crimson Text carries the
// display and body-serif roles; Plus Jakarta Sans carries the benefits subline.
const crimsonText = Crimson_Text({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-crimson-text",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

// "Our Socials:" in the footer uses this supplied display face. next/font
// self-hosts and fingerprints it, so the raw file is never served.
const cactusSandwich = localFont({
  src: "./fonts/CactusSandwichPlainFm.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-cactus-sandwich",
  display: "swap",
});

export const metadata: Metadata = {
  // The template adds the brand suffix to every page title; the root route uses
  // the default. The tab icon is `app/icon.svg`, which Next serves at a
  // content-hashed URL, so changing the file always busts the browser's
  // favicon cache.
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
    <html
      lang="en"
      className={`${manrope.variable} ${dmSans.variable} ${marcellus.variable} ${pinyon.variable} ${crimsonText.variable} ${plusJakarta.variable} ${cactusSandwich.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
