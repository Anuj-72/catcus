"use client";

import { useActionState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import {
  resubmitRequestAction,
  reviewRequestAction,
  updateRequestAction,
  type RequestFormState,
} from "@/lib/requests/actions";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "@/components/tasks/Tasks.module.css";

const INITIAL: RequestFormState = {};

export function RequestEditForm({
  projectId,
  requestId,
  title,
  description,
}: {
  projectId: number;
  requestId: number;
  title: string;
  description: string;
}) {
  const [state, formAction, pending] = useActionState(
    updateRequestAction,
    INITIAL,
  );

  return (
    <form className={projectStyles.form} action={formAction} noValidate>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="requestId" value={requestId} />

      <TextField
        id="request-title-edit"
        name="title"
        placeholder="Request title*"
        defaultValue={title}
        error={Boolean(state.error)}
        required
      />
      <textarea
        id="request-description-edit"
        name="description"
        aria-label="Description"
        className={styles.textarea}
        defaultValue={description}
        required
      />

      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Save changes
      </PrimaryButton>
    </form>
  );
}

export function RequestResubmitForm({
  projectId,
  requestId,
}: {
  projectId: number;
  requestId: number;
}) {
  const [state, formAction, pending] = useActionState(
    resubmitRequestAction,
    INITIAL,
  );

  return (
    <form className={projectStyles.form} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="requestId" value={requestId} />

      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        className={styles.secondaryButton}
        disabled={pending}
        aria-busy={pending}
      >
        Resubmit request
      </button>
    </form>
  );
}

export function ReviewForm({
  projectId,
  requestId,
}: {
  projectId: number;
  requestId: number;
}) {
  const [state, formAction, pending] = useActionState(
    reviewRequestAction,
    INITIAL,
  );

  return (
    <form className={projectStyles.form} action={formAction} noValidate>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="requestId" value={requestId} />

      <textarea
        id="review-comment"
        name="comment"
        aria-label="Review comment"
        placeholder="Reason or what to change (required to request changes, optional to reject)"
        className={styles.textarea}
      />

      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}

      <div className={styles.actions}>
        <button
          type="submit"
          name="intent"
          value="request-changes"
          className={styles.secondaryButton}
          disabled={pending}
          aria-busy={pending}
        >
          Request changes
        </button>
        <button
          type="submit"
          name="intent"
          value="reject"
          className={styles.secondaryButton}
          disabled={pending}
          aria-busy={pending}
        >
          Reject
        </button>
        <PrimaryButton compact name="intent" value="accept" disabled={pending} aria-busy={pending}>
          Accept and create task
        </PrimaryButton>
      </div>
    </form>
  );
}