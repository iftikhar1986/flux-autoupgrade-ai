import { chromium } from "@playwright/test";
export async function openDemo() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(p.url(), e.message);
    errors.push(e.message);
  });
  p.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text().slice(0, 150));
  });
  p.setDefaultTimeout(4000);
  const base = (process.env.BASE_URL || "http://localhost:3000") + "/demo";
  async function capture(i) {
    if (process.env.CAPTURE)
      await p.screenshot({ path: process.env.CAPTURE + "/" + i + ".png" });
  }
  return { browser, p, errors, base, capture };
}
