/**
 * Functional checklist for the Django session-backed auth flow.
 * Requires PostgreSQL and the Django API: start everything with `npm run up`.
 * Usage: node scripts/functional-check.mjs
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
const results = [];

const record = (name, ok, detail = "") =>
  results.push({ check: name, result: ok ? "PASS" : "FAIL", detail });

const daysUntil = (cookie) =>
  (cookie.expires * 1000 - Date.now()) / 86_400_000;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const settle = () => page.waitForLoadState("networkidle");
const cookie = async (name) =>
  (await context.cookies()).find((c) => c.name === name);

const signOut = async () => {
  await context.clearCookies();
};

/* 1. Sign up with new data -> dashboard with that identity. A unique email
   keeps repeated runs working now that accounts persist in PostgreSQL. */
const newEmail = `rosa.vega.${Date.now()}@catcus.com`;
await page.goto(`${BASE}/signup`);
await settle();
await page.fill("#firstName", "Rosa");
await page.fill("#lastName", "Vega");
await page.fill("#email", newEmail);
await page.fill("#password", "Passw0rd!23");
await page.check("#terms");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
await settle();
const dashText = await page.locator("main").innerText();
// The initials disc lives in the sidebar identity block (`215:283`).
const badges = await page.locator("main aside span").filter({ hasText: "RV" }).count();
record("signup creates a session and lands on /dashboard", page.url().endsWith("/dashboard"));
record("dashboard shows the new user's name", dashText.includes("Rosa Vega"));
record("dashboard shows the new user's email", dashText.includes(newEmail));
record("avatar initials are derived (RV)", badges > 0);

const signupSession = await cookie("sessionid");
const signupCsrf = await cookie("csrftoken");
record(
  "signup stores an opaque Django session cookie",
  Boolean(signupSession?.value) && signupSession.value.length > 20 && !signupSession.value.includes("."),
);
record("session cookie is HttpOnly", signupSession?.httpOnly === true);
record("CSRF cookie is HttpOnly", signupCsrf?.httpOnly === true);
record(
  "auth values are absent from sessionStorage",
  await page.evaluate(() => sessionStorage.length === 0),
);
record(
  "signup session lasts ~7 days by default",
  daysUntil(signupSession) > 6.95 && daysUntil(signupSession) < 7.05,
  `${daysUntil(signupSession).toFixed(1)} days`,
);

/* 2. Logout ends the session server-side and /dashboard is protected. */
const signedInSession = signupSession.value;
await page.click('form button[type="submit"]');
await page.waitForURL("**/login");
record("logout redirects to /login", page.url().endsWith("/login"));
const endedSession = await fetch(`${BACKEND}/api/auth/me`, {
  headers: { cookie: `sessionid=${signedInSession}` },
});
record(
  "logout ends the backend session",
  endedSession.status === 401,
  `status ${endedSession.status}`,
);
await page.goto(`${BASE}/dashboard`);
await page.waitForURL("**/login");
record("signed-out /dashboard redirects to /login", page.url().endsWith("/login"));

/* 3. The account created above is in PostgreSQL: duplicate signup is rejected
   and a fresh login works after logout. */
await page.goto(`${BASE}/signup`);
await settle();
await page.fill("#firstName", "Rosa");
await page.fill("#lastName", "Vega");
await page.fill("#email", newEmail);
await page.fill("#password", "Passw0rd!23");
await page.check("#terms");
await page.click('button[type="submit"]');
const duplicateError = page.locator("#form-error");
await duplicateError.waitFor({ state: "visible" });
record(
  "duplicate signup is rejected by PostgreSQL",
  (await duplicateError.innerText()).trim() ===
    "An account with this email already exists.",
);

await page.goto(`${BASE}/login`);
await settle();
await page.fill("#email", newEmail);
await page.fill("#password", "Passw0rd!23");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
record("new account signs in again from the database", page.url().endsWith("/dashboard"));
await page.click('form button[type="submit"]');
await page.waitForURL("**/login");

/* 4. Seeded login works; wrong password shows the error state. */
await page.fill("#email", "andrewmartin@catcus.com");
await page.fill("#password", "nope");
await page.click('button[type="submit"]');
const error = page.locator("#form-error");
await error.waitFor({ state: "visible" });
record(
  "wrong password shows the designed message",
  (await error.innerText()).trim() === "Email and/or Password is wrong",
);
record("failed attempt keeps the typed email", (await page.inputValue("#email")) === "andrewmartin@catcus.com");
/* The invalid border fades in over 120ms; read it once the transition ends. */
await page.waitForTimeout(150);
const redBorder = await page
  .locator("#password")
  .evaluate((el) => getComputedStyle(el).borderColor);
record("error state paints red input borders", redBorder === "rgb(171, 0, 0)", redBorder);

await page.fill("#password", "Password@12");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
record("seeded account signs in", page.url().endsWith("/dashboard"));

/* 5. Signed-in users are bounced away from the auth routes. */
await page.goto(`${BASE}/login`);
await page.waitForURL("**/dashboard");
record("signed-in /login redirects to /dashboard", page.url().endsWith("/dashboard"));
await page.goto(`${BASE}/signup`);
await page.waitForURL("**/dashboard");
record("signed-in /signup redirects to /dashboard", page.url().endsWith("/dashboard"));

/* 6. Sessions last 7 days by default, 30 days with Remember Me. */
const weekSession = await cookie("sessionid");
const weekCsrf = await cookie("csrftoken");
record(
  "default session cookie lasts ~7 days",
  daysUntil(weekSession) > 6.95 && daysUntil(weekSession) < 7.05,
  `${daysUntil(weekSession).toFixed(1)} days`,
);
record(
  "default CSRF cookie matches the session lifetime",
  Math.abs(daysUntil(weekCsrf) - daysUntil(weekSession)) < 0.05,
);

await signOut();
await page.goto(`${BASE}/login`);
await settle();
await page.fill("#email", "andrewmartin@catcus.com");
await page.fill("#password", "Password@12");
await page.check("#remember");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
const monthSession = await cookie("sessionid");
record(
  "Remember Me session lasts ~30 days",
  daysUntil(monthSession) > 29 && daysUntil(monthSession) < 31,
  `${daysUntil(monthSession).toFixed(1)} days`,
);

/* 7. Ending the session behind a still-present cookie closes the dashboard. */
const revokedSession = monthSession.value;
const revokedCsrf = (await cookie("csrftoken")).value;
const directLogout = await fetch(`${BACKEND}/api/auth/logout`, {
  method: "POST",
  headers: {
    cookie: `sessionid=${revokedSession}; csrftoken=${revokedCsrf}`,
    "x-csrftoken": revokedCsrf,
  },
});
record(
  "backend logout ends the session directly",
  directLogout.status === 204,
  `status ${directLogout.status}`,
);
await page.goto(`${BASE}/dashboard`);
await page.waitForURL("**/login");
record("ended session cannot keep the dashboard open", page.url().endsWith("/login"));

/* 8. A tampered cookie is treated as signed out. */
await context.addCookies([
  { name: "sessionid", value: "tampered-session-value", domain: "localhost", path: "/" },
]);
await page.goto(`${BASE}/dashboard`);
await page.waitForURL("**/login");
record("tampered session cookie is rejected", page.url().endsWith("/login"));

/* 9. Keyboard: checkbox toggles with Space, Enter submits. */
await page.goto(`${BASE}/login`);
await settle();
await page.check("#remember");
record("checkbox toggles", await page.isChecked("#remember"));
await page.fill("#password", "Password@12");
await page.click('button[aria-label="Show password"]');
record(
  "eye toggle reveals the password",
  (await page.getAttribute("#password", "type")) === "text",
);
await page.click('button[aria-label="Hide password"]');
record(
  "eye toggle hides it again",
  (await page.getAttribute("#password", "type")) === "password",
);
await page.fill("#email", "andrewmartin@catcus.com");
await page.focus("#email");
await page.keyboard.press("Enter");
await page.waitForURL("**/dashboard");
record("Enter in a field submits the form", page.url().endsWith("/dashboard"));

/* 10. Empty / invalid signup is rejected with a message, not a crash. */
await signOut();
await page.goto(`${BASE}/signup`);
await settle();
await page.click('button[type="submit"]');
await page.locator("#form-error").waitFor({ state: "visible" });
record("empty signup shows a validation message", page.url().endsWith("/signup"));

/* 11. The projects UI journey: create, edit, members and delete, with the
   Admin-only controls hidden from a Team Member. */
const login = async (email, password) => {
  await page.goto(`${BASE}/login`);
  await settle();
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/dashboard");
  await settle();
};

const logout = async () => {
  await page.goto(`${BASE}/dashboard`);
  await settle();
  await page.click('form button[type="submit"]');
  await page.waitForURL("**/login");
};

await login("andrewmartin@catcus.com", "Password@12");

const projectName = `Functional check ${Date.now()}`;
const editedName = `${projectName} edited`;

await page.click('main nav a[href="/projects"]');
await page.waitForURL("**/projects");
await settle();
record("sidebar links to /projects", page.url().endsWith("/projects"));

await page.fill("#project-name", projectName);
await page.fill("#project-description", "Created by the functional check");
await page.click('button:has-text("Create project")');
await page.waitForURL(/\/projects\/\d+$/);
await settle();
const projectUrl = page.url();
const projectId = projectUrl.split("/").pop();
record(
  "creating a project opens its detail page",
  (await page.locator("main").innerText()).includes(projectName),
);

await page.fill("#project-name-edit", editedName);
await page.click('button:has-text("Save changes")');
await page.getByRole("heading", { name: editedName }).waitFor();
record(
  "editing a project updates its detail",
  (await page.locator("main").innerText()).includes(editedName),
);

const pipelineSegs = page.locator(
  'main section[aria-label="Task pipeline"] nav[aria-label="Task pipeline"] a',
);
const pipelineCount = await pipelineSegs.count();
const pipelineLinksTasks = await Promise.all(
  Array.from({ length: pipelineCount }, (_, i) =>
    pipelineSegs.nth(i).getAttribute("href"),
  ),
);
record(
  "project detail shows the four-segment pipeline strip linking to filtered tasks",
  pipelineCount === 4 &&
    pipelineLinksTasks.every((href) =>
      /^\/projects\/\d+\/tasks\?status=/.test(href ?? ""),
    ),
);

await page.fill("#member-email", newEmail);
await page.click('button:has-text("Add member")');
await page.waitForFunction(
  (email) => document.body.innerText.includes(email),
  newEmail,
);
record(
  "Admin adds a member by email",
  (await page.locator("main").innerText()).includes(newEmail),
);

await page.goto(`${BASE}/dashboard`);
await settle();
const dashboardText = await page.locator("main").innerText();
const projectLink = page.locator(`a[href="/projects/${projectId}"]`).first();
record(
  "dashboard lists the created project",
  dashboardText.includes(editedName),
);
record("dashboard project row links to its detail", (await projectLink.count()) > 0);
record(
  "dashboard drops the demo navigation and activity",
  !dashboardText.includes("Access keys") &&
    !dashboardText.includes("Recent activity"),
);
record(
  "dashboard drops the demo project content and buttons",
  !dashboardText.includes("Secured") && !dashboardText.includes("New project"),
);
await projectLink.click();
await page.waitForURL(projectUrl);
await settle();

/* 12. Task journey: create, assignment, checkpoints, comments, review and the
   member-removal effect. */
await page.click(`a[href="/projects/${projectId}/tasks"]`);
await page.waitForURL(`**/projects/${projectId}/tasks`);
await settle();
record(
  "project detail links to its task list",
  page.url().endsWith(`/projects/${projectId}/tasks`),
);
const listStrip = page.locator(
  'main section[aria-label="Task list"] nav[aria-label="Task pipeline"] a',
);
const listStripCount = await listStrip.count();
record(
  "task list shows the four-segment pipeline strip",
  listStripCount === 4,
);

const taskTitle = `Functional task ${Date.now()}`;
await page.fill("#task-title", taskTitle);
await page.fill("#task-description", "Created by the functional check");
await page.selectOption("#task-assignee", { label: "Rosa Vega" });
await page.click('button:has-text("Create task")');
await page.waitForURL(/\/projects\/\d+\/tasks\/\d+$/);
await settle();
const taskUrl = page.url();
record(
  "creating a task opens its detail with the assignee",
  (await page.locator("main").innerText()).includes(taskTitle) &&
    (await page.locator("main").innerText()).includes("Rosa Vega"),
);

await page.fill("#checkpoint-title", "Checkpoint 1");
await page.click('button:has-text("Add checkpoint")');
await page.waitForFunction(() =>
  document.body.innerText.includes("1. Checkpoint 1"),
);
for (let i = 2; i <= 5; i += 1) {
  await page.fill("#checkpoint-title", `Checkpoint ${i}`);
  await page.click('button:has-text("Add checkpoint")');
  await page.waitForFunction(
    (n) => document.body.innerText.includes(`${n}. Checkpoint ${n}`),
    i,
  );
}
record(
  "issuer adds five checkpoints and the limit hides the form",
  (await page.locator("main").innerText()).includes(
    "Five checkpoints is the limit for a task.",
  ) && (await page.locator("#checkpoint-title").count()) === 0,
);

await page.fill("#comment-body", "Andrew: please pick this up.");
await page.click('button:has-text("Post comment")');
await page.waitForFunction(() =>
  document.body.innerText.includes("Andrew: please pick this up."),
);
record("task comments append to the thread", true);

const orphanTitle = `Orphan task ${Date.now()}`;
await page.goto(`${projectUrl}/tasks`);
await settle();
await page.fill("#task-title", orphanTitle);
await page.selectOption("#task-assignee", { label: "Rosa Vega" });
await page.click('button:has-text("Create task")');
await page.waitForURL(/\/projects\/\d+\/tasks\/\d+$/);
await settle();
record(
  "a second task can be assigned to the same member",
  (await page.locator("main").innerText()).includes(orphanTitle),
);

await logout();
await login(newEmail, "Passw0rd!23");
await page.goto(projectUrl);
await settle();
const memberView = await page.locator("main").innerText();
record(
  "Team Member sees the project but no Admin controls",
  memberView.includes(editedName) &&
    !memberView.includes("Add member") &&
    !memberView.includes("Delete project") &&
    (await page.locator("#project-name-edit").count()) === 0,
);

await page.goto(taskUrl);
await settle();
record(
  "Team Member sees the task without Admin controls",
  (await page.locator("main").innerText()).includes(taskTitle) &&
    (await page.locator("#task-assignee-edit").count()) === 0 &&
    (await page.getByRole("button", { name: "Approve and mark Done" }).count()) ===
      0,
);

await page.fill("#comment-body", "Rosa: can I take this?");
await page.click('button:has-text("Post comment")');
await page.waitForFunction(() =>
  document.body.innerText.includes("Rosa: can I take this?"),
);
record("a Team Member can comment on a task", true);

record(
  "task detail shows one cactus spine slot per checkpoint",
  (await page.locator("main span[aria-hidden='true'] > span").count()) >= 5,
);
for (let i = 1; i <= 5; i += 1) {
  await page.click(`button[aria-label='Mark "Checkpoint ${i}" complete']`);
  await page.waitForFunction(
    (n) => document.body.innerText.includes(`${n} of 5 complete`),
    i,
  );
}
record(
  "the assignee completes every checkpoint",
  (await page.locator("main").innerText()).includes("5 of 5 complete"),
);

await page.getByRole("button", { name: "Start work" }).click();
await page.getByRole("button", { name: "Submit for review" }).waitFor();
record(
  "the assignee starts the task",
  (await page.locator("main header h1 + span").innerText()) === "In-Progress",
);

await page.getByRole("button", { name: "Submit for review" }).click();
await page.waitForFunction(
  () =>
    document.querySelector("main header h1 + span")?.textContent === "In-Review",
);
record("the assignee submits it for review", true);

await logout();
await login("andrewmartin@catcus.com", "Password@12");
await page.goto(taskUrl);
await settle();
record(
  "the Admin sees the review controls",
  (await page.getByRole("button", { name: "Approve and mark Done" }).count()) ===
    1,
);
record(
  "task detail has a right rail with details and actions",
  (await page.locator("main aside section[aria-label='Task details']").count()) ===
    1 &&
    (await page.locator("main aside section[aria-label='Task actions']").count()) ===
      1,
);

/* Compact task detail: the Actions panel leaves the rail and fixes to the
   viewport bottom, and the rail's bottom padding keeps the Assignment panel
   above it at the end of the page. */
await page.setViewportSize({ width: 390, height: 844 });
const taskCompactBar = await page.evaluate(() => {
  const bar = document.querySelector("section[aria-label='Task actions']");
  window.scrollTo(0, document.documentElement.scrollHeight);
  const rail = bar?.closest("aside");
  if (!rail || !bar) return null;
  const prev = bar.previousElementSibling;
  return {
    position: getComputedStyle(bar).position,
    barTop: bar.getBoundingClientRect().top,
    barBottom: bar.getBoundingClientRect().bottom,
    viewport: window.innerHeight,
    railPad: parseFloat(getComputedStyle(rail).paddingBottom),
    barHeight: bar.getBoundingClientRect().height,
    prevBottom: prev ? prev.getBoundingClientRect().bottom : null,
  };
});
record(
  "at compact the task actions fix to the bottom and the rail clears them",
  taskCompactBar !== null &&
    taskCompactBar.position === "fixed" &&
    Math.abs(taskCompactBar.barBottom - taskCompactBar.viewport) <= 1 &&
    taskCompactBar.railPad >= taskCompactBar.barHeight &&
    taskCompactBar.prevBottom <= taskCompactBar.barTop + 0.5,
  JSON.stringify(taskCompactBar),
);
await page.setViewportSize({ width: 1440, height: 900 });

await page.getByRole("button", { name: "Approve and mark Done" }).click();
await page.waitForFunction(
  () => document.querySelector("main header h1 + span")?.textContent === "Done",
);
record("the Admin approves the task as Done", true);

/* 13. Task Request journey: submit with a first comment, reply in the thread,
   request changes, edit and resubmit, accept (creating an assigned task) and
   reject with a reason. */
await page.goto(projectUrl);
await settle();
await page.click(`a[href="/projects/${projectId}/requests"]`);
await page.waitForURL(`**/projects/${projectId}/requests`);
await settle();
record(
  "project detail links to its task requests",
  page.url().endsWith(`/projects/${projectId}/requests`),
);
record(
  "the Admin gets the request list but no submit form",
  (await page.locator("#request-title").count()) === 0 &&
    (await page.locator("main").innerText()).includes("Task Requests"),
);

const requestTitle = `Functional request ${Date.now()}`;

await logout();
await login(newEmail, "Passw0rd!23");
await page.goto(`${projectUrl}/requests`);
await settle();
record(
  "a Team Member gets the request form",
  (await page.locator("#request-title").count()) === 1,
);
await page.fill("#request-title", requestTitle);
await page.fill("#request-description", "Created by the functional check");
await page.fill("#request-comment", "Rosa: this unblocks my work.");
await page.click('button:has-text("Submit request")');
await page.waitForURL(/\/projects\/\d+\/requests\/\d+$/);
await settle();
const requestUrl = page.url();
record(
  "submitting a request opens its thread with the first comment",
  (await page.locator("main").innerText()).includes(requestTitle) &&
    (await page.locator("main").innerText()).includes(
      "Rosa: this unblocks my work.",
    ),
);
record(
  "the requester cannot review their own request",
  (await page.getByRole("button", { name: "Accept and create task" }).count()) ===
    0,
);

await page.fill("#request-comment-body", "Adding context in a reply.");
await page.selectOption("#request-reply-to", { index: 1 });
await page.click('button:has-text("Post comment")');
await page.waitForFunction(() =>
  document.body.innerText.includes("Adding context in a reply."),
);
record(
  "replies nest under their parent comment",
  (await page.locator("main li li").filter({ hasText: "Adding context in a reply." }).count()) >
    0,
);

await logout();
await login("andrewmartin@catcus.com", "Password@12");
await page.goto(requestUrl);
await settle();
record(
  "the Admin sees the review controls",
  (await page.getByRole("button", { name: "Accept and create task" }).count()) ===
    1,
);
record(
  "request detail has a right rail with details and allowed actions",
  (await page.locator("main aside section[aria-label='Request details']").count()) ===
    1 &&
    (await page.locator("main aside section[aria-label='Allowed actions']").count()) ===
      1,
);

/* Compact request detail: the Review bar carries a textarea and can reach the
   60vh cap, so the rail reserves the full bar height and the Details panel
   stays above the bar at the end of the page. */
await page.setViewportSize({ width: 390, height: 844 });
const requestCompactBar = await page.evaluate(() => {
  const bar = document.querySelector("section[aria-label='Allowed actions']");
  window.scrollTo(0, document.documentElement.scrollHeight);
  const rail = bar?.closest("aside");
  if (!rail || !bar) return null;
  const prev = bar.previousElementSibling;
  return {
    position: getComputedStyle(bar).position,
    barTop: bar.getBoundingClientRect().top,
    barBottom: bar.getBoundingClientRect().bottom,
    viewport: window.innerHeight,
    railPad: parseFloat(getComputedStyle(rail).paddingBottom),
    barHeight: bar.getBoundingClientRect().height,
    prevBottom: prev ? prev.getBoundingClientRect().bottom : null,
  };
});
record(
  "at compact the request review fixes to the bottom and the rail clears it",
  requestCompactBar !== null &&
    requestCompactBar.position === "fixed" &&
    Math.abs(requestCompactBar.barBottom - requestCompactBar.viewport) <= 1 &&
    requestCompactBar.railPad >= requestCompactBar.barHeight &&
    requestCompactBar.prevBottom <= requestCompactBar.barTop + 0.5,
  JSON.stringify(requestCompactBar),
);
await page.setViewportSize({ width: 1440, height: 900 });

await page.fill("#review-comment", "Please add acceptance criteria.");
await page.click('button:has-text("Request changes")');
await page.waitForFunction(
  () =>
    document.querySelector("main header h1 + span")?.textContent ===
    "Changes requested",
);
record("the Admin requests changes with a reason", true);

await logout();
await login(newEmail, "Passw0rd!23");
await page.goto(requestUrl);
await settle();
record(
  "the requester can edit a changes-requested request",
  (await page.locator("#request-title-edit").count()) === 1,
);
const revisedTitle = `${requestTitle} revised`;
await page.fill("#request-title-edit", revisedTitle);
await page.click('button:has-text("Save changes")');
await page.getByRole("heading", { name: revisedTitle }).waitFor();
record(
  "editing keeps the request in changes requested",
  (await page.locator("main header h1 + span").innerText()) ===
    "Changes requested",
);
await page.click('button:has-text("Resubmit request")');
await page.waitForFunction(
  () => document.querySelector("main header h1 + span")?.textContent === "Open",
);
record("resubmitting returns the request to open", true);

await logout();
await login("andrewmartin@catcus.com", "Password@12");
await page.goto(requestUrl);
await settle();
await page.getByRole("button", { name: "Accept and create task" }).click();
await page.waitForURL(/\/projects\/\d+\/tasks\/\d+$/);
await settle();
const acceptedTask = await page.locator("main").innerText();
record(
  "accepting creates a task for the requester",
  acceptedTask.includes(revisedTitle) && acceptedTask.includes("Rosa Vega"),
);

await page.goto(requestUrl);
await settle();
record(
  "the accepted request keeps its full history",
  (await page.locator("main header h1 + span").innerText()) === "Accepted" &&
    (await page.locator("main").innerText()).includes(
      "Please add acceptance criteria.",
    ),
);

await logout();
await login(newEmail, "Passw0rd!23");
await page.goto(`${projectUrl}/requests`);
await settle();
await page.fill("#request-title", `${requestTitle} rejected`);
await page.fill("#request-description", "This one will be rejected");
await page.click('button:has-text("Submit request")');
await page.waitForURL(/\/projects\/\d+\/requests\/\d+$/);
await settle();
const rejectedUrl = page.url();

await logout();
await login("andrewmartin@catcus.com", "Password@12");
await page.goto(rejectedUrl);
await settle();
await page.fill("#review-comment", "Out of scope for this project.");
await page.click('button:has-text("Reject")');
await page.waitForFunction(
  () =>
    document.querySelector("main header h1 + span")?.textContent === "Rejected",
);
record(
  "rejecting records the reason in the thread",
  (await page.locator("main").innerText()).includes(
    "Out of scope for this project.",
  ),
);

await page.goto(projectUrl);
await settle();
await page
  .locator(`button[aria-label="Remove Rosa Vega from the project"]`)
  .click();
await page.waitForFunction(
  (email) => !document.body.innerText.includes(email),
  newEmail,
);
record(
  "Admin removes the member",
  !(await page.locator("main").innerText()).includes(newEmail),
);

await page.goto(`${projectUrl}/tasks`);
await settle();
const orphanText = await page
  .locator("main li")
  .filter({ hasText: orphanTitle })
  .innerText();
record(
  "removing a member unassigns their task and returns it to To-Do",
  orphanText.includes("Unassigned") && orphanText.includes("To-Do"),
);

await page.goto(requestUrl);
await settle();
record(
  "removing a member keeps the request history",
  (await page.locator("main").innerText()).includes(revisedTitle) &&
    (await page.locator("main").innerText()).includes(
      "Please add acceptance criteria.",
    ),
);

await page.goto(projectUrl);
await settle();

await page.fill("#confirm-name", editedName);
await page.click('button:has-text("Delete project")');
await page.waitForURL("**/projects");
await settle();
record(
  "deleting with the typed name removes the project",
  !(await page.locator("main").innerText()).includes(editedName),
);

await browser.close();

console.table(results);
const failed = results.filter((r) => r.result === "FAIL").length;
console.log(`\n${results.length - failed}/${results.length} functional checks passed`);
process.exit(failed === 0 ? 0 : 1);
