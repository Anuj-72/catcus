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
import { readSessionToken, verifySessionToken } from "@/lib/auth/session";
import {
  ACTIVITY_HEADING,
  METRICS,
  PROJECTS,
  PROJECTS_HEADING,
} from "@/lib/dashboard/data";
import styles from "./Dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const token = await readSessionToken();
  if (!token) redirect("/login");

  let name: string;
  let email: string;

  try {
    // The backend is the authority: a revoked or deleted-user token fails here.
    const user = await getCurrentUser(token);
    name = user.full_name;
    email = user.email;
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      // Server Components cannot delete cookies; this route handler can.
      redirect("/api/auth/clear-session");
    }

    // Backend outage: keep the locally verified session rather than signing
    // everyone out. Revocation cannot be checked until the API is back.
    const session = await verifySessionToken(token);
    if (!session) redirect("/api/auth/clear-session");

    console.error("auth: /auth/me unavailable; using verified session", error);
    name = session.name;
    email = session.email;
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
