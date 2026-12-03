import Link from "next/link";
import styles from "./AuthPanel.module.css";

/**
 * The dark left panel of the login and Create Account frames (`60:314` and
 * `82:674`, both 690x986). It is identical on both pages, so it lives here
 * once; only the form box on the right changes.
 *
 * The texture is the same Figma image fill as the homepage side panel
 * (byte-identical export), so the asset is shared rather than duplicated.
 */
export function AuthPanel() {
  return (
    <div className={styles.panel}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the texture is clipped by the panel radius */}
      <img
        className={styles.texture}
        src="/assets/homepage/hero-sides-panel-texture.png"
        alt=""
        aria-hidden="true"
      />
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
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.tagline}
        src="/assets/auth/panel-tagline.svg"
        alt="Building things that matter"
      />
    </div>
  );
}