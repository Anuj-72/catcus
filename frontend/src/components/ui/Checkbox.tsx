import styles from "./Checkbox.module.css";

type CheckboxProps = {
  id: string;
  name: string;
  children: React.ReactNode;
  defaultChecked?: boolean;
};

/**
 * Remember Me / Terms & Conditions row from components `135:186` and `135:272`:
 * a 30x30 #B8B8B8 box with an 8px radius, 20px gap, and 25px DM Sans text.
 * The checked state is the supplied green tick, which replaces the box.
 */
export function Checkbox({
  id,
  name,
  children,
  defaultChecked,
}: CheckboxProps) {
  return (
    <label className={`u-dm ${styles.row}`} htmlFor={id}>
      <input
        id={id}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className={styles.native}
      />
      <span className={styles.box} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/auth/checkbox-checked.svg"
          alt=""
          width={30}
          height={31}
          decoding="async"
          className={styles.tick}
        />
      </span>
      <span className={styles.text}>{children}</span>
    </label>
  );
}