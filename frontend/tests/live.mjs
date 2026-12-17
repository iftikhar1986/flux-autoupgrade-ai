import { chromium } from "@playwright/test";
import api from "../design/api.json" with { type: "json" };
import assert from "node:assert/strict";
import fs from "node:fs";
import routes from "../lib/routes.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => {
    console.error(e.message.slice(0, 400));
    process.exitCode = 1;
  });
  const url = process.env.BASE_URL || "http://127.0.0.1:3091";
  await page.goto(url + routes[1]);
  await page
    .locator(".fluxLive input[name=secret]")
    .fill(
      fs
        .readFileSync(
          fs.existsSync("../backend/.training-keys/S")
            ? "../backend/.training-keys/S"
            : "../flux-api/.training-keys/S",
          "utf8",
        )
        .trim(),
    );
  await page.locator(".fluxLive button").filter({ hasText: "Connect" }).click();
  await page.getByText("Connected as Sales").waitFor();
  assert.equal(
    await page.evaluate(() => JSON.parse(sessionStorage.fluxLogin).token),
    undefined,
  );
  assert(
    (await page.context().cookies()).some(
      (c) =>
        c.name === "__Host-flux" &&
        c.httpOnly &&
        c.secure &&
        c.sameSite === "Strict",
    ),
  );
  console.log("PASS browser session cookie");
  await page.goto(url + routes[18] + "#api31");
  const keys = [];
  await page.route("**/api/v1/customers", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    keys.push(route.request().headers()["idempotency-key"]);
    if (keys.length === 1) {
      const saved = await route.fetch();
      assert.equal(saved.status(), 201);
      return route.abort();
    }
    return route.continue();
  });
  await page.locator(".fluxLive input[name=displayName]").fill("Test person");
  await page.getByText("Submit to training database").click();
  await page
    .locator(".fluxLive [role=status]")
    .filter({ hasText: "Express" })
    .waitFor();
  await page.getByText("Submit to training database").click();
  await page
    .locator(".fluxLive [role=status]")
    .filter({ hasText: "201" })
    .waitFor();
  assert(keys[0] && keys[0] === keys[1]);
  console.log("PASS dropped-response retry reused identity");
  await page.goto(url + routes[17] + "#api30");
  await page.getByText("Load records").click();
  await page
    .locator(".fluxLive [role=status]")
    .filter({ hasText: "Test person" })
    .waitFor();
  console.log("PASS browser create + search");
  for (let j = 1; j <= 56; j++) {
    await page.goto(url + routes[j], { waitUntil: "domcontentloaded" });
    const operations = page.getByLabel("Operation", { exact: true });
    await operations.waitFor();
    const expected = api.flatMap((x, i) =>
      x.screen === "UI" + String(j).padStart(2, "0") ? [String(i)] : [],
    );
    assert.deepEqual(
      await operations
        .locator("option")
        .evaluateAll((opts) => opts.map((o) => o.value)),
      expected,
    );
    for (const value of expected) {
      await operations.selectOption(value);
      if ([2, 15, 56, 82].includes(+value))
        await page.getByText("Disabled in training mode").waitFor();
    }
  }
  console.log("PASS 56 pages");
} finally {
  await browser.close();
}
