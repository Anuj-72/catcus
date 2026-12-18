import styles from "./Hero.module.css";

/**
 * The hero illustration is two vector exports stacked in one 1375 x 639 block:
 * the green contour panel behind, the desert scene card in front of it. The
 * card's black stroke, its rounded top corners and its square bottom edge all
 * arrive painted in its own export — no CSS border or radius is involved.
 *
 * The panel is the block's fixed base; the card is not. The design's two hero
 * states (`223:20641`, `223:20643`) hold the panel at y 139 and move the card
 * from y 70 to y 0, so the card is what rises, out of a stationary base, and the
 * prototype plays that on open. See `Hero.module.css`.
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
          width={1030}
          height={639}
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
