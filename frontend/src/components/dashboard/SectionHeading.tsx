import styles from "./SectionHeading.module.css";

/**
 * The frame's two 41px column headings (`199:179` "Your projects",
 * `199:213` "Recent activity", now "Task requests"), identical in type and size.
 */
export function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className={styles.heading}>{children}</h2>;
}
