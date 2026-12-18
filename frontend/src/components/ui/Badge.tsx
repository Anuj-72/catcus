import styles from "./Badge.module.css";

/** Role and status pill shared by the project, task and request screens. */
export function Badge({
  children,
  align = "center",
}: {
  children: React.ReactNode;
  align?: "center" | "start";
}) {
  return (
    <span
      className={`${styles.badge}${align === "start" ? ` ${styles.start}` : ""}`}
    >
      {children}
    </span>
  );
}
