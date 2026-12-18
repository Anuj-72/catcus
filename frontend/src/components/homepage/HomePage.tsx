import localFont from "next/font/local";
import { Crimson_Text, Plus_Jakarta_Sans } from "next/font/google";
import styles from "./HomePage.module.css";
import SiteNav from "./SiteNav";
import Hero from "./Hero";
import TrustedBy from "./TrustedBy";
import Benefits from "./Benefits";
import Points from "./Points";
import SiteFooter from "./SiteFooter";

// Homepage type (design/homepage/README.md §2.2) loads only on this route.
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
  src: "../../app/fonts/CactusSandwichPlainFm.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-cactus-sandwich",
  display: "swap",
});

export default function HomePage() {
  return (
    <main
      className={`${styles.page} ${crimsonText.variable} ${plusJakarta.variable} ${cactusSandwich.variable}`}
    >
      <div className={styles.heroSection}>
        <SiteNav />
        <Hero />
      </div>
      <div className={styles.middleSection}>
        <TrustedBy />
        <Benefits />
        <Points />
      </div>
      <SiteFooter />
    </main>
  );
}
