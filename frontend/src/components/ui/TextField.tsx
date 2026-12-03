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
  defaultValue?: string;
  required?: boolean;
  /** `name` is the 306x77 first/last name variant from `97:181`. */
  variant?: "full" | "name";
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
  defaultValue,
  required,
  variant = "full",
  className,
}: TextFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div
      className={`${styles.field}${variant === "name" ? ` ${styles.name}` : ""}${
        error ? ` ${styles.invalid}` : ""
      }${className ? ` ${className}` : ""}`}
    >
      <input
        id={id}
        name={name}
        type={isPassword && showPassword ? "text" : type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        required={required}
        aria-invalid={error || undefined}
        aria-describedby={error ? "form-error" : undefined}
        className={`u-dm ${styles.input}${isPassword ? ` ${styles.withEye}` : ""}`}
      />
      <label htmlFor={id} className={`u-dm ${styles.label}`}>
        {placeholder}
      </label>
      {isPassword ? (
        <button
          type="button"
          className={styles.eye}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          onClick={() => setShowPassword((shown) => !shown)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/auth/eye.svg" alt="" />
        </button>
      ) : null}
    </div>
  );
}