"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormError } from "@/components/ui/FormError";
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
  // Slice by code point so emoji and other surrogate pairs never split.
  const flat = body.replace(/\s+/g, " ").trim();
  const chars = Array.from(flat);
  return chars.length > 40 ? `${chars.slice(0, 40).join("")}…` : flat;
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

      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="request-comment-body">
          Comment
        </label>
        <textarea
          id="request-comment-body"
          name="body"
          placeholder="Write a comment"
          className={styles.textarea}
          aria-describedby={state.error ? "request-comment-error" : undefined}
          dir="auto"
          required
        />
      </div>
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="request-reply-to">
          Reply to
        </label>
        <select
          id="request-reply-to"
          name="parentId"
          aria-describedby={state.error ? "request-comment-error" : undefined}
          className={`${styles.select} ${styles.fieldSelect}`}
          defaultValue=""
        >
          <option value="">New comment</option>
          {comments.map((comment) => (
            <option key={comment.id} value={comment.id}>
              {comment.author.full_name}: {excerpt(comment.body)}
            </option>
          ))}
        </select>
      </div>

      {state.error ? (
        <FormError id="request-comment-error">{state.error}</FormError>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Post comment
      </PrimaryButton>
    </form>
  );
}