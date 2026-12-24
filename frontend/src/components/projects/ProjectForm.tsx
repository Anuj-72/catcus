"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { MAX_TITLE_LENGTH } from "@/lib/limits";
import {
  createProjectAction,
  updateProjectAction,
  type ProjectFormState,
} from "@/lib/projects/actions";
import styles from "./Projects.module.css";

const INITIAL: ProjectFormState = {};

/** One form for both create (`/projects`) and edit (`/projects/[id]`). */
export function ProjectForm({
  project,
}: {
  project?: { id: number; name: string; description: string };
}) {
  const [state, formAction, pending] = useActionState(
    project ? updateProjectAction : createProjectAction,
    INITIAL,
  );
  const suffix = project ? "-edit" : "";

  return (
    <form className={styles.form} action={formAction} noValidate>
      {project ? (
        <input type="hidden" name="projectId" value={project.id} />
      ) : null}

      <TextField
        id={`project-name${suffix}`}
        name="name"
        placeholder="Project name*"
        variant="stacked"
        defaultValue={state.name ?? project?.name}
        error={Boolean(state.error)}
        errorId={`project${suffix}-error`}
        required
        maxLength={MAX_TITLE_LENGTH}
        dir="auto"
      />
      <TextField
        id={`project-description${suffix}`}
        name="description"
        placeholder="Description (optional)"
        variant="stacked"
        defaultValue={state.description ?? project?.description}
        error={Boolean(state.error)}
        errorId={`project${suffix}-error`}
        dir="auto"
      />

      {state.error ? (
        <FormError id={`project${suffix}-error`}>{state.error}</FormError>
      ) : null}

      <PrimaryButton compact disabled={pending} aria-busy={pending}>
        {project ? "Save changes" : "Create project"}
      </PrimaryButton>
    </form>
  );
}