import Link from "next/link";
import styles from "./BackLink.module.css";

/** Header link back to the parent screen. The caller supplies the arrow. */
export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={styles.back}>
      {children}
    </Link>
  );
}
