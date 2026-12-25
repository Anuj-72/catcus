import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MascotEmpty } from "@/components/dashboard/MascotEmpty";
import { Workspace } from "@/components/dashboard/Workspace";
import { RequestCreateForm } from "@/components/requests/RequestCreateForm";
import { BackLink } from "@/components/ui/BackLink";
import { Badge } from "@/components/ui/Badge";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "@/components/tasks/Tasks.module.css";
import {
  BackendError,
  getCurrentUser,
  type BackendUser,
} from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import { formatCount, formatDate } from "@/lib/format";
import {
  getProject,
  roleLabel,
  type Project,
} from "@/lib/projects/data";
import {
  isRequestStatus,
  listTaskRequests,
  REQUEST_STATUSES,
  statusLabel,
  type RequestStatus,
  type TaskRequest,
} from "@/lib/requests/data";

export const metadata: Metadata = { title: "Task Requests" };

function Message({ children }: { children: React.ReactNode }) {
  return <main className={projectStyles.message}>{children}</main>;
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function RequestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  const { id } = await params;
  const projectId = Number(id);
  const base = `/projects/${projectId}/requests`;

  const raw = await searchParams;
  const statusParam = single(raw.status);
  const status = isRequestStatus(statusParam) ? statusParam : undefined;

  let user: BackendUser;
  try {
    user = await getCurrentUser(sessionId);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    console.error("requests: identity unavailable", error);
    return (
      <Message>
        Could not load your account.{" "}
        <a href={base}>Try again</a>
      </Message>
    );
  }

  let project: Project;
  let requests: TaskRequest[];
  let requestsHasAny = true;
  try {
    [project, requests] = await Promise.all([
      getProject(sessionId, projectId),
      listTaskRequests(sessionId, projectId, status),
    ]);
    if (status && requests.length === 0) {
      const all = await listTaskRequests(sessionId, projectId);
      requestsHasAny = all.length > 0;
    }
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    if (error instanceof BackendError && error.status === 404) {
      return (
        <Message>
          Project not found, or you are not a member.{" "}
          <Link href="/projects">Back to projects</Link>
        </Message>
      );
    }
    console.error("requests: data unavailable", error);
    return (
      <Message>
        Could not load these requests.{" "}
        <a href={base}>Try again</a>
      </Message>
    );
  }

  const statusHref = (value?: RequestStatus) =>
    value ? `${base}?status=${encodeURIComponent(value)}` : base;

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
    >
      <header className={projectStyles.pageHead}>
        <BackLink href={`/projects/${projectId}`}>← {project.name}</BackLink>
        <div className={projectStyles.titleRow}>
          <h1 className={projectStyles.title}>Task Requests</h1>
          <Badge align="start">{roleLabel(project.role)}</Badge>
        </div>
        <p className={projectStyles.subtitle}>
          Team Members submit requests; the Admin requests changes, accepts or
          rejects. Accepting creates a task assigned to the requester.
        </p>
      </header>

      <div className={projectStyles.layout}>
        <div className={projectStyles.mainColumn}>
          <section
            className={projectStyles.panel}
            aria-label="Task request list"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Task request list</h2>
              <span className={projectStyles.panelMeta}>
                {formatCount(requests.length)}{" "}
                {requests.length === 1 ? "request" : "requests"}
              </span>
            </div>
            <div className={styles.toolbar}>
              <div
                className={styles.filters}
                role="group"
                aria-label="Filter requests"
              >
                <Link
                  href={statusHref()}
                  className={`${styles.filter} ${
                    status === undefined ? styles.filterActive : ""
                  }`}
                  aria-current={status === undefined ? "page" : undefined}
                >
                  All
                </Link>
                {REQUEST_STATUSES.map((value) => (
                  <Link
                    key={value}
                    href={statusHref(value)}
                    className={`${styles.filter} ${
                      status === value ? styles.filterActive : ""
                    }`}
                    aria-current={status === value ? "page" : undefined}
                  >
                    {statusLabel(value)}
                  </Link>
                ))}
              </div>
            </div>

            {requests.length === 0 ? (
              requestsHasAny ? (
                <MascotEmpty
                  sentence="No task requests match this filter. Clear it to see every request in this project."
                  action={{ href: base, label: "Show all requests" }}
                />
              ) : (
                <MascotEmpty
                  sentence={
                    project.role === "team_member"
                      ? "No task requests yet. Ask for what you need from the Admin."
                      : "No task requests yet. Team Members submit them here for your review."
                  }
                  action={
                    project.role === "team_member"
                      ? { href: "#new-request", label: "Submit a request" }
                      : {
                          href: `/projects/${projectId}/tasks`,
                          label: "See the task list",
                        }
                  }
                />
              )
            ) : (
              <ul className={styles.taskList}>
                {requests.map((request) => (
                  <li key={request.id}>
                    <Link
                      href={`${base}/${request.id}`}
                      className={styles.taskRow}
                    >
                      <span className={styles.taskText}>
                        <span className={styles.taskTitle} dir="auto">
                          {request.title}
                        </span>
                        <span className={styles.taskMeta}>
                          <span>{request.requester.full_name}</span>
                          <span>{formatDate(request.created_at)}</span>
                        </span>
                      </span>
                      <Badge>{statusLabel(request.status)}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className={projectStyles.sideColumn}>
          <section
            id="new-request"
            className={projectStyles.panel}
            aria-label="New request"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>New request</h2>
            </div>
            {project.role === "team_member" ? (
              <RequestCreateForm projectId={project.id} />
            ) : (
              <p className={projectStyles.hint}>
                Task Requests are submitted by Team Members. You review them
                here.
              </p>
            )}
          </section>
        </aside>
      </div>
    </Workspace>
  );
}