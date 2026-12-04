import styles from "./DividerOr.module.css";

/**
 * The "OR" rule from `82:451`: one 514px line with the 20px DM Sans ExtraLight
 * label sitting on it over a box-coloured gap.
 */
export function DividerOr({ label }: { label: string }) {
  return (
    <div className={styles.row}>
      <span className={styles.line} aria-hidden="true" />
      <span className={`u-dm ${styles.label}`}>{label}</span>
    </div>
  );
}
