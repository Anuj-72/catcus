"use client";

import { useActionState } from "react";
import {
  removeMemberAction,
  type MemberFormState,
} from "@/lib/projects/actions";
import styles from "./Projects.module.css";

const INITIAL: MemberFormState = {};

export function RemoveMemberForm({
  projectId,
  userId,
  name,
}: {
  projectId: number;
  userId: string;
  name: string;
}) {
  const [state, formAction, pending] = useActionState(
    removeMemberAction,
    INITIAL,
  );

  return (
    <form action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="userId" value={userId} />
      <button
        type="submit"
        className={styles.removeButton}
        aria-label={`Remove ${name} from the project`}
        disabled={pending}
        aria-busy={pending}
      >
        Remove
      </button>
      {state.error ? (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      ) : null}
    </form>
  );
}