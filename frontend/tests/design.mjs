import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import routes from "../lib/routes.json" with { type: "json" };
const base = process.env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const p = await browser.newPage({ viewport: { width: 1440, height: 940 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 130));
});
p.setDefaultTimeout(4500);
try {
  await p.goto(base);
  await p.click("#next");
  assert.ok(await p.innerText("#err"));
  await p.click("#language");
  await p.click("#language");
  await p.selectOption("#org", "demo");
  await p.click("#next");
  await p.click("#ok");
  await p.waitForURL(base + routes[2]);
  await p.click("footer [data-go=action]");
  await p.waitForURL(base + "/home");
  await p.fill(".search input", "UI23");
  await p.click("#results button");
  await p.waitForURL(base + routes[23]);
  await p.fill(".filters input", "1042");
  assert.equal(await p.locator("tbody tr:visible").count(), 1);
  await p.click("[data-go=clear]");
  await p.click('[data-sort="1"]');
  await p.click("main [data-go=instructions]");
  await p.click("dialog button:first-child");
  await p.click('tbody [data-go="25"]');
  await p.waitForURL(base + routes[25]);
  await p.click("[data-go=notes]");
  await p.click("dialog .primary");
  await p.waitForURL(base + "/mobile-inspection");
  await p.goto(base + routes[39]);
  await p.click("[data-go=notes]");
  await p.click("dialog .primary");
  await p.waitForURL(base + "/arabic-offer");
  await p.goto(base + routes[15]);
  await p.click("[data-go=notes]");
  await p.getByText("Open connected demo").click();
  await p.waitForURL(base + "/demo" + routes[15]);
  await p.locator("#screenTitle").waitFor();
  for (let i = 1; i <= 56; i++) {
    const res = await p.goto(base + routes[i]);
    assert.equal(res.status(), 200);
    if (i > 1) {
      await p.locator(".heading h1").waitFor();
      await p.click("main [data-go=notes]");
      await p.click("dialog button:first-child");
    }
  }
  assert.deepEqual(errors, []);
} finally {
  console.log(p.url(), errors.slice(0, 3));
  await browser.close();
}
