import routes from "../lib/routes.json" with { type: "json" };
import assert from "node:assert/strict";
import { openDemo } from "./demo-session.mjs";
const { browser, p, errors, base, capture } = await openDemo();
try {
  await p.goto(base + routes[1]);
  await p.locator("#mail").waitFor();
  await capture(1);
  await p.locator("form button.primary").click();
  await p.locator("#org").waitFor();
  await p.locator("#body button.primary").first().click();
  await p.locator("#global").waitFor();
  for (let i = 2; i <= 56; i++) {
    const route = routes[i];
    const res = await p.goto(base + route);
    assert.equal(res.status(), 200);
    await p.locator("#screenTitle").waitFor();
    const contents = await p.locator("#body").innerText();
    assert.ok(contents.trim());
    console.log(
      i,
      await p.locator("h1").first().innerText(),
      contents.slice(0, 45).replaceAll("\n", " "),
    );
    if ([15, 23, 25, 39].includes(i)) await capture(i);
    await p.getByRole("button", { name: "Screen guide" }).click();
    await p.locator("dialog[open] button").last().click();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
