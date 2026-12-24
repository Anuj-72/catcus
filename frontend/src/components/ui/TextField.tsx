"use client";

import { useState } from "react";
import styles from "./TextField.module.css";

type TextFieldProps = {
  id: string;
  name: string;
  /** Doubles as the floating label, exactly as the design draws it. */
  placeholder: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  error?: boolean;
  /** Id of the form's error paragraph; defaults to the auth form's `form-error`. */
  errorId?: string;
  defaultValue?: string;
  required?: boolean;
  maxLength?: number;
  dir?: "auto" | "ltr" | "rtl";
  /** `name` is the 306x77 first/last name variant from `97:181`; `stacked` is
   *  the signed-in management style with the label above the input. */
  variant?: "full" | "name" | "stacked";
  /** Extra class on the field wrapper, for layout margins. */
  className?: string;
};

/**
 * Floating-label field from the design's Email / Password / First Name / Last
 * Name components. Default state is a 1px #B8B8B8 box with the placeholder
 * only; focus or a typed value raises the 2px #294936 border and floats the
 * label onto it. Password fields carry the eye toggle.
 */
export function TextField({
  id,
  name,
  placeholder,
  type = "text",
  autoComplete,
  error = false,
  errorId = "form-error",
  defaultValue,
  required,
  maxLength,
  dir,
  variant = "full",
  className,
}: TextFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const stacked = variant === "stacked";

  return (
    <div
      className={`${styles.field}${variant === "name" ? ` ${styles.name}` : ""}${
        stacked ? ` ${styles.stacked}` : ""
      }${error ? ` ${styles.invalid}` : ""}${
        className ? ` ${className}` : ""
      }`}
    >
      {stacked ? (
        <label htmlFor={id} className={`u-dm ${styles.stackedLabel}`}>
          {placeholder}
        </label>
      ) : null}
      <input
        id={id}
        name={name}
        type={isPassword && showPassword ? "text" : type}
        placeholder={stacked ? undefined : placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        required={required}
        maxLength={maxLength}
        dir={dir}
        aria-invalid={error || undefined}
        aria-describedby={error ? errorId : undefined}
        className={`u-dm ${styles.input}${
          stacked ? ` ${styles.stackedInput}` : ""
        }${isPassword ? ` ${styles.withEye}` : ""}`}
      />
      {!stacked ? (
        <label htmlFor={id} className={`u-dm ${styles.label}`}>
          {placeholder}
        </label>
      ) : null}
      {isPassword ? (
        <button
          type="button"
          className={styles.eye}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          onClick={() => setShowPassword((shown) => !shown)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/auth/eye.svg"
            alt=""
            width={25}
            height={25}
            decoding="async"
          />
        </button>
      ) : null}
    </div>
  );
}