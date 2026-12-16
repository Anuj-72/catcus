"use client";

import { useActionState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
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
        autoComplete="off"
        defaultValue={state.email}
        error={Boolean(state.error)}
        required
      />

      {state.error ? (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Add member
      </PrimaryButton>
    </form>
  );
}