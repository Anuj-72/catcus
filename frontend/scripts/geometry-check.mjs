/**
 * Geometry assertions from STYLE.md and the frames themselves, tolerance
 * +-0.5 CSS px. Every framed screen is 1440x1024 at 1x, so its Figma px are the
 * CSS px asserted here.
 * Usage: node scripts/geometry-check.mjs
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const TOL = 0.5;

const results = [];
let failures = 0;

function near(actual, expected) {
  return typeof actual === "number" && Math.abs(actual - expected) <= TOL;
}

function check(label, actual, expected, unit = "px") {
  const ok = near(actual, expected);
  if (!ok) failures += 1;
  results.push({
    assertion: label,
    expected: `${expected}${unit}`,
    actual: actual === null || actual === undefined ? "n/a" : `${Math.round(actual * 1000) / 1000}${unit}`,
    result: ok ? "PASS" : "FAIL",
  });
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const box = async (locator) => {
  const b = await locator.boundingBox();
  if (!b) throw new Error(`no box for ${locator}`);
  return b;
};

const settle = async () => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
};

/* ---------- Auth layout (1440x1024 frames at 1x) ---------- */
await page.setViewportSize({ width: 1440, height: 1024 });

const LEFT_PANEL = { x: 24, y: 19, width: 690, height: 986 };
const RIGHT_BOX = { x: 720, y: 19, width: 690, height: 986 };

const checkAuthChrome = async (pageName) => {
  const frameBox = await box(page.locator("main > div").first());
  check(`${pageName}: frame x`, frameBox.x, 0);
  check(`${pageName}: frame y`, frameBox.y, 0);
  check(`${pageName}: frame width`, frameBox.width, 1440);
  check(`${pageName}: frame height`, frameBox.height, 1024);

  const frame = page.locator("main > div").first();
  const panelBox = await box(frame.locator(":scope > div").nth(0));
  check(`${pageName}: left panel x`, panelBox.x, LEFT_PANEL.x);
  check(`${pageName}: left panel y`, panelBox.y, LEFT_PANEL.y);
  check(`${pageName}: left panel width`, panelBox.width, LEFT_PANEL.width);
  check(`${pageName}: left panel height`, panelBox.height, LEFT_PANEL.height);

  /* Panel children are layout positions: the 548 wide column is centred
     vertically in the padded panel, so the logo lands at (64,93) and the
     mascot at (64,249) panel-relative. The tagline lockup's exports bleed 2px
     past each node. */
  const logo = await box(page.locator('main a[aria-label="Catcus home"]'));
  check(`${pageName}: logo x`, logo.x - panelBox.x, 64);
  check(`${pageName}: logo y`, logo.y - panelBox.y, 93);
  check(`${pageName}: logo width`, logo.width, 300);
  check(`${pageName}: logo height`, logo.height, 86);

  const mascot = await box(page.locator('main img[src*="panel-mascot"]'));
  check(`${pageName}: mascot x`, mascot.x - panelBox.x, 64);
  check(`${pageName}: mascot y`, mascot.y - panelBox.y, 249);
  check(`${pageName}: mascot size`, mascot.width, 400);

  const tagBuilding = await box(
    page.locator('main img[src*="panel-tagline-building"]'),
  );
  check(`${pageName}: tagline building x`, tagBuilding.x - panelBox.x, 62);
  check(`${pageName}: tagline building y`, tagBuilding.y - panelBox.y, 717);
  check(`${pageName}: tagline building width`, tagBuilding.width, 552);

  const tagThat = await box(
    page.locator('main img[src*="panel-tagline-that"]'),
  );
  check(`${pageName}: tagline that x`, tagThat.x - panelBox.x, 62);
  check(`${pageName}: tagline that y`, tagThat.y - panelBox.y, 827);
  check(`${pageName}: tagline that width`, tagThat.width, 150);

  const tagMark = await box(
    page.locator('main img[src*="panel-tagline-mark"]'),
  );
  check(`${pageName}: tagline mark x`, tagMark.x - panelBox.x, 233);
  check(`${pageName}: tagline mark y`, tagMark.y - panelBox.y, 818);
  check(`${pageName}: tagline mark width`, tagMark.width, 421);
};

/* ---------- Create Account ---------- */
await page.goto(`${BASE}/signup`);
await settle();
await checkAuthChrome("signup");

const boxSignup = await box(page.locator("main > div").first().locator(":scope > div").nth(1));
check("signup: form box x", boxSignup.x, RIGHT_BOX.x);
check("signup: form box y", boxSignup.y, RIGHT_BOX.y);
check("signup: form box width", boxSignup.width, RIGHT_BOX.width);
check("signup: form box height", boxSignup.height, RIGHT_BOX.height);

const header = await box(page.locator("main header"));
check("signup: header top", header.y - boxSignup.y, 58.066);
check("signup: header height", header.height, 221.8672);

const google = await box(page.getByRole("button", { name: "Continue with Google" }));
const github = await box(page.getByRole("button", { name: "Continue with GitHub" }));
check("signup: social box width", google.width, 250);
check("signup: social box height", google.height, 60);
check("signup: gap between social boxes", github.x - (google.x + google.width), 14);
check("signup: header -> social row", google.y - (header.y + header.height), 40);

const namesRow = await box(page.locator("#firstName").locator("xpath=../.."));
const first = await box(page.locator("#firstName"));
const last = await box(page.locator("#lastName"));
const email = await box(page.locator("#email"));
const password = await box(page.locator("#password"));
const terms = await box(page.locator('label[for="terms"]'));
const createBtn = await box(page.locator('form button[type="submit"]'));
const signupFooter = await box(page.locator('main p:has(a[href="/login"])'));

check("signup: name box width", first.width, 250);
check("signup: name box height", first.height, 60);
check("signup: gap between name boxes", last.x - (first.x + first.width), 14);
check("signup: email box width", email.width, 514);
check("signup: email box height", email.height, 60);
check("signup: first-name row -> email", email.y - (namesRow.y + namesRow.height), 30);
check("signup: email -> password", password.y - (email.y + email.height), 30);
check("signup: checkbox row height", terms.height, 23);
check("signup: password -> terms row", terms.y - (password.y + password.height), 30);
check("signup: primary button width", createBtn.width, 514);
check("signup: primary button height", createBtn.height, 59);
check("signup: terms row -> CTA", createBtn.y - (terms.y + terms.height), 30);
check("signup: footer height", signupFooter.height, 28);
check("signup: CTA -> footer", signupFooter.y - (createBtn.y + createBtn.height), 30);

/* ---------- Login ---------- */
await page.goto(`${BASE}/login`);
await settle();
await checkAuthChrome("login");

const boxLogin = await box(page.locator("main > div").first().locator(":scope > div").nth(1));
check("login: form box x", boxLogin.x, RIGHT_BOX.x);
check("login: form box y", boxLogin.y, RIGHT_BOX.y);
check("login: form box width", boxLogin.width, RIGHT_BOX.width);
check("login: form box height", boxLogin.height, RIGHT_BOX.height);

const loginHeader = await box(page.locator("main header"));
check("login: header top", loginHeader.y - boxLogin.y, 103.5);
check("login: header height", loginHeader.height, 221);

const loginGoogle = await box(page.getByRole("button", { name: "Continue with Google" }));
const loginGithub = await box(page.getByRole("button", { name: "Continue with GitHub" }));
check("login: social box width", loginGoogle.width, 250);
check("login: social box height", loginGoogle.height, 60);
check("login: gap between social boxes", loginGithub.x - (loginGoogle.x + loginGoogle.width), 14);
check("login: header -> social row", loginGoogle.y - (loginHeader.y + loginHeader.height), 40);

const orLabel = await box(page.getByText("OR", { exact: true }));
const orRow = await box(page.getByText("OR", { exact: true }).locator(".."));
check("login: social row -> divider", orRow.y - (loginGoogle.y + loginGoogle.height), 40);
check("login: divider row height", orRow.height, 28);
check("login: divider label centred", orLabel.x + orLabel.width / 2, boxLogin.x + boxLogin.width / 2);

const loginEmail = await box(page.locator("#email"));
const loginPassword = await box(page.locator("#password"));
const remember = await box(page.locator('label[for="remember"]'));
const signIn = await box(page.locator('form button[type="submit"]'));
const loginFooter = await box(page.locator('main p:has(a[href="/signup"])'));

check("login: email box width", loginEmail.width, 514);
check("login: email box height", loginEmail.height, 60);
check("login: divider -> email", loginEmail.y - (orRow.y + orRow.height), 40);
check("login: email -> password", loginPassword.y - (loginEmail.y + loginEmail.height), 30);
check("login: checkbox row height", remember.height, 23);
check("login: password -> options row", remember.y - (loginPassword.y + loginPassword.height), 30);
check("login: primary button width", signIn.width, 514);
check("login: primary button height", signIn.height, 59);
check("login: options row -> CTA", signIn.y - (remember.y + remember.height), 30);
check("login: footer height", loginFooter.height, 28);
check("login: CTA -> footer", loginFooter.y - (signIn.y + signIn.height), 30);

/* ---------- Dashboard (`144:125`, 1440x1024 at 1x) ---------- */
await page.setViewportSize({ width: 1440, height: 1024 });
await page.goto(`${BASE}/login`);
await settle();
await page.fill("#email", "andrewmartin@catcus.com");
await page.fill("#password", "Password@12");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
await settle();

const frameBox = await box(page.locator("main > div").first());
check("dashboard: frame width", frameBox.width, 1440);
check("dashboard: frame height", frameBox.height, 1024);

const sidebar = await box(page.locator("main aside"));
check("dashboard: sidebar x", sidebar.x, 10);
check("dashboard: sidebar y", sidebar.y, 10);
check("dashboard: sidebar width", sidebar.width, 300);
check("dashboard: sidebar height", sidebar.height, 1004);

const wordmark = await box(page.locator("main aside > img"));
check("dashboard: wordmark x", wordmark.x, 35);
check("dashboard: wordmark y", wordmark.y, 38);
check("dashboard: wordmark width", wordmark.width, 250);
check("dashboard: wordmark height", wordmark.height, 72);

const navItems = page.locator("main nav > *");
check("dashboard: nav item count", await navItems.count(), 2);
const navFirst = await box(navItems.nth(0));
check("dashboard: first nav item x", navFirst.x, 35);
check("dashboard: first nav item y", navFirst.y, 160);
check("dashboard: nav item width", navFirst.width, 250);
check("dashboard: nav item height", navFirst.height, 48);
const navSecond = await box(navItems.nth(1));
check("dashboard: second nav item x", navSecond.x, 35);
check("dashboard: second nav item y", navSecond.y, 216);
check("dashboard: second nav item width", navSecond.width, 250);
check("dashboard: second nav item height", navSecond.height, 48);

const identity = await box(page.locator("main aside > div"));
check("dashboard: identity x", identity.x, 35);
check("dashboard: identity y", identity.y, 936);
check("dashboard: identity width", identity.width, 250);
check("dashboard: identity height", identity.height, 50);

const avatar = await box(page.locator("main aside > div > span:last-child"));
check("dashboard: avatar x", avatar.x, 235);
check("dashboard: avatar y", avatar.y, 936);
check("dashboard: avatar width", avatar.width, 50);
check("dashboard: avatar height", avatar.height, 50);

const mainBox = await box(page.locator("main aside + div"));
check("dashboard: main x", mainBox.x, 316);
check("dashboard: main y", mainBox.y, 10);
check("dashboard: main width", mainBox.width, 1114);
check("dashboard: main height", mainBox.height, 1004);

const accountBar = await box(page.locator("main header"));
check("dashboard: account bar x", accountBar.x, 317);
check("dashboard: account bar y", accountBar.y, 11);
check("dashboard: account bar width", accountBar.width, 1114);
check("dashboard: account bar height", accountBar.height, 60);

const breadcrumb = await box(page.locator("main header p").first());
check("dashboard: breadcrumb inset", breadcrumb.x - accountBar.x, 40);
check("dashboard: breadcrumb y", breadcrumb.y, 30.5);

const logout = await box(page.locator("main form button"));
check("dashboard: logout x", logout.x, 1289);
check("dashboard: logout y", logout.y, 21);
check("dashboard: logout width", logout.width, 102);
check("dashboard: logout height", logout.height, 40);

const content = await box(page.locator("main header + div"));
check("dashboard: content x", content.x, 317);
check("dashboard: content y", content.y, 71);
check("dashboard: content width", content.width, 1112);
check("dashboard: content height", content.height, 942);

const sections = page.locator("main header + div > section");

const welcomeHeader = await box(sections.nth(0));
check("dashboard: welcome x", welcomeHeader.x, 357);
check("dashboard: welcome y", welcomeHeader.y, 103);
check("dashboard: welcome width", welcomeHeader.width, 1032);
check("dashboard: welcome height", welcomeHeader.height, 104);

const metrics = await box(sections.nth(1));
check("dashboard: metrics y", metrics.y, 235);
check("dashboard: metrics width", metrics.width, 1032);
check("dashboard: metrics height", metrics.height, 144);

const cards = page.locator('main section[aria-label="Summary"] > *');
for (const [index, expected] of [[0, 357], [1, 708], [2, 1059]]) {
  const card = await box(cards.nth(index));
  check(`dashboard: metric card ${index} x`, card.x, expected);
  check(`dashboard: metric card ${index} width`, card.width, 330);
  check(`dashboard: metric card ${index} height`, card.height, 144);
}

const split = sections.nth(2);
const projectsColumn = await box(split.locator(":scope > div").nth(0));
check("dashboard: projects column x", projectsColumn.x, 357);
check("dashboard: projects column y", projectsColumn.y, 407);
check("dashboard: projects column width", projectsColumn.width, 681);
check("dashboard: projects column height", projectsColumn.height, 409);

const activityColumn = await box(split.locator(":scope > div").nth(1));
check("dashboard: activity column x", activityColumn.x, 1059);
check("dashboard: activity column y", activityColumn.y, 407);
check("dashboard: activity column width", activityColumn.width, 330);
check("dashboard: activity column height", activityColumn.height, 409);

const columnHeading = await box(split.locator("h2").nth(0));
check("dashboard: column heading height", columnHeading.height, 41);
check("dashboard: heading -> list gap", (await box(page.locator("[role='table']").locator(".."))).y - (columnHeading.y + columnHeading.height), 16);

const projectsList = await box(page.locator("[role='table']").locator(".."));
check("dashboard: project list x", projectsList.x, 357);
check("dashboard: project list y", projectsList.y, 464);
check("dashboard: project list width", projectsList.width, 681);
check("dashboard: project list height", projectsList.height, 352);

const rows = page.locator("[role='row']");
const rowCount = await rows.count();
results.push({
  assertion: "dashboard: table rows (header + at least one)",
  expected: ">= 2",
  actual: String(rowCount),
  result: rowCount >= 2 ? "PASS" : "FAIL",
});
if (rowCount < 2) failures += 1;
const headRow = await box(rows.nth(0));
check("dashboard: table header x", headRow.x, 358);
check("dashboard: table header height", headRow.height, 50);
const projectRow = await box(rows.nth(1));
check("dashboard: list row y", projectRow.y, 515);
check("dashboard: list row height", projectRow.height, 85);

const activityList = await box(page.locator("main ul").locator(".."));
check("dashboard: activity list x", activityList.x, 1059);
check("dashboard: activity list y", activityList.y, 464);
check("dashboard: activity list width", activityList.width, 330);
check("dashboard: activity list height", activityList.height, 352);

const entries = page.locator("main ul > li");
const entryCount = await entries.count();
results.push({
  assertion: "dashboard: task request entries (1-3)",
  expected: "1..3",
  actual: String(entryCount),
  result: entryCount >= 1 && entryCount <= 3 ? "PASS" : "FAIL",
});
if (entryCount < 1 || entryCount > 3) failures += 1;
const entry = await box(entries.nth(0));
check("dashboard: task request entry x", entry.x, 1060);
check("dashboard: task request entry height", entry.height, 102);

/* ---------- Management screens ----------
 * No Figma frame: these reuse the dashboard frame and tokens, so only the
 * shared control sizes and the form's floating-label clearance are asserted. */
await page.goto(`${BASE}/projects`);
await settle();

const projectsTitle = await box(page.locator("main h1"));
check("projects: title height", projectsTitle.height, 48);

const projectField = await box(page.locator("#project-name"));
check("projects: form field height", projectField.height, 60);

const projectFormPad = await page
  .locator('section[aria-label="New project"] form')
  .evaluate((el) => getComputedStyle(el).paddingTop);
results.push({
  assertion: "projects: form floating-label clearance",
  expected: "8px",
  actual: projectFormPad,
  result: projectFormPad === "8px" ? "PASS" : "FAIL",
});
if (projectFormPad !== "8px") failures += 1;

const createProject = await box(
  page.locator('section[aria-label="New project"] button[type="submit"]'),
);
check("projects: create CTA height", createProject.height, 40);

const firstProject = await page
  .locator('a[href^="/projects/"]')
  .first()
  .getAttribute("href");
await page.goto(`${BASE}${firstProject}/tasks`);
await settle();

const allFilter = await box(page.getByRole("link", { name: "All", exact: true }));
check("tasks: filter pill height", allFilter.height, 30);

const taskField = await box(page.locator("#task-assignee"));
check("tasks: form select height", taskField.height, 60);

const createTask = await box(
  page.locator('section[aria-label="New task"] button[type="submit"]'),
);
check("tasks: create CTA height", createTask.height, 40);

/* ---------- Computed styles ---------- */
await context.clearCookies();
await page.setViewportSize({ width: 1440, height: 1024 });
await page.goto(`${BASE}/signup`);
await settle();

/* The heading and its instruction line are supplied vectors: the two pages set
   the instruction at different sizes, which one live type size cannot express. */
const welcome = await box(page.locator("main h1 img"));
check("style: Welcome vector width", welcome.width, 175);
check("style: Welcome vector height", welcome.height, 34);

const signupInstruction = page.locator(
  'main header img[src*="header-instruction-signup"]',
);
const signupInstructionBox = await box(signupInstruction);
check("style: signup instruction width", signupInstructionBox.width, 408.435);
check("style: signup instruction height", signupInstructionBox.height, 14.8672);
const signupAlt = await signupInstruction.getAttribute("alt");
results.push({
  assertion: "signup: instruction copy",
  expected: "Create account with us to continue to Dashboard",
  actual: signupAlt,
  result:
    signupAlt === "Create account with us to continue to Dashboard"
      ? "PASS"
      : "FAIL",
});
if (signupAlt !== "Create account with us to continue to Dashboard") failures += 1;

const btnWeight = await page
  .locator('form button[type="submit"]')
  .evaluate((el) => getComputedStyle(el).fontWeight);
results.push({
  assertion: "style: primary button weight (DM Sans 400)",
  expected: "400",
  actual: btnWeight,
  result: btnWeight === "400" ? "PASS" : "FAIL",
});
if (btnWeight !== "400") failures += 1;

const dmOpsz = await page
  .locator("#email")
  .evaluate((el) => getComputedStyle(el).fontVariationSettings);
results.push({
  assertion: "style: DM Sans opsz 14 axis",
  expected: 'opsz 14 in font-variation-settings',
  actual: dmOpsz,
  result: dmOpsz.includes("opsz") && dmOpsz.includes("14") ? "PASS" : "FAIL",
});
if (!(dmOpsz.includes("opsz") && dmOpsz.includes("14"))) failures += 1;

await page.goto(`${BASE}/login`);
await settle();

const loginInstruction = page.locator(
  'main header img[src*="header-instruction-login"]',
);
const loginInstructionBox = await box(loginInstruction);
check("style: login instruction width", loginInstructionBox.width, 350);
check("style: login instruction height", loginInstructionBox.height, 19);
const loginAlt = await loginInstruction.getAttribute("alt");
results.push({
  assertion: "login: instruction copy",
  expected: "Log in to Catcus to continue to Dashboard",
  actual: loginAlt,
  result:
    loginAlt === "Log in to Catcus to continue to Dashboard" ? "PASS" : "FAIL",
});
if (loginAlt !== "Log in to Catcus to continue to Dashboard") failures += 1;

await page.fill("#email", "andrewmartin@catcus.com");
await page.fill("#password", "Password@12");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
await settle();

const headlineWeight = await page
  .locator("main h1")
  .evaluate((el) => getComputedStyle(el).fontWeight);
results.push({
  assertion: "style: dashboard headline weight (DM Sans 200)",
  expected: "200",
  actual: headlineWeight,
  result: headlineWeight === "200" ? "PASS" : "FAIL",
});
if (headlineWeight !== "200") failures += 1;

const headlineSize = await page
  .locator("main h1")
  .evaluate((el) => getComputedStyle(el).fontSize);
check("style: dashboard headline size", Number.parseFloat(headlineSize), 50);

const figureWeight = await page
  .locator('main section[aria-label="Summary"] > *:first-child p:nth-child(2)')
  .evaluate((el) => getComputedStyle(el).fontWeight);
results.push({
  assertion: "style: metric figure weight (DM Sans 200)",
  expected: "200",
  actual: figureWeight,
  result: figureWeight === "200" ? "PASS" : "FAIL",
});
if (figureWeight !== "200") failures += 1;

/* The project name's 300 weight is data-dependent (the empty state has no
   name), so it is not asserted here. */

const dashOpsz = await page
  .locator("main")
  .evaluate((el) => getComputedStyle(el).fontVariationSettings);
results.push({
  assertion: "style: dashboard DM Sans opsz 14 axis",
  expected: "opsz 14 in font-variation-settings",
  actual: dashOpsz,
  result: dashOpsz.includes("opsz") && dashOpsz.includes("14") ? "PASS" : "FAIL",
});
if (!(dashOpsz.includes("opsz") && dashOpsz.includes("14"))) failures += 1;

await browser.close();

console.table(results);
console.log(`\n${results.length - failures}/${results.length} assertions passed`);
process.exit(failures === 0 ? 0 : 1);
