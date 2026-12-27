import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/dashboard/Workspace";
import { RequestCommentForm } from "@/components/requests/RequestCommentForm";
import {
  RequestEditForm,
  RequestResubmitForm,
  ReviewForm,
} from "@/components/requests/RequestControls";
import requestStyles from "@/components/requests/Requests.module.css";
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
import { initialsFor } from "@/lib/auth/user";
import { formatCount, formatDate } from "@/lib/format";
import { getProject, type Project } from "@/lib/projects/data";
import {
  commentThreads,
  getTaskRequest,
  listRequestComments,
  statusLabel,
  type CommentNode,
  type RequestComment,
  type TaskRequest,
} from "@/lib/requests/data";

export const metadata: Metadata = { title: "Task Request" };

function Message({ children }: { children: React.ReactNode }) {
  return <main className={projectStyles.message}>{children}</main>;
}

function Thread({ nodes }: { nodes: CommentNode[] }) {
  return (
    <ul className={styles.commentList}>
      {nodes.map((node) => (
        <li key={node.id} className={styles.comment}>
          <span className={styles.commentHead}>
            <span className={styles.commentAvatar} aria-hidden="true">
              {initialsFor(node.author.full_name, node.author.email)}
            </span>
            <span className={styles.commentMeta} dir="auto">
              {node.author.full_name} · {formatDate(node.created_at)}
            </span>
          </span>
          <span className={styles.commentBody} dir="auto">
            {node.body}
          </span>
          {node.replies.length > 0 ? (
            <ul className={requestStyles.replies}>
              <Thread nodes={node.replies} />
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export default async function RequestPage({
  params,
}: {
  params: Promise<{ id: string; requestId: string }>;
}) {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  const { id, requestId: rawRequestId } = await params;
  const projectId = Number(id);
  const requestId = Number(rawRequestId);
  const base = `/projects/${projectId}/requests`;

  let user: BackendUser;
  try {
    user = await getCurrentUser(sessionId);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    console.error("request: identity unavailable", error);
    return (
      <Message>
        Could not load your account.{" "}
        <a href={`${base}/${requestId}`}>Try again</a>
      </Message>
    );
  }

  let project: Project;
  let request: TaskRequest;
  let comments: RequestComment[];
  try {
    [project, request, comments] = await Promise.all([
      getProject(sessionId, projectId),
      getTaskRequest(sessionId, requestId),
      listRequestComments(sessionId, requestId),
    ]);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    if (error instanceof BackendError && error.status === 404) {
      return (
        <Message>
          Request not found, or you are not a member.{" "}
          <Link href={base}>Back to requests</Link>
        </Message>
      );
    }
    console.error("request: data unavailable", error);
    return (
      <Message>
        Could not load this request.{" "}
        <a href={`${base}/${requestId}`}>Try again</a>
      </Message>
    );
  }

  if (request.project_id !== projectId) {
    return (
      <Message>
        Request not found, or you are not a member.{" "}
        <Link href={base}>Back to requests</Link>
      </Message>
    );
  }

  const isAdmin = project.role === "admin";
  const isRequester = request.requester.id === user.id;
  const editable = isRequester && request.status === "changes requested";
  const reviewable = isAdmin && request.status === "open";

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
    >
      <header className={projectStyles.pageHead}>
        <BackLink href={base}>← Task Requests</BackLink>
        <div className={projectStyles.titleRow}>
          <h1 className={projectStyles.title} dir="auto">
            {request.title}
          </h1>
          <Badge align="start">{statusLabel(request.status)}</Badge>
        </div>
        <p className={styles.detailMeta} dir="auto">
          Requested by {request.requester.full_name} ·{" "}
          {formatDate(request.created_at)}
        </p>
      </header>

      <div className={projectStyles.layout}>
        <div className={projectStyles.mainColumn}>
          <section
            className={projectStyles.panel}
            aria-label="Request description"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Description</h2>
            </div>
            <p className={styles.description} dir="auto">
              {request.description}
            </p>
          </section>

          <section
            className={projectStyles.panel}
            aria-label="Request history"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>History</h2>
              <span className={projectStyles.panelMeta}>
                {formatCount(comments.length)}{" "}
                {comments.length === 1 ? "comment" : "comments"}
              </span>
            </div>
            <p className={projectStyles.hint}>
              Every comment and review decision stays in this thread.
            </p>

            {comments.length === 0 ? (
              <p className={projectStyles.empty}>No comments yet.</p>
            ) : (
              <Thread nodes={commentThreads(comments)} />
            )}

            <RequestCommentForm
              projectId={project.id}
              requestId={request.id}
              comments={comments}
            />
          </section>
        </div>

        <aside
          className={`${projectStyles.sideColumn} ${styles.rail}${
            editable || reviewable
              ? ` ${styles.railHasBar} ${styles.railHasForm}`
              : ""
          }`}
        >
          <section
            className={projectStyles.panel}
            aria-label="Request details"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Details</h2>
            </div>
            <dl className={styles.detailList}>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>Status</dt>
                <dd className={styles.detailValue}>
                  {statusLabel(request.status)}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>Requester</dt>
                <dd className={styles.detailValue} dir="auto">
                  {request.requester.full_name}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>Project</dt>
                <dd className={styles.detailValue}>
                  <Link
                    href={`/projects/${project.id}`}
                    className={styles.detailLink}
                  >
                    {project.name}
                  </Link>
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>Opened</dt>
                <dd className={styles.detailValue}>
                  {formatDate(request.created_at)}
                </dd>
              </div>
            </dl>
          </section>

          <section
            className={`${projectStyles.panel} ${
              editable || reviewable ? styles.actionPanel : ""
            }`}
            aria-label="Allowed actions"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>
                {editable ? "Your request" : reviewable ? "Review" : "Actions"}
              </h2>
            </div>
            {editable ? (
              <>
                <p className={projectStyles.hint}>
                  The Admin asked for changes. Edit the request, then resubmit
                  it as open.
                </p>
                <RequestEditForm
                  projectId={project.id}
                  requestId={request.id}
                  title={request.title}
                  description={request.description}
                />
                <RequestResubmitForm
                  projectId={project.id}
                  requestId={request.id}
                />
              </>
            ) : reviewable ? (
              <>
                <p className={projectStyles.hint}>
                  Request changes keeps the request with the requester.
                  Accepting creates a task assigned to them.
                </p>
                <ReviewForm projectId={project.id} requestId={request.id} />
              </>
            ) : (
              <p className={projectStyles.hint}>
                {isAdmin
                  ? "No review action is open for this request."
                  : "No action is needed from you on this request right now."}
              </p>
            )}
          </section>
        </aside>
      </div>
    </Workspace>
  );
}