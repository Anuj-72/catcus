"use client";

import { useActionState } from "react";
import { updateTaskAction, type TaskFormState } from "@/lib/tasks/actions";
import type { TaskStatus, TaskUser } from "@/lib/tasks/data";
import projectStyles from "@/components/projects/Projects.module.css";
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
    <form className={styles.inlineForm} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />
      <select
        id="task-assignee-edit"
        name="assignee_id"
        aria-label="Assignee"
        className={styles.select}
        defaultValue={assigneeId ?? ""}
      >
        <option value="">Unassigned</option>
        {teamMembers.map((member) => (
          <option key={member.id} value={member.id}>
            {member.full_name}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className={styles.secondaryButton}
        disabled={pending}
        aria-busy={pending}
      >
        Save assignment
      </button>
      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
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
    <form className={styles.actions} action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="taskId" value={taskId} />
      {actions.map((action) => (
        <button
          key={action.status}
          type="submit"
          name="status"
          value={action.status}
          className={styles.secondaryButton}
          disabled={pending || action.disabled}
          aria-busy={pending}
        >
          {action.label}
        </button>
      ))}
      {state.error ? (
        <p role="alert" className={projectStyles.error}>
          {state.error}
        </p>
      ) : null}
    </form>
  );
}