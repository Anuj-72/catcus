"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { createTaskAction, type TaskFormState } from "@/lib/tasks/actions";
import type { TaskUser } from "@/lib/tasks/data";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "./Tasks.module.css";

const INITIAL: TaskFormState = {};

export function TaskCreateForm({
  projectId,
  teamMembers,
}: {
  projectId: number;
  teamMembers: TaskUser[];
}) {
  const [state, formAction, pending] = useActionState(
    createTaskAction,
    INITIAL,
  );

  return (
    <form className={projectStyles.form} action={formAction} noValidate>
      <input type="hidden" name="projectId" value={projectId} />

      <TextField
        id="task-title"
        name="title"
        placeholder="Task title*"
        variant="stacked"
        error={Boolean(state.error)}
        errorId="task-title-error"
        required
      />
      <TextField
        id="task-description"
        name="description"
        placeholder="Description (optional)"
        variant="stacked"
        error={Boolean(state.error)}
        errorId="task-title-error"
      />
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="task-assignee">
          Assignee
        </label>
        <select
          id="task-assignee"
          name="assignee_id"
          aria-describedby={state.error ? "task-title-error" : undefined}
          className={`${styles.select} ${styles.fieldSelect}`}
          defaultValue=""
        >
          <option value="">Unassigned</option>
          {teamMembers.map((member) => (
            <option key={member.id} value={member.id}>
              {member.full_name}
            </option>
          ))}
        </select>
      </div>

      {state.error ? (
        <FormError id="task-title-error">{state.error}</FormError>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        Create task
      </PrimaryButton>
    </form>
  );
}