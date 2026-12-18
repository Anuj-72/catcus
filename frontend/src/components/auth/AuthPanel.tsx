import Link from "next/link";
import styles from "./AuthPanel.module.css";

/**
 * The dark left panel of the login and Create Account frames (`60:314` and
 * `173:218`, both 690x986). It is identical on both pages, so it lives here
 * once; only the form box on the right changes.
 *
 * The texture is the same contour artwork as the homepage panels, but the
 * Frame crops it differently in each slot, so this is its own 690 x 986 vector
 * export rather than a shared file.
 * The tagline is one lockup split across three exported vectors: the top line,
 * the word "that", and the "matter..." scribble that overlaps it.
 */
export function AuthPanel() {
  return (
    <div className={styles.panel}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the texture is clipped by the panel radius */}
      <img
        className={styles.texture}
        src="/assets/auth/panel-texture.svg"
        alt=""
        aria-hidden="true"
        width={690}
        height={986}
        decoding="async"
        fetchPriority="high"
      />
      <div className={styles.contents}>
        <Link
          className={styles.logo}
          href="/"
          aria-label="Catcus home"
          prefetch={false}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/auth/panel-logo-catcus.svg"
            alt=""
            width={300}
            height={86}
            decoding="async"
          />
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.mascot}
          src="/assets/auth/panel-mascot.svg"
          alt=""
          aria-hidden="true"
          width={400}
          height={400}
          decoding="async"
        />
        <div className={styles.tagline}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.taglineBuilding}
            src="/assets/auth/panel-tagline-building.svg"
            alt="Building things that matter"
            width={552}
            height={92}
            decoding="async"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.taglineThat}
            src="/assets/auth/panel-tagline-that.svg"
            alt=""
            aria-hidden="true"
            width={150}
            height={68}
            decoding="async"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.taglineMark}
            src="/assets/auth/panel-tagline-mark.svg"
            alt=""
            aria-hidden="true"
            width={421}
            height={86}
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
}
