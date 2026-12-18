"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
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
        variant="stacked"
        error={Boolean(state.error)}
        required
      />
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="request-description">
          Description*
        </label>
        <textarea
          id="request-description"
          name="description"
          className={styles.textarea}
          required
        />
      </div>
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="request-comment">
          First comment (optional)
        </label>
        <textarea
          id="request-comment"
          name="comment"
          className={styles.textarea}
        />
      </div>

      {state.error ? <FormError>{state.error}</FormError> : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Submit request
      </PrimaryButton>
    </form>
  );
}