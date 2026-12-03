import styles from "./DividerOr.module.css";

/**
 * The "OR" rule from `82:451`: two 277.065 lines with 13px gaps around a 39px
 * 30px DM Sans ExtraLight label, in a 620x42 row.
 */
export function DividerOr({ label }: { label: string }) {
  return (
    <div className={styles.row}>
      <span className={styles.line} aria-hidden="true" />
      <span className={`u-dm ${styles.label}`}>{label}</span>
      <span className={styles.line} aria-hidden="true" />
    </div>
  );
}