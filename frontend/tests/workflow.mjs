import routes from "../lib/routes.json" with { type: "json" };
import assert from "node:assert/strict";
import { openDemo } from "./demo-session.mjs";
const { browser, p, errors, base, capture } = await openDemo();
const click = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
const at = async (id) => {
  await p.waitForURL(base + routes[id]);
  console.log(id, routes[id]);
};
try {
  await p.goto(base + routes[15]);
  await p.getByText("New trade-in", { exact: false }).first().click();
  await at(18);
  for (const [key, value] of Object.entries({
    name: "Test Buyer",
    phone: "59990001",
  }))
    await p.fill("#" + key, value);
  await click("Save and select vehicle");
  await at(19);
  await click("Register vehicle");
  await at(20);
  await p.fill("#plate", "QA-TEST-552");
  await p.fill("#proof", "TEST-001");
  await click("Verify and continue");
  await at(24);
  await p.check("#verify");
  await click("Submit for inspection");
  await at(25);
  await p.fill("#omit", "Camera unavailable in test");
  await click("Submit inspection");
  await at(26);
  await click("Switch to supervisor");
  await p.fill("#why", "Reviewed sample exception");
  await click("Allow omission");
  await p.check("#sign");
  await click("Sign inspection");
  await at(27);
  await p.reload();
  await p.locator("#body").waitFor();
  await p.goto(base + routes[39]);
  await click("Arabic");
  await click("English");
  await click("Issue bilingual offer");
  await at(46);
  await click("Post document pair");
  await p.fill("#proof", "DEMO-RECEIPT");
  await click("Confirm demo delivery");
  await at(40);
  p.once("dialog", (d) => d.accept());
  await p.fill("#feedback", "Demo accepted");
  await click("Record response");
  await at(41);
  await p.fill("#global", "UI55");
  await p.press("#global", "Enter");
  await at(55);
  await p.goBack();
  await at(41);
  assert.deepEqual(errors, []);
} catch (err) {
  console.log(
    await p.locator("#toast").innerText(),
    (await p.locator("main").innerText()).slice(-550),
  );
  throw err;
} finally {
  await browser.close();
}
