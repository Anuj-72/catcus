"use client";

import { useActionState, useEffect, useRef } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import {
  addCheckpointAction,
  updateCheckpointAction,
  type TaskFormState,
} from "@/lib/tasks/actions";
import type { Checkpoint } from "@/lib/tasks/data";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "./Tasks.module.css";

const INITIAL: TaskFormState = {};

export function CheckpointForm({
  projectId,
  taskId,
}: {
  projectId: number;
  taskId: number;
}) {
  const [state, formAction, pending] = useActionState(
    addCheckpointAction,
    INITIAL,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      className={styles.inlineForm}
      action={formAction}
      noValidate
    >
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />

      <TextField
        id="checkpoint-title"
        name="title"
        placeholder="Checkpoint*"
        error={Boolean(state.error)}
        required
        className={styles.grow}
      />
      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Add checkpoint
      </PrimaryButton>

      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function CheckpointToggle({
  projectId,
  taskId,
  checkpoint,
}: {
  projectId: number;
  taskId: number;
  checkpoint: Checkpoint;
}) {
  const [state, formAction, pending] = useActionState(
    updateCheckpointAction,
    INITIAL,
  );
  const label = checkpoint.is_complete
    ? `Mark "${checkpoint.title}" incomplete`
    : `Mark "${checkpoint.title}" complete`;

  return (
    <form action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="checkpointId" value={checkpoint.id} />
      <input
        type="hidden"
        name="is_complete"
        value={String(!checkpoint.is_complete)}
      />
      <button
        type="submit"
        className={styles.secondaryButton}
        aria-label={label}
        disabled={pending}
        aria-busy={pending}
      >
        {checkpoint.is_complete ? "Mark incomplete" : "Mark complete"}
      </button>
      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}
    </form>
  );
}