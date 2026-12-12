import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountBar } from "@/components/dashboard/AccountBar";
import { ActivityList } from "@/components/dashboard/ActivityList";
import { ProjectTable } from "@/components/dashboard/ProjectTable";
import { SectionHeading } from "@/components/dashboard/SectionHeading";
import { SecurityReminder } from "@/components/dashboard/SecurityReminder";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { StatCard } from "@/components/dashboard/StatCard";
import { WelcomeHeader } from "@/components/dashboard/WelcomeHeader";
import { BackendError, getCurrentUser } from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import {
  ACTIVITY_HEADING,
  METRICS,
  PROJECTS,
  PROJECTS_HEADING,
} from "@/lib/dashboard/data";
import styles from "./Dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  let name: string;
  let email: string;

  try {
    // Django is the authority: an ended session or deleted user fails here.
    const user = await getCurrentUser(sessionId);
    name = user.full_name;
    email = user.email;
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      // Server Components cannot delete cookies; this route handler can.
      redirect("/api/auth/clear-session");
    }

    console.error("auth: /api/auth/me unavailable", error);
    return (
      <main className={styles.stage}>
        <div className={styles.frame}>
          <p style={{ padding: 40 }}>
            Could not load your account. Please try again.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.stage}>
      <div className={styles.frame}>
        <Sidebar name={name} email={email} />

        <div className={styles.main}>
          <AccountBar />

          <div className={styles.content}>
            <WelcomeHeader />

            <section className={styles.split} aria-label="Summary">
              {METRICS.map((metric) => (
                <StatCard key={metric.label} {...metric} />
              ))}
            </section>

            <section className={styles.split}>
              <div className={styles.projects}>
                <SectionHeading>{PROJECTS_HEADING}</SectionHeading>
                <ProjectTable projects={PROJECTS} />
              </div>

              <div className={styles.activity}>
                <SectionHeading>{ACTIVITY_HEADING}</SectionHeading>
                <ActivityList />
              </div>
            </section>

            <SecurityReminder />
          </div>
        </div>
      </div>
    </main>
  );
}
