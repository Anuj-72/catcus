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
        instruction={{
          src: "/assets/auth/header-instruction-signup.svg",
          alt: "Create account with us to continue to Dashboard",
          width: 408.435,
          height: 14.8672,
        }}
        instructionGap={30}
        height={221.8672}
      />

      <div className={styles.socials}>
        <SocialButton provider="google">Continue with Google</SocialButton>
        <SocialButton provider="github">Continue with GitHub</SocialButton>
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
        />
        <TextField
          id="password"
          name="password"
          type="password"
          placeholder="Password*"
          autoComplete="new-password"
          required
        />

        <Checkbox id="terms" name="terms">
          I agree to{" "}
          <a href="#" className={styles.termsLink}>
            Terms &amp; Conditions
          </a>
        </Checkbox>

        <PrimaryButton disabled={pending} aria-busy={pending}>
          Continue
        </PrimaryButton>

        <div className={styles.footerRow}>
          {state.error ? (
            <p id="form-error" role="alert" className={`u-dm ${styles.error}`}>
              {state.error}
            </p>
          ) : null}
          <p className={`u-dm ${styles.footer}`}>
            Already have an account?{" "}
            <Link href="/login" className={styles.footerLink} prefetch={false}>
              Login
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
