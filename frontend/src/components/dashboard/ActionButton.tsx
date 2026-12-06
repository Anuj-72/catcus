import styles from "./ActionButton.module.css";

type ActionButtonProps = {
  children: React.ReactNode;
  /**
   * `green` is the frame's filled button ("New project"), on the homepage's
   * Action-button green; `cream` is the lighter one ("Review access").
   */
  variant?: "green" | "cream";
};

/**
 * The frame's two 46px buttons. Neither has a destination yet — see
 * `docs/LIMITATIONS.md` — so both are `type="button"` no-ops, as the OAuth
 * buttons already are.
 */
export function ActionButton({
  children,
  variant = "green",
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
    >
      {children}
    </button>
  );
}
