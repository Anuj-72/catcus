"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { MAX_TITLE_LENGTH } from "@/lib/limits";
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
        errorId="request-create-error"
        required
        maxLength={MAX_TITLE_LENGTH}
        dir="auto"
      />
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="request-description">
          Description*
        </label>
        <textarea
          id="request-description"
          name="description"
          className={styles.textarea}
          aria-describedby={state.error ? "request-create-error" : undefined}
          dir="auto"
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
          dir="auto"
        />
      </div>

      {state.error ? (
        <FormError id="request-create-error">{state.error}</FormError>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Submit request
      </PrimaryButton>
    </form>
  );
}