/**
 * Responsive check. The signed-in shell is fluid: desktop widths (above
 * 1024px) keep a sticky 232px sage rail beside a content column capped at
 * 1112px, and the content scrolls vertically by design, like the homepage.
 * Desktop must show no horizontal overflow and keep the stage inside the
 * client width (no unit/viewport mismatch). Compact widths (1024px and below)
 * reflow into a scrolling page and must have no horizontal overflow, readable
 * text (>= 13px) and 44px touch targets.
 * Usage: node scripts/responsive-check.mjs
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1600, height: 900 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];
const MIN_FONT = 13;
const MIN_TARGET = 44;

const rows = [];
let failures = 0;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const measure = async () => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate((minTarget) => {
    const doc = document.documentElement;
    const stage = document.querySelector("main");
    const rect = stage?.getBoundingClientRect();

    const hidden = (el) => {
      if (el.closest('[aria-hidden="true"]') || el.closest(".sr-only")) return true;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return true;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || s.display === "none") return true;
      let cur = el;
      while (cur && cur.nodeType === 1) {
        if (parseFloat(getComputedStyle(cur).opacity) < 0.05) return true;
        cur = cur.parentElement;
      }
      return false;
    };

    // Smallest visible, announced text in main.
    let minFont = Infinity;
    let minText = "";
    for (const el of document.querySelectorAll("main *")) {
      if (["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH", "IMG"].includes(el.tagName)) continue;
      const text = [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .join(" ")
        .trim();
      if (!text) continue;
      if (hidden(el)) continue;
      const size = parseFloat(getComputedStyle(el).fontSize) || 0;
      if (size > 0 && size < minFont) {
        minFont = size;
        minText = text.replace(/\s+/g, " ").slice(0, 28);
      }
    }

    // Undersized pointer targets: visible links/buttons/fields in main, except
    // inline links inside running text (WCAG 2.5.8 inline exception) and the
    // visually hidden native checkbox input (its label row is 44px tall).
    const smallTargets = [];
    for (const el of document.querySelectorAll(
      'main a[href], main button, main select, main textarea, main input:not([type="hidden"]):not([type="checkbox"])',
    )) {
      if (hidden(el)) continue;
      const s = getComputedStyle(el);
      if (el.tagName === "A" && s.display === "inline") continue;
      const r = el.getBoundingClientRect();
      if (r.width < minTarget - 0.5 || r.height < minTarget - 0.5) {
        smallTargets.push(
          `${el.tagName.toLowerCase()}:${(el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 18)} ${Math.round(r.width)}x${Math.round(r.height)}`,
        );
      }
    }

    return {
      clientWidth: doc.clientWidth,
      clientHeight: doc.clientHeight,
      scrollWidth: doc.scrollWidth,
      scrollHeight: doc.scrollHeight,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      mainOverflowX: stage ? stage.scrollWidth > stage.clientWidth + 1 : false,
      stage: rect
        ? {
            left: Math.round(rect.left * 100) / 100,
            top: Math.round(rect.top * 100) / 100,
            width: Math.round(rect.width * 100) / 100,
            height: Math.round(rect.height * 100) / 100,
          }
        : null,
      minFont: Number.isFinite(minFont) ? Math.round(minFont * 10) / 10 : null,
      minText,
      smallTargets,
    };
  }, MIN_TARGET);
};

const audit = async (label, viewport, path) => {
  const compact = viewport.width <= 1024;
  await page.setViewportSize(viewport);
  await page.goto(`${BASE}${path}`);
  const m = await measure();

  const overflowX = m.scrollWidth > m.clientWidth || (compact && m.mainOverflowX);
  // Vertical scrolling is by design on every route: the homepage and the
  // fluid signed-in shell both grow past short desktop viewports.
  const unitFits = m.innerWidth - m.clientWidth <= 0;
  const stageFits =
    m.stage !== null &&
    m.stage.left >= -0.5 &&
    m.stage.top >= -0.5 &&
    m.stage.left + m.stage.width <= m.clientWidth + 0.5;

  const fontOk = !compact || (m.minFont !== null && m.minFont >= MIN_FONT);
  const targetsOk = !compact || m.smallTargets.length === 0;

  let pass;
  if (compact) {
    pass = !overflowX && stageFits && fontOk && targetsOk;
  } else {
    pass = !overflowX && unitFits && stageFits;
  }
  if (!pass) failures += 1;

  rows.push({
    view: `${viewport.width}x${viewport.height}`,
    page: label,
    mode: compact ? "compact" : "desktop",
    scroll: `${m.scrollWidth}x${m.scrollHeight} / ${m.clientWidth}x${m.clientHeight}`,
    "min font": m.minFont === null ? "n/a" : `${m.minFont}px ${m.minText}`,
    targets: compact ? (m.smallTargets.length ? m.smallTargets.slice(0, 2).join("; ") : "ok") : "n/a",
    stage: m.stage ? `${m.stage.width}x${m.stage.height} @ ${m.stage.left},${m.stage.top}` : "n/a",
    result: pass ? "PASS" : "FAIL",
  });
};

/* Signed-out views. */
for (const viewport of VIEWPORTS) {
  await audit("home", viewport, "/");
  await audit("signup", viewport, "/signup");
  await audit("login", viewport, "/login");
  await audit("login-error", viewport, "/login?state=error");
}

/* Signed-in view: log in once, then resize. */
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${BASE}/login`);
await page.waitForLoadState("networkidle");
await page.fill("#email", "andrewmartin@catcus.com");
await page.fill("#password", "Password@12");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard");

/* Task routes need a real project and task; seed both through the API so the
   audit does not depend on data left by other checks, then remove the project. */
const session = (await context.cookies()).find((c) => c.name === "sessionid");
const csrf = (await context.cookies()).find((c) => c.name === "csrftoken");
const headers = {
  "content-type": "application/json",
  cookie: `sessionid=${session.value}; csrftoken=${csrf.value}`,
  "x-csrftoken": csrf.value,
  origin: BACKEND,
};

const projectName = `Responsive check ${Date.now()}`;
const project = await (
  await fetch(`${BACKEND}/api/projects`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name: projectName, description: "" }),
  })
).json();
const task = await (
  await fetch(`${BACKEND}/api/projects/${project.id}/tasks`, {
    method: "POST",
    headers,
    body: JSON.stringify({ title: "Responsive task" }),
  })
).json();
const taskBase = `/projects/${project.id}/tasks`;

/* A Task Request needs a Team Member, so register a throwaway member, add
   them by email, and submit through their session. */
const memberEmail = `responsive.member.${Date.now()}@catcus.com`;
const registerCsrf = await (await fetch(`${BACKEND}/api/auth/csrf`)).json();
const registered = await fetch(`${BACKEND}/api/auth/register`, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    cookie: `csrftoken=${registerCsrf.csrf_token}`,
    "x-csrftoken": registerCsrf.csrf_token,
  },
  body: JSON.stringify({
    full_name: "Responsive Member",
    email: memberEmail,
    password: "Passw0rd!23",
  }),
});
const memberCookies = registered.headers
  .getSetCookie()
  .map((line) => line.split(";")[0])
  .join("; ");
const memberCsrf = memberCookies
  .split("; ")
  .find((pair) => pair.startsWith("csrftoken="))
  ?.split("=")[1];
const memberHeaders = {
  "content-type": "application/json",
  cookie: memberCookies,
  "x-csrftoken": memberCsrf,
  origin: BACKEND,
};
await fetch(`${BACKEND}/api/projects/${project.id}/members`, {
  method: "POST",
  headers,
  body: JSON.stringify({ email: memberEmail }),
});
const request = await (
  await fetch(`${BACKEND}/api/projects/${project.id}/task-requests`, {
    method: "POST",
    headers: memberHeaders,
    body: JSON.stringify({
      title: "Responsive request",
      description: "Responsive check",
      comment: "First comment in the thread",
    }),
  })
).json();
if (!request.id) throw new Error("seeding the responsive task request failed");
const requestBase = `/projects/${project.id}/requests`;

try {
  for (const viewport of VIEWPORTS) {
    await audit("dashboard", viewport, "/dashboard");
    await audit("projects", viewport, "/projects");
    await audit("project", viewport, `/projects/${project.id}`);
    await audit("tasks", viewport, taskBase);
    await audit("task", viewport, `${taskBase}/${task.id}`);
    await audit("requests", viewport, requestBase);
    await audit("request", viewport, `${requestBase}/${request.id}`);
  }
} finally {
  await fetch(`${BACKEND}/api/projects/${project.id}`, {
    method: "DELETE",
    headers,
    body: JSON.stringify({ confirm_name: projectName }),
  });
}

await browser.close();

console.table(rows);
console.log(`\n${rows.length - failures}/${rows.length} viewport checks passed`);
process.exit(failures === 0 ? 0 : 1);
