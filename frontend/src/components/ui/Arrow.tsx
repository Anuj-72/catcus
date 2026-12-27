import styles from "./Arrow.module.css";

/**
 * The one arrow mark used by signed-in links: a 14 px stroked chevron with a
 * short tail, inheriting the link's colour. Decorative; the label carries the
 * action.
 */
export function Arrow({
  direction = "right",
  className,
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      className={`${styles.arrow}${className ? ` ${className}` : ""}`}
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {direction === "left" ? (
        <path d="M13.5 8h-11M7 3.5 2.5 8 7 12.5" />
      ) : (
        <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
      )}
    </svg>
  );
}
