/**
 * V1 verification: two users across two projects, through the interface and the API.
 * Requires PostgreSQL, the Django API and the Next.js server: start with `npm run up`.
 * Usage: BASE_URL=http://localhost:3000 npm run check:v1
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
const results = [];

const record = (name, ok, detail = "") =>
  results.push({ check: name, result: ok ? "PASS" : "FAIL", detail });

const browser = await chromium.launch();
const stamp = Date.now();
const settle = (page) => page.waitForLoadState("networkidle");
const projectIdFrom = (url) => Number(url.split("/").pop());

/* Direct API calls use the session and CSRF cookies the UI already holds, so
   the permission matrix is checked against the same identities. */
async function api(user, path, { method = "GET", body } = {}) {
  const cookies = user ? await user.context.cookies() : [];
  const session = cookies.find((c) => c.name === "sessionid")?.value;
  const csrf = cookies.find((c) => c.name === "csrftoken")?.value;
  const headers = {};
  if (session) headers.cookie = `sessionid=${session}`;
  if (method !== "GET") {
    if (csrf) {
      headers.cookie = `${headers.cookie ? `${headers.cookie}; ` : ""}csrftoken=${csrf}`;
      headers["x-csrftoken"] = csrf;
    }
    headers["content-type"] = "application/json";
  }
  const response = await fetch(`${BACKEND}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

async function signUp(first, last) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const email = `${first.toLowerCase()}.${last.toLowerCase()}.${stamp}@catcus.com`;
  await page.goto(`${BASE}/signup`);
  await settle(page);
  await page.fill("#firstName", first);
  await page.fill("#lastName", last);
  await page.fill("#email", email);
  await page.fill("#password", "Passw0rd!23");
  await page.check("#terms");
  await page.click('button[type="submit"]');
  await page.waitForURL("**/dashboard");
  await settle(page);
  return { context, page, email, password: "Passw0rd!23", name: `${first} ${last}` };
}

async function createProject(user, name, description) {
  await user.page.goto(`${BASE}/projects`);
  await settle(user.page);
  await user.page.fill("#project-name", name);
  await user.page.fill("#project-description", description);
  await user.page.click('button:has-text("Create project")');
  await user.page.waitForURL(/\/projects\/\d+$/);
  await settle(user.page);
  return { id: projectIdFrom(user.page.url()), url: user.page.url() };
}

/* 1. Two independent users, each creating a project of their own. */
const admin = await signUp("Ada", "Admin");
const member = await signUp("Milo", "Member");
record(
  "two independent users sign up and reach the dashboard",
  admin.page.url().endsWith("/dashboard") &&
    member.page.url().endsWith("/dashboard") &&
    (await api(admin, "/api/auth/me")).data.email === admin.email &&
    (await api(member, "/api/auth/me")).data.email === member.email,
);

const p1Name = `V1 collaboration ${stamp}`;
const p2Name = `V1 isolation ${stamp}`;
const p1 = await createProject(
  admin,
  p1Name,
  "Shared project for the v1 verification",
);
const p2 = await createProject(
  member,
  p2Name,
  "Second project, used to prove isolation",
);
record(
  "each user creates a project and is its Admin",
  (await api(admin, `/api/projects/${p1.id}`)).data.role === "admin" &&
    (await api(member, `/api/projects/${p2.id}`)).data.role === "admin",
);

await admin.page.goto(p1.url);
await settle(admin.page);
await admin.page.fill("#member-email", member.email);
await admin.page.click('button:has-text("Add member")');
await admin.page.waitForFunction(
  (email) => document.body.innerText.includes(email),
  member.email,
);
record(
  "the Admin adds the second user to the first project",
  (await admin.page.locator("main").innerText()).includes(member.email),
);

/* A task in the second project proves the deletion cascade later stays scoped. */
const p2TaskTitle = `V1 isolation task ${stamp}`;
await member.page.goto(`${p2.url}/tasks`);
await settle(member.page);
await member.page.fill("#task-title", p2TaskTitle);
await member.page.click('button:has-text("Create task")');
await member.page.waitForURL(/\/projects\/\d+\/tasks\/\d+$/);
await settle(member.page);
record(
  "the second user's own project accepts its own task",
  (await api(member, `/api/projects/${p2.id}/tasks`)).data.results?.some(
    (task) => task.title === p2TaskTitle,
  ) === true,
);

/* 2. Permission matrix and project isolation at the API boundary. */
const anonymous = await api(null, `/api/projects/${p1.id}`);
record(
  "unauthenticated calls are rejected with 401",
  anonymous.status === 401,
  `status ${anonymous.status}`,
);

const adminProjects = await api(admin, "/api/projects");
record(
  "the Admin's project list excludes the other user's project",
  adminProjects.data.results?.some((p) => p.id === p1.id) === true &&
    adminProjects.data.results?.some((p) => p.id === p2.id) === false,
);

const memberProjects = await api(member, "/api/projects");
record(
  "the Team Member's project list includes both joined projects",
  memberProjects.data.results?.some((p) => p.id === p1.id) === true &&
    memberProjects.data.results?.some((p) => p.id === p2.id) === true,
);

const crossRead = await api(admin, `/api/projects/${p2.id}`);
record(
  "a non-member project read is hidden with 404",
  crossRead.status === 404,
  `status ${crossRead.status}`,
);

const joinedRead = await api(member, `/api/projects/${p1.id}`);
record(
  "a Team Member reads the joined project with that role",
  joinedRead.status === 200 && joinedRead.data.role === "team_member",
);

const memberEdit = await api(member, `/api/projects/${p1.id}`, {
  method: "PATCH",
  body: { name: `${p1Name} hijacked` },
});
record(
  "a Team Member cannot edit the project (403)",
  memberEdit.status === 403,
  `status ${memberEdit.status}`,
);

const memberDelete = await api(member, `/api/projects/${p1.id}`, {
  method: "DELETE",
  body: { confirm_name: p1Name },
});
record(
  "a Team Member cannot delete the project (403)",
  memberDelete.status === 403,
  `status ${memberDelete.status}`,
);

const memberAdd = await api(member, `/api/projects/${p1.id}/members`, {
  method: "POST",
  body: { email: member.email },
});
record(
  "a Team Member cannot add members (403)",
  memberAdd.status === 403,
  `status ${memberAdd.status}`,
);

const memberList = await api(member, `/api/projects/${p1.id}/members`);
record(
  "a Team Member can read the member list",
  memberList.status === 200 && memberList.data.count === 2,
  `status ${memberList.status}, count ${memberList.data.count}`,
);

const memberTaskCreate = await api(member, `/api/projects/${p1.id}/tasks`, {
  method: "POST",
  body: { title: "Member-created task" },
});
record(
  "a Team Member cannot create tasks (403)",
  memberTaskCreate.status === 403,
  `status ${memberTaskCreate.status}`,
);

const crossTasks = await api(admin, `/api/projects/${p2.id}/tasks`);
const crossRequests = await api(admin, `/api/projects/${p2.id}/task-requests`);
record(
  "a non-member cannot read another project's tasks or requests (404)",
  crossTasks.status === 404 && crossRequests.status === 404,
  `${crossTasks.status}/${crossRequests.status}`,
);

record(
  "a Team Member can read the joined project's tasks and requests",
  (await api(member, `/api/projects/${p1.id}/tasks`)).status === 200 &&
    (await api(member, `/api/projects/${p1.id}/task-requests`)).status === 200,
);

const adminSubmit = await api(admin, `/api/projects/${p1.id}/task-requests`, {
  method: "POST",
  body: { title: "Admin request", description: "Admin cannot submit" },
});
record(
  "the Admin cannot submit a task request (403)",
  adminSubmit.status === 403,
  `status ${adminSubmit.status}`,
);

/* 3. The interface follows the API: role-gated controls and isolation. */
await member.page.goto(p1.url);
await settle(member.page);
const memberProjectView = await member.page.locator("main").innerText();
record(
  "the Team Member sees the project without Admin controls",
  memberProjectView.includes(p1Name) &&
    !memberProjectView.includes("Add member") &&
    !memberProjectView.includes("Delete project") &&
    (await member.page.locator("#project-name-edit").count()) === 0,
);

await admin.page.goto(p2.url);
await settle(admin.page);
record(
  "the interface hides a project from a non-member",
  (await admin.page.locator("main").innerText()).includes(
    "Project not found, or you are not a member.",
  ),
);

/* 4. The full Task Request lifecycle through the interface. */
const requestTitle = `V1 request ${stamp}`;
await member.page.goto(`${p1.url}/requests`);
await settle(member.page);
await member.page.fill("#request-title", requestTitle);
await member.page.fill("#request-description", "Add export support to the app");
await member.page.fill("#request-comment", "This unblocks the reporting work.");
await member.page.click('button:has-text("Submit request")');
await member.page.waitForURL(/\/projects\/\d+\/requests\/\d+$/);
await settle(member.page);
const requestUrl = member.page.url();
const requestId = Number(requestUrl.split("/").pop());
record(
  "the Team Member submits a request with its first comment",
  (await member.page.locator("main").innerText()).includes(requestTitle) &&
    (await member.page.locator("main").innerText()).includes(
      "This unblocks the reporting work.",
    ),
);
record(
  "the requester gets no review controls",
  (await member.page
    .getByRole("button", { name: "Accept and create task" })
    .count()) === 0,
);

await admin.page.goto(requestUrl);
await settle(admin.page);
record(
  "the Admin sees the review controls",
  (await admin.page
    .getByRole("button", { name: "Accept and create task" })
    .count()) === 1,
);
await admin.page.fill("#review-comment", "Please add acceptance criteria.");
await admin.page.click('button:has-text("Request changes")');
await admin.page.waitForFunction(
  () =>
    document.querySelector("main header h1 + span")?.textContent ===
    "Changes requested",
);
record("the Admin requests changes with a reason", true);

await member.page.goto(requestUrl);
await settle(member.page);
const revisedTitle = `${requestTitle} revised`;
await member.page.fill("#request-title-edit", revisedTitle);
await member.page.click('button:has-text("Save changes")');
await member.page.getByRole("heading", { name: revisedTitle }).waitFor();
await member.page.click('button:has-text("Resubmit request")');
await member.page.waitForFunction(
  () => document.querySelector("main header h1 + span")?.textContent === "Open",
);
record(
  "the requester edits and resubmits back to open",
  (await member.page.locator("main").innerText()).includes(revisedTitle),
);

await admin.page.goto(requestUrl);
await settle(admin.page);
await admin.page.getByRole("button", { name: "Accept and create task" }).click();
await admin.page.waitForURL(/\/projects\/\d+\/tasks\/\d+$/);
await settle(admin.page);
const taskUrl = admin.page.url();
const taskId = Number(taskUrl.split("/").pop());
record(
  "accepting creates the task assigned to the requester",
  (await admin.page.locator("main").innerText()).includes(revisedTitle) &&
    (await admin.page.locator("main").innerText()).includes(member.name),
);

/* 5. The task review flow with a checkpoint, driven by both users. The
   accepted task is issued by the requester, so they add its checkpoint. */
await member.page.goto(taskUrl);
await settle(member.page);
await member.page.fill("#checkpoint-title", "Acceptance criteria met");
await member.page.click('button:has-text("Add checkpoint")');
await member.page.waitForFunction(() =>
  document.body.innerText.includes("1. Acceptance criteria met"),
);
await member.page.fill("#comment-body", "Milo: ready for review.");
await member.page.click('button:has-text("Post comment")');
await member.page.waitForFunction(() =>
  document.body.innerText.includes("Milo: ready for review."),
);
await member.page.click(
  `button[aria-label='Mark "Acceptance criteria met" complete']`,
);
await member.page.waitForFunction(() =>
  document.body.innerText.includes("1 of 1 complete"),
);
await member.page.getByRole("button", { name: "Start work" }).click();
await member.page.getByRole("button", { name: "Submit for review" }).waitFor();
await member.page.getByRole("button", { name: "Submit for review" }).click();
await member.page.waitForFunction(
  () =>
    document.querySelector("main header h1 + span")?.textContent === "In-Review",
);
record("the assignee completes the checkpoint and submits for review", true);

await admin.page.goto(taskUrl);
await settle(admin.page);
await admin.page.getByRole("button", { name: "Approve and mark Done" }).click();
await admin.page.waitForFunction(
  () => document.querySelector("main header h1 + span")?.textContent === "Done",
);
record(
  "the Admin approves the reviewed task as Done",
  (await api(admin, `/api/tasks/${taskId}`)).data.status === "Done",
);

const checkpointId = (await api(admin, `/api/tasks/${taskId}/checkpoints`))
  .data[0]?.id;
record(
  "the accepted task keeps its checkpoint",
  Number.isInteger(checkpointId),
);

/* 6. Member removal unassigns work, hides access and keeps request history. */
await admin.page.goto(p1.url);
await settle(admin.page);
await admin.page
  .locator(`button[aria-label="Remove ${member.name} from the project"]`)
  .click();
await admin.page.waitForFunction(
  (email) => !document.body.innerText.includes(email),
  member.email,
);
record(
  "the Admin removes the member",
  !(await admin.page.locator("main").innerText()).includes(member.email),
);
record(
  "a removed member's project access is hidden with 404",
  (await api(member, `/api/projects/${p1.id}`)).status === 404 &&
    (await api(member, `/api/projects/${p1.id}/tasks`)).status === 404,
);

const orphan = await api(admin, `/api/tasks/${taskId}`);
record(
  "member removal unassigns the task and returns it to To-Do",
  orphan.status === 200 &&
    orphan.data.assignee === null &&
    orphan.data.status === "To-Do",
  `${orphan.data.status}, assignee ${orphan.data.assignee}`,
);

const retained = await api(admin, `/api/task-requests/${requestId}`);
const retainedComments = await api(
  admin,
  `/api/task-requests/${requestId}/comments`,
);
record(
  "member removal keeps the accepted request and its thread",
  retained.status === 200 &&
    retained.data.status === "accepted" &&
    retainedComments.data.results?.some(
      (comment) => comment.body === "Please add acceptance criteria.",
    ) === true,
);

/* 7. Deleting the project cascades every row and leaves the other intact. */
await admin.page.goto(p1.url);
await settle(admin.page);
await admin.page.fill("#confirm-name", p1Name);
await admin.page.click('button:has-text("Delete project")');
await admin.page.waitForURL("**/projects");
await settle(admin.page);
record(
  "deleting with the typed name returns to the project list",
  !(await admin.page.locator("main").innerText()).includes(p1Name),
);

const checkpointGone = checkpointId
  ? await api(admin, `/api/checkpoints/${checkpointId}`, {
      method: "PATCH",
      body: { is_complete: false },
    })
  : { status: 0 };
record(
  "the checkpoint row is deleted with the project",
  checkpointGone.status === 404,
  `status ${checkpointGone.status}`,
);

const cascaded = await Promise.all([
  api(admin, `/api/projects/${p1.id}`),
  api(admin, `/api/projects/${p1.id}/members`),
  api(admin, `/api/tasks/${taskId}`),
  api(admin, `/api/tasks/${taskId}/checkpoints`),
  api(admin, `/api/tasks/${taskId}/comments`),
  api(admin, `/api/task-requests/${requestId}`),
  api(admin, `/api/task-requests/${requestId}/comments`),
]);
record(
  "the project, memberships, task, checkpoint, comments and request are gone",
  cascaded.every((response) => response.status === 404),
  cascaded.map((response) => response.status).join("/"),
);
record(
  "the cascade does not touch the other user's project",
  (await api(member, `/api/projects/${p2.id}`)).status === 200 &&
    (await api(member, `/api/projects/${p2.id}/tasks`)).data.results?.some(
      (task) => task.title === p2TaskTitle,
    ) === true,
);

await browser.close();

console.table(results);
const failed = results.filter((r) => r.result === "FAIL").length;
console.log(`\n${results.length - failed}/${results.length} v1 checks passed`);
process.exit(failed === 0 ? 0 : 1);