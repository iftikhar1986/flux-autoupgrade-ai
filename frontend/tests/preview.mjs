import { chromium } from "@playwright/test";
import routes from "../lib/routes.json" with { type: "json" };
import { mkdir } from "node:fs/promises";
const folder = process.env.CAPTURE || "screenshots";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const p = await browser.newPage({ viewport: { width: 1500, height: 970 } });
try {
  for (let i = 1; i <= 56; i++) {
    await p.goto((process.env.BASE_URL || "http://localhost:3000") + routes[i]);
    await p.locator(i === 1 ? "#org" : ".heading h1").waitFor();
    await p.addStyleTag({ content: "#toast{display:none!important}" });
    await p.screenshot({
      path: folder + "/UI" + String(i).padStart(2, "0") + ".png",
      fullPage: true,
    });
  }
} finally {
  await browser.close();
}
