import styles from "./WelcomeHeader.module.css";

/** Welcome header `199:153`: the headline block, with no inert action button. */
export function WelcomeHeader() {
  return (
    <section className={styles.header}>
      <div className={styles.message}>
        <h1 className={styles.title}>Your work, at a glance.</h1>
        <p className={styles.body}>
          Welcome back. Here’s what’s happening in your projects.
        </p>
      </div>
    </section>
  );
}