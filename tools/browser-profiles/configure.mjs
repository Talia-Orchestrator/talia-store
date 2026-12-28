import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import {
  initial,
  readSettings,
  saveSettings,
  existingChrome,
  dedicatedNames,
} from "./settings.mjs";
const browser = await chromium.launch({
  headless: false,
  args: ["--window-size=980,760"],
});
try {
  const page = await browser.newPage({ viewport: null });
  await page.route("**/*", (route) => route.abort());
  await page.setContent(
    await readFile(new URL("./form.html", import.meta.url), "utf8"),
  );
  await page.exposeFunction("loadChrome", existingChrome);
  await page.exposeFunction("saveProfiles", async (data) => {
    try {
      await saveSettings(data);
      return "";
    } catch (error) {
      return error.message;
    }
  });
  await page.exposeFunction("finish", () => {
    setTimeout(() => browser.close(), 100);
  });
  await page.evaluate(
    (args) => window.render(...args),
    [(await readSettings()) ?? initial, await dedicatedNames()],
  );
  await page.waitForEvent("close", { timeout: 0 });
} finally {
  await browser.close();
}
