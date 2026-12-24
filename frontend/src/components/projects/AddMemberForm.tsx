"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { MAX_EMAIL_LENGTH } from "@/lib/limits";
import {
  addMemberAction,
  type MemberFormState,
} from "@/lib/projects/actions";
import styles from "./Projects.module.css";

const INITIAL: MemberFormState = {};

export function AddMemberForm({ projectId }: { projectId: number }) {
  const [state, formAction, pending] = useActionState(
    addMemberAction,
    INITIAL,
  );

  return (
    <form className={styles.form} action={formAction} noValidate>
      <input type="hidden" name="projectId" value={projectId} />

      <TextField
        id="member-email"
        name="email"
        type="email"
        placeholder="Member email*"
        variant="stacked"
        autoComplete="off"
        defaultValue={state.email}
        error={Boolean(state.error)}
        errorId="member-email-error"
        required
        maxLength={MAX_EMAIL_LENGTH}
      />

      {state.error ? (
        <FormError id="member-email-error">{state.error}</FormError>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Add member
      </PrimaryButton>
    </form>
  );
}