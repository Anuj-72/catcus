import styles from "./PrimaryButton.module.css";

export function PrimaryButton({
  compact = false,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { compact?: boolean }) {
  return (
    <button
      type="submit"
      className={`u-dm ${styles.button}${compact ? ` ${styles.compact}` : ""}${
        className ? ` ${className}` : ""
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
