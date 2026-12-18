import Link from "next/link";
import styles from "./SiteNav.module.css";

type NavItem = {
  label: string;
  href?: string;
};

// "Specifications" and "How-To" have no section in the design yet; they render
// as plain labels rather than links to nowhere (README §8).
const NAV_ITEMS: NavItem[] = [
  { label: "Benefits", href: "#benefits" },
  { label: "Specifications" },
  { label: "How-To" },
  { label: "Contact Us", href: "#contact" },
];

export default function SiteNav() {
  return (
    <header className={styles.nav}>
      <Link
        className={styles.logo}
        href="/"
        aria-label="Catcus home"
        prefetch={false}
      >
        <img
          src="/assets/homepage/nav-logo-catcus.svg"
          alt=""
          width={200}
          height={57}
          decoding="async"
        />
      </Link>

      <nav className={styles.pill} aria-label="Main">
        {NAV_ITEMS.map((item) =>
          item.href ? (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ) : (
            <span key={item.label}>{item.label}</span>
          ),
        )}
      </nav>

      {/* The CTA is the only actionable control on the page; it opens sign-in. */}
      <Link className={styles.cta} href="/login" prefetch={false}>
        <span className={styles.ctaLabel}>Action</span>
        <span className={styles.arrowBox} aria-hidden="true">
          <span className={styles.arrowSpin}>
            <img
              className={styles.arrow}
              src="/assets/homepage/nav-cta-arrow.svg"
              alt=""
              width={13}
              height={10}
              decoding="async"
            />
          </span>
        </span>
      </Link>
    </header>
  );
}