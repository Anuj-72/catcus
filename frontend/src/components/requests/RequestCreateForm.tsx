"use client";

import { useActionState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import {
  submitRequestAction,
  type RequestFormState,
} from "@/lib/requests/actions";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "@/components/tasks/Tasks.module.css";

const INITIAL: RequestFormState = {};

export function RequestCreateForm({ projectId }: { projectId: number }) {
  const [state, formAction, pending] = useActionState(
    submitRequestAction,
    INITIAL,
  );

  return (
    <form className={projectStyles.form} action={formAction} noValidate>
      <input type="hidden" name="projectId" value={projectId} />

      <TextField
        id="request-title"
        name="title"
        placeholder="Request title*"
        error={Boolean(state.error)}
        required
      />
      <textarea
        id="request-description"
        name="description"
        aria-label="Description"
        placeholder="What do you need?"
        className={styles.textarea}
        required
      />
      <textarea
        id="request-comment"
        name="comment"
        aria-label="First comment"
        placeholder="First comment (optional)"
        className={styles.textarea}
      />

      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Submit request
      </PrimaryButton>
    </form>
  );
}