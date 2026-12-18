import styles from "./TrustedBy.module.css";

export default function TrustedBy() {
  return (
    <section className={styles.section} aria-labelledby="trusted-title">
      <h2 id="trusted-title" className={styles.label}>
        Trusted By:
      </h2>

      <ul className={styles.logos}>
        <li>
          <img
            className={styles.logo1}
            src="/assets/homepage/trusted-logo-1-diracai.png"
            alt="DiracAI"
            width={200}
            height={200}
            loading="lazy"
            decoding="async"
          />
        </li>
        <li>
          <img
            className={styles.logo2}
            src="/assets/homepage/trusted-logo-2.svg"
            alt=""
            aria-hidden="true"
            width={100}
            height={83}
            loading="lazy"
            decoding="async"
          />
        </li>
        <li>
          <img
            className={styles.logo3}
            src="/assets/homepage/trusted-logo-3.svg"
            alt=""
            aria-hidden="true"
            width={100}
            height={91}
            loading="lazy"
            decoding="async"
          />
        </li>
        <li>
          <img
            className={styles.logo4}
            src="/assets/homepage/trusted-logo-4.svg"
            alt=""
            aria-hidden="true"
            width={100}
            height={73}
            loading="lazy"
            decoding="async"
          />
        </li>
        <li>
          <img
            className={styles.logo5}
            src="/assets/homepage/trusted-logo-5.svg"
            alt=""
            aria-hidden="true"
            width={100}
            height={100}
            loading="lazy"
            decoding="async"
          />
        </li>
      </ul>
    </section>
  );
}