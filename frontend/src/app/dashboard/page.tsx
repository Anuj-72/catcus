import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProjectTable } from "@/components/dashboard/ProjectTable";
import { SectionHeading } from "@/components/dashboard/SectionHeading";
import { StatCard } from "@/components/dashboard/StatCard";
import { TaskRequestList } from "@/components/dashboard/TaskRequestList";
import { WelcomeHeader } from "@/components/dashboard/WelcomeHeader";
import { Workspace } from "@/components/dashboard/Workspace";
import { BackendError, getCurrentUser } from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import { loadDashboard } from "@/lib/dashboard/data";
import styles from "./Dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  let name: string;
  let email: string;
  let data: Awaited<ReturnType<typeof loadDashboard>>;

  try {
    // Django is the authority: an ended session or deleted user fails here.
    const [user, dashboard] = await Promise.all([
      getCurrentUser(sessionId),
      loadDashboard(sessionId),
    ]);
    name = user.full_name;
    email = user.email;
    data = dashboard;
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      // Server Components cannot delete cookies; this route handler can.
      redirect("/api/auth/clear-session");
    }

    console.error("dashboard: data unavailable", error);
    return (
      <main className={styles.message}>
        Could not load your dashboard. Please try again.{" "}
        <Link href="/dashboard">Try again</Link>
      </main>
    );
  }

  return (
    <Workspace
      name={name}
      email={email}
      active="overview"
      breadcrumb="Workspace / Overview"
    >
      <WelcomeHeader />

      <section className={styles.split} aria-label="Summary">
        <StatCard
          label="Projects"
          value={String(data.projectCount)}
          caption="Where you are a member"
        />
        <StatCard
          label="Tasks"
          value={String(data.taskCount)}
          caption="Across your projects"
        />
        <StatCard
          label="Task requests"
          value={String(data.taskRequestCount)}
          caption="Submitted in your projects"
        />
      </section>

      <section className={styles.split} aria-label="Projects and task requests">
        <div className={styles.projects}>
          <SectionHeading>Your projects</SectionHeading>
          <ProjectTable projects={data.projects} total={data.projectCount} />
        </div>

        <div className={styles.requests}>
          <SectionHeading>Task requests</SectionHeading>
          <TaskRequestList
            requests={data.taskRequests}
            total={data.taskRequestCount}
          />
        </div>
      </section>
    </Workspace>
  );
}