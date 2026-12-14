import styles from "./StatCard.module.css";

export type Metric = {
  label: string;
  value: string;
  caption: string;
};

/**
 * One of the three summary cards (`199:162`, `196:162`, `196:168`): 330x144 with
 * a 16px label, a 50px ExtraLight figure and a 12px caption.
 */
export function StatCard({ label, value, caption }: Metric) {
  return (
    <div className={styles.card}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      <p className={styles.caption}>{caption}</p>
    </div>
  );
}