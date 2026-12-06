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
      />
      <div className={styles.contents}>
        <Link className={styles.logo} href="/" aria-label="Catcus home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/auth/panel-logo-catcus.svg" alt="" />
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.mascot}
          src="/assets/auth/panel-mascot.svg"
          alt=""
          aria-hidden="true"
        />
        <div className={styles.tagline}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.taglineBuilding}
            src="/assets/auth/panel-tagline-building.svg"
            alt="Building things that matter"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.taglineThat}
            src="/assets/auth/panel-tagline-that.svg"
            alt=""
            aria-hidden="true"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.taglineMark}
            src="/assets/auth/panel-tagline-mark.svg"
            alt=""
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
