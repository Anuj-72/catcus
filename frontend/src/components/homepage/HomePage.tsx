import styles from "./HomePage.module.css";
import SiteNav from "./SiteNav";
import Hero from "./Hero";
import TrustedBy from "./TrustedBy";
import Benefits from "./Benefits";
import Points from "./Points";
import SiteFooter from "./SiteFooter";

export default function HomePage() {
  return (
    <main className={styles.page}>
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