import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={styles.title}>
        Security Everywhere.
      </h1>

      <div className={styles.imageBlock}>
        <div className={styles.inner}>
          <div className={styles.sidePanel} aria-hidden="true" />

          <div className={styles.frame}>
            <div
              className={styles.scene}
              role="img"
              aria-label="A pixel-art cactus cat in a desert at sunset, surrounded by security doodles"
            />
            <img
              className={styles.mascot}
              src="/assets/homepage/hero-mascot.png"
              alt=""
              aria-hidden="true"
            />

            <img
              className={styles.key}
              src="/assets/homepage/hero-icon-key.svg"
              alt=""
              aria-hidden="true"
            />
            <span className={styles.shieldBox} aria-hidden="true">
              <img
                className={styles.shield}
                src="/assets/homepage/hero-icon-shield-check.svg"
                alt=""
              />
            </span>
            <img
              className={styles.unlock}
              src="/assets/homepage/hero-icon-unlock.svg"
              alt=""
              aria-hidden="true"
            />
            <img
              className={styles.fileDock}
              src="/assets/homepage/hero-icon-file-dock-add.svg"
              alt=""
              aria-hidden="true"
            />

            <span className={styles.arrow1Wrap} aria-hidden="true">
              <img
                className={styles.arrow1}
                src="/assets/homepage/hero-arrow-1.svg"
                alt=""
              />
            </span>
            <span className={styles.arrow2Wrap} aria-hidden="true">
              <img
                className={styles.arrow2}
                src="/assets/homepage/hero-arrow-2.svg"
                alt=""
              />
            </span>
            <img
              className={styles.arrow3}
              src="/assets/homepage/hero-arrow-3.svg"
              alt=""
              aria-hidden="true"
            />
            <span className={styles.arrow4Wrap} aria-hidden="true">
              <img
                className={styles.arrow4}
                src="/assets/homepage/hero-arrow-4.svg"
                alt=""
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}