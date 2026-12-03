import styles from "./AuthHeader.module.css";

type AuthHeaderProps = {
  subtitle: string;
  /** The heading block's height in the frame: 280.8 (login) / 275.3 (signup). */
  height: number;
};

/**
 * The right box's heading block (`82:672` / `82:701`): the spiky CATCUS
 * wordmark, the "Welcome" lettering and a subtitle. The wordmark and "Welcome"
 * are the supplied vectors; the subtitle is live DM Sans so its copy stays
 * editable (and the signup typo could be fixed). Vertical offsets are the
 * Figma node positions, measured from the box top.
 */
export function AuthHeader({ subtitle, height }: AuthHeaderProps) {
  return (
    <header className={styles.header} style={{ height: `calc(${height} * var(--u))` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.wordmark}
        src="/assets/auth/header-wordmark.svg"
        alt="Catcus"
      />
      <h1 className={styles.heading}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.welcome}
          src="/assets/auth/header-welcome.svg"
          alt="Welcome"
        />
      </h1>
      <p className={`u-dm ${styles.subtitle}`}>{subtitle}</p>
    </header>
  );
}