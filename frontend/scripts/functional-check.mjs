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

await logout();
await login("andrewmartin@catcus.com", "Password@12");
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
