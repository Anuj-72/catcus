/**
 * Placeholder workspace content for the dashboard.
 *
 * The `144:125` frame draws its own demo data, and the backend has no project,
 * access-key or activity endpoints yet, so the frame's strings are repeated
 * verbatim here rather than invented. Everything in this module is inert — see
 * `docs/LIMITATIONS.md` — and is kept in one place so it can be swapped for real
 * data without touching the components.
 */

/** The sidebar's five destinations. Only Overview is drawn as current. */
export const NAV_ITEMS = [
  "Overview",
  "Projects",
  "Access keys",
  "Activity",
  "Settings",
] as const;

export const ACTIVE_NAV_ITEM: string = "Overview";

export type Metric = {
  label: string;
  value: string;
  caption: string;
};

export const METRICS: Metric[] = [
  { label: "Protected projects", value: "06", caption: "All projects secured" },
  { label: "Active access keys", value: "12", caption: "Across your projects" },
  {
    label: "Open alerts",
    value: "00",
    caption: "Nothing needs your attention",
  },
];

export const PROJECTS_HEADING = "Your projects";

export type Project = {
  name: string;
  url: string;
  status: string;
  updated: string;
};

export const PROJECTS: Project[] = [
  {
    name: "Website",
    url: "website.catcus.app",
    status: "Secured",
    updated: "2 hours ago",
  },
  {
    name: "Customer Portal",
    url: "portal.catcus.app",
    status: "Secured",
    updated: "5 hours ago",
  },
  {
    name: "API service",
    url: "api.catcus.app",
    status: "Secured",
    updated: "Yesterday",
  },
];

export const PROJECTS_NOTE = "Showing 3 of 6 projects. View all projects.";

export const ACTIVITY_HEADING = "Recent activity";

export type ActivityEntry = {
  title: string;
  subject: string;
  time: string;
};

export const ACTIVITY: ActivityEntry[] = [
  { title: "Access key created", subject: "API service", time: "2 hours ago" },
  { title: "Project connected", subject: "Customer portal", time: "5 hours ago" },
  {
    title: "Security check completed",
    subject: "Website",
    time: "Yesterday",
  },
];

export const ACTIVITY_FOOTER = "View all activity";

export const ACCOUNT_BAR = {
  /** Breadcrumb and the label beside Log out. */
  workspace: "Workspace / Overview",
  account: "Personal account",
  logout: "Log out",
};

export const WELCOME = {
  title: "Your security, at a glance.",
  body: "Welcome back. Here’s what’s happening in your workspace.",
  action: "New project",
};

export const REMINDER = {
  title: "Small steps. Stronger security.",
  body: "Review who has access and keep your workspace protected.",
  action: "Review access",
};
