"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthState } from "@/lib/auth/actions";
import { Checkbox } from "@/components/ui/Checkbox";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SocialButton } from "@/components/ui/SocialButton";
import { TextField } from "@/components/ui/TextField";
import { AuthHeader } from "./AuthHeader";
import { DividerOr } from "./DividerOr";
import styles from "./LoginForm.module.css";

const INITIAL: AuthState = {};
const BAD_CREDENTIALS = "Email and/or Password is wrong";

export function LoginForm({ initialError = false }: { initialError?: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, INITIAL);
  const error = state.error ?? (initialError ? BAD_CREDENTIALS : undefined);

  return (
    <div className={styles.content}>
      <AuthHeader
        instruction={{
          src: "/assets/auth/header-instruction-login.svg",
          alt: "Log in to Catcus to continue to Dashboard",
          width: 350,
          height: 19,
        }}
        instructionGap={25}
        height={221}
      />

      <div className={styles.socials}>
        <SocialButton provider="google">Continue with Google</SocialButton>
        <SocialButton provider="github">Continue with GitHub</SocialButton>
      </div>

      <DividerOr label="OR" />

      <form className={styles.form} action={formAction} noValidate>
        <TextField
          id="email"
          name="email"
          type="email"
          placeholder="Email address*"
          autoComplete="email"
          defaultValue={state.email}
          error={Boolean(error)}
          required
        />
        <TextField
          id="password"
          name="password"
          type="password"
          placeholder="Password*"
          autoComplete="current-password"
          error={Boolean(error)}
          required
        />

        <Checkbox id="remember" name="remember">
          Remember Me
        </Checkbox>

        <PrimaryButton disabled={pending} aria-busy={pending}>
          Continue
        </PrimaryButton>

        <div className={styles.footerRow}>
          {error ? (
            <p id="form-error" role="alert" className={`u-dm ${styles.error}`}>
              {error}
            </p>
          ) : null}
          <p className={`u-dm ${styles.footer}`}>
            New to Catcus?{" "}
            <Link href="/signup" className={styles.footerLink} prefetch={false}>
              Create Account
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
