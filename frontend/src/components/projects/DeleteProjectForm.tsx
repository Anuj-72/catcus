"use client";

import { useActionState, useState } from "react";
import {
  deleteProjectAction,
  type ProjectFormState,
} from "@/lib/projects/actions";
import styles from "./Projects.module.css";

const INITIAL: ProjectFormState = {};

/** Typed-name confirmation: the button unlocks only on an exact match. */
export function DeleteProjectForm({
  project,
}: {
  project: { id: number; name: string };
}) {
  const [confirmation, setConfirmation] = useState("");
  const [state, formAction, pending] = useActionState(
    deleteProjectAction,
    INITIAL,
  );
  const matches = confirmation === project.name;

  return (
    <form className={styles.form} action={formAction} noValidate>
      <input type="hidden" name="projectId" value={project.id} />
      <input type="hidden" name="projectName" value={project.name} />

      <label className={styles.hint} htmlFor="confirm-name">
        Type <strong>{project.name}</strong> to confirm.
      </label>
      <input
        id="confirm-name"
        name="confirm_name"
        className={styles.confirmInput}
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
        autoComplete="off"
        aria-invalid={state.error ? true : undefined}
        required
      />

      {state.error ? (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        className={styles.dangerButton}
        disabled={!matches || pending}
        aria-busy={pending}
      >
        Delete project
      </button>
    </form>
  );
}