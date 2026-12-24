"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormError } from "@/components/ui/FormError";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { addCommentAction, type TaskFormState } from "@/lib/tasks/actions";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "./Tasks.module.css";

const INITIAL: TaskFormState = {};

export function CommentForm({
  projectId,
  taskId,
}: {
  projectId: number;
  taskId: number;
}) {
  const [state, formAction, pending] = useActionState(
    addCommentAction,
    INITIAL,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} className={projectStyles.form} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />

      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="comment-body">
          Comment
        </label>
        <textarea
          id="comment-body"
          name="body"
          placeholder="Write a comment"
          className={styles.textarea}
          aria-describedby={state.error ? "comment-error" : undefined}
          dir="auto"
          required
        />
      </div>

      {state.error ? <FormError id="comment-error">{state.error}</FormError> : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Post comment
      </PrimaryButton>
    </form>
  );
}