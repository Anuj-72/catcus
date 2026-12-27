import Link from "next/link";
import { Arrow } from "./Arrow";
import styles from "./BackLink.module.css";

/** Header link back to the parent screen; the component renders the left arrow. */
export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={styles.back}>
      <Arrow direction="left" />
      {children}
    </Link>
  );
}
