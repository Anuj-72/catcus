"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { updateTaskAction, type TaskFormState } from "@/lib/tasks/actions";
import type { TaskStatus, TaskUser } from "@/lib/tasks/data";
import styles from "./Tasks.module.css";

const INITIAL: TaskFormState = {};

export function AssignmentForm({
  projectId,
  taskId,
  assigneeId,
  teamMembers,
}: {
  projectId: number;
  taskId: number;
  assigneeId: string | null;
  teamMembers: TaskUser[];
}) {
  const [state, formAction, pending] = useActionState(
    updateTaskAction,
    INITIAL,
  );

  return (
    <form className={styles.sideForm} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />
      <label className={styles.fieldLabel} htmlFor="task-assignee-edit">
        Assignee
      </label>
      <select
        id="task-assignee-edit"
        name="assignee_id"
        aria-describedby={state.error ? "task-assignee-edit-error" : undefined}
        className={`${styles.select} ${styles.fieldSelect}`}
        defaultValue={assigneeId ?? ""}
      >
        <option value="">Unassigned</option>
        {teamMembers.map((member) => (
          <option key={member.id} value={member.id}>
            {member.full_name}
          </option>
        ))}
      </select>
      <SecondaryButton disabled={pending} aria-busy={pending}>
        Save assignment
      </SecondaryButton>
      {state.error ? (
        <FormError id="task-assignee-edit-error">{state.error}</FormError>
      ) : null}
    </form>
  );
}

export function StatusForm({
  projectId,
  taskId,
  actions,
}: {
  projectId: number;
  taskId: number;
  actions: { label: string; status: TaskStatus; disabled?: boolean }[];
}) {
  const [state, formAction, pending] = useActionState(
    updateTaskAction,
    INITIAL,
  );

  return (
    <form className={styles.sideForm} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />
      {actions.map((action, index) =>
        index === 0 ? (
          <PrimaryButton
            key={action.status}
            compact
            name="status"
            value={action.status}
            disabled={pending || action.disabled}
            aria-busy={pending}
          >
            {action.label}
          </PrimaryButton>
        ) : (
          <SecondaryButton
            key={action.status}
            name="status"
            value={action.status}
            disabled={pending || action.disabled}
            aria-busy={pending}
          >
            {action.label}
          </SecondaryButton>
        ),
      )}
      {state.error ? <FormError>{state.error}</FormError> : null}
    </form>
  );
}