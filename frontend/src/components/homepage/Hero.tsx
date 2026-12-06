import styles from "./Hero.module.css";

/**
 * The hero illustration is two vector exports stacked in one 1375 x 639 block:
 * the green contour panel behind, the desert scene card on top of it. The
 * scene export is clipped by Figma to the frame's visible 1030 x 569, so the
 * card's 15px black stroke, its 35px top radius and the cut-off bottom edge all
 * arrive already painted — no CSS border or overflow trick is involved.
 */
export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={styles.title}>
        Security Everywhere.
      </h1>

      <div className={styles.imageBlock}>
        <div className={styles.sidePanel} aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- the card's radius and stroke are painted in the export */}
        <img
          className={styles.scene}
          src="/assets/homepage/hero-scene.svg"
          alt="A pixel-art cactus cat in a desert at sunset, surrounded by security doodles"
        />
      </div>
    </section>
  );
}
