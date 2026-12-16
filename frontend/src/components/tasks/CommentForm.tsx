"use client";

import { useActionState, useEffect, useRef } from "react";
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

      <textarea
        id="comment-body"
        name="body"
        aria-label="Comment"
        placeholder="Write a comment"
        className={styles.textarea}
        required
      />

      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Post comment
      </PrimaryButton>
    </form>
  );
}