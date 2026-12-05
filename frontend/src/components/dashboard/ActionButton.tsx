import styles from "./ActionButton.module.css";

type ActionButtonProps = {
  children: React.ReactNode;
  /**
   * `texture` is the frame's filled button ("New project"), drawn on the
   * sidebar texture; `cream` is the lighter one ("Review access").
   */
  variant?: "texture" | "cream";
};

/**
 * The frame's two 46px buttons. Neither has a destination yet — see
 * `docs/LIMITATIONS.md` — so both are `type="button"` no-ops, as the OAuth
 * buttons already are.
 */
export function ActionButton({
  children,
  variant = "texture",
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
