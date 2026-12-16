"use client";

import { useActionState, useEffect, useRef } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import {
  addRequestCommentAction,
  type RequestFormState,
} from "@/lib/requests/actions";
import type { RequestComment } from "@/lib/requests/data";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "@/components/tasks/Tasks.module.css";

const INITIAL: RequestFormState = {};

function excerpt(body: string): string {
  return body.length > 40 ? `${body.slice(0, 40)}…` : body;
}

export function RequestCommentForm({
  projectId,
  requestId,
  comments,
}: {
  projectId: number;
  requestId: number;
  comments: RequestComment[];
}) {
  const [state, formAction, pending] = useActionState(
    addRequestCommentAction,
    INITIAL,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} className={projectStyles.form} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="requestId" value={requestId} />

      <textarea
        id="request-comment-body"
        name="body"
        aria-label="Comment"
        placeholder="Write a comment"
        className={styles.textarea}
        required
      />
      <select
        id="request-reply-to"
        name="parentId"
        aria-label="Reply to"
        className={styles.select}
        defaultValue=""
      >
        <option value="">New comment</option>
        {comments.map((comment) => (
          <option key={comment.id} value={comment.id}>
            {comment.author.full_name}: {excerpt(comment.body)}
          </option>
        ))}
      </select>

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