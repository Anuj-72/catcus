import styles from "./CactusSpine.module.css";

/**
 * Cactus checkpoints: one spine slot per checkpoint the task actually has
 * (0–5). Slots fill as checkpoints complete; the issuer defines them and the
 * assignee completes them. Decorative, single colour, small; the count is
 * always stated in text beside it.
 */
export function CactusSpine({
  total,
  complete,
}: {
  total: number;
  complete: number;
}) {
  if (total <= 0) return null;
  const filled = Math.max(0, Math.min(complete, total));
  return (
    <span className={styles.spine} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`${styles.slot}${index < filled ? ` ${styles.on}` : ""}`}
        />
      ))}
    </span>
  );
}
