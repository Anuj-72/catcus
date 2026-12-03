"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signupAction, type AuthState } from "@/lib/auth/actions";
import { Checkbox } from "@/components/ui/Checkbox";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SocialButton } from "@/components/ui/SocialButton";
import { TextField } from "@/components/ui/TextField";
import { AuthHeader } from "./AuthHeader";
import { DividerOr } from "./DividerOr";
import styles from "./SignupForm.module.css";

const INITIAL: AuthState = {};

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signupAction, INITIAL);

  return (
    <div className={styles.content}>
      <AuthHeader
        subtitle="Create an account with us to continue to Dashboard"
        height={275.3}
      />

      <div className={styles.socials}>
        <SocialButton
          provider="google"
          className={styles.socialButton}
        >
          Continue with Google
        </SocialButton>
        <SocialButton
          provider="github"
          className={styles.socialButton}
        >
          Continue with GitHub
        </SocialButton>
      </div>

      <DividerOr label="OR" />

      <form className={styles.form} action={formAction} noValidate>
        <div className={styles.names}>
          <TextField
            id="firstName"
            name="firstName"
            placeholder="First Name*"
            variant="name"
            autoComplete="given-name"
            defaultValue={state.firstName}
            required
          />
          <TextField
            id="lastName"
            name="lastName"
            placeholder="Last Name*"
            variant="name"
            autoComplete="family-name"
            defaultValue={state.lastName}
            required
          />
        </div>
        <TextField
          id="email"
          name="email"
          type="email"
          placeholder="Email address*"
          autoComplete="email"
          defaultValue={state.email}
          required
          className={styles.emailField}
        />
        <TextField
          id="password"
          name="password"
          type="password"
          placeholder="Password*"
          autoComplete="new-password"
          required
          className={styles.passwordField}
        />

        <div className={styles.terms}>
          <Checkbox id="terms" name="terms">
            I agree to{" "}
            <a href="#" className={styles.termsLink}>
              Terms &amp; Conditions
            </a>
          </Checkbox>
        </div>

        <PrimaryButton className={styles.cta} aria-busy={pending}>
          Continue
        </PrimaryButton>
      </form>

      <div className={styles.footerRow}>
        {state.error ? (
          <p id="form-error" role="alert" className={`u-dm ${styles.error}`}>
            {state.error}
          </p>
        ) : null}
        <p className={`u-dm ${styles.footer}`}>
          New to Catcus?{" "}
          <Link href="/login" className={styles.footerLink}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}