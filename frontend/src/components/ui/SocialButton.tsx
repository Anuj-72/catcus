import styles from "./SocialButton.module.css";

type SocialButtonProps = {
  provider: "google" | "github";
  children: React.ReactNode;
  /** The signup frame draws the same button 2px taller. */
  className?: string;
};

/**
 * Provider button from `82:632`: 306 wide, 35px icon at 16 from the edge, 15px
 * gap, 25px DM Sans Light label. The Google mark is the supplied logo masked by
 * the supplied 35x35 mask, exactly as the Figma instance composes it.
 */
export function SocialButton({
  provider,
  children,
  className,
}: SocialButtonProps) {
  return (
    // TODO: OAuth — both providers are no-ops until the OAuth phase.
    <button
      type="button"
      className={`u-dm ${styles.button}${className ? ` ${className}` : ""}`}
    >
      {provider === "google" ? (
        <span className={styles.google} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/auth/social-google.svg"
            alt=""
            width={27}
            height={28}
            decoding="async"
            className={styles.googleLogo}
          />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/assets/auth/social-github.svg"
          alt=""
          aria-hidden="true"
          width={25}
          height={25}
          decoding="async"
          className={styles.icon}
        />
      )}
      <span className={styles.label}>{children}</span>
    </button>
  );
}