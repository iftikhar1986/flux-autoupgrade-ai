import { chromium } from "@playwright/test";
import routes from "../lib/routes.json" with { type: "json" };
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(3500);
try {
  for (let i = 1; i < routes.length; i++) {
    await p.goto(
      (process.env.BASE_URL || "http://localhost:3000") + "/demo" + routes[i],
    );
    await p.locator(i === 1 ? "#mail" : "#screenTitle").waitFor();
    const size = await p.evaluate(() => document.documentElement.scrollWidth);
    if (size > 392) errors.push([i, size]);
    if (process.env.CAPTURE && [1, 15, 25, 39].includes(i))
      await p.screenshot({ path: process.env.CAPTURE + "/m" + i + ".png" });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
