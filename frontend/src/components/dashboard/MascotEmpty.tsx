import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import styles from "./MascotEmpty.module.css";

/**
 * Empty state shared by the signed-in screens: the cat-cactus mascot, one
 * sentence and one role-aware link. The mascot is a vector derived from the
 * auth panel illustration (illustration paths only; no panel, wordmark or
 * grain filter).
 */
export function MascotEmpty({
  sentence,
  action,
}: {
  sentence: string;
  action: { href: string; label: string };
}) {
  return (
    <div className={styles.empty}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.mascot}
        src="/assets/dashboard/mascot-cat-cactus.svg"
        alt=""
        width={290}
        height={280}
        decoding="async"
      />
      <p className={styles.text}>{sentence}</p>
      <Link href={action.href} className={styles.action}>
        {action.label}
        <Arrow />
      </Link>
    </div>
  );
}
