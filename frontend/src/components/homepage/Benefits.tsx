import styles from "./Benefits.module.css";

export default function Benefits() {
  return (
    <section id="benefits" className={styles.section} aria-labelledby="benefits-title">
      <p className={styles.label}>Benefits:</p>
      <h2 id="benefits-title" className={styles.headline}>
        We’ve cracked it, the code.
      </h2>
      <p className={styles.subline}>
        We shifted the focus to secure auth and reusable code
      </p>
    </section>
  );
}