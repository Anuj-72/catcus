/**
 * Geometry assertions from STYLE.md (Figma px / 2), tolerance +-0.5 CSS px.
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

/* ---------- Dashboard ---------- */
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${BASE}/login`);
await settle();
await page.fill("#email", "andrewmartin@catcus.com");
await page.fill("#password", "Password@12");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");
await settle();

const sidebar = await box(page.locator("aside"));
check("dashboard: sidebar x", sidebar.x, 24);
check("dashboard: sidebar y", sidebar.y, 19);
check("dashboard: sidebar width", sidebar.width, 350);
check("dashboard: sidebar height", sidebar.height, 860);

const headerBar = await box(page.locator("header"));
check("dashboard: header x", headerBar.x, 396.5);
check("dashboard: header y", headerBar.y, 24);
check("dashboard: header width", headerBar.width, 1020.5);
check("dashboard: header height", headerBar.height, 85);

const banner = await box(page.locator("section").first());
check("dashboard: banner x", banner.x, 399);
check("dashboard: banner y", banner.y, 132.5);
check("dashboard: banner width", banner.width, 1018);

const accountCard = await box(page.locator("section").nth(1));
check("dashboard: account card x", accountCard.x, 399);
check("dashboard: account card y", accountCard.y, 422);
check("dashboard: account card width", accountCard.width, 650);
check("dashboard: account card height", accountCard.height, 457);

const logout = await box(page.locator('form button[type="submit"]'));
check("dashboard: logout x", logout.x, 1200);
check("dashboard: logout y", logout.y, 804);
check("dashboard: logout width", logout.width, 217);
check("dashboard: logout height", logout.height, 75);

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

const titleWeight = await page
  .locator("header h1")
  .evaluate((el) => getComputedStyle(el).fontWeight);
results.push({
  assertion: "style: header title weight (Manrope 600)",
  expected: "600",
  actual: titleWeight,
  result: titleWeight === "600" ? "PASS" : "FAIL",
});
if (titleWeight !== "600") failures += 1;

const valueWeight = await page
  .locator("section")
  .nth(1)
  .locator("p")
  .nth(1)
  .evaluate((el) => getComputedStyle(el).fontWeight);
results.push({
  assertion: "style: account value weight (DM Sans 500)",
  expected: "500",
  actual: valueWeight,
  result: valueWeight === "500" ? "PASS" : "FAIL",
});
if (valueWeight !== "500") failures += 1;

await browser.close();

console.table(results);
console.log(`\n${results.length - failures}/${results.length} assertions passed`);
process.exit(failures === 0 ? 0 : 1);
