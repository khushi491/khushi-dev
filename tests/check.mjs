import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 850 },
  });
  page.on("pageerror", console.error);
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  const url = "http://127.0.0.1:3177/";
  await page.goto(url);
  await page.locator(".hero canvas").waitFor({ timeout: 60000 });
  await page.waitForTimeout(8000);
  console.log(await page.locator(".hero canvas").boundingBox());
  await page.screenshot({ path: "/private/tmp/dice.png" });
  await page.mouse.click(978, 400);
  await page.waitForTimeout(2500);
  assert(page.url().endsWith("#architecture"));
  await page.goto(url);
  await page.evaluate(() => scrollTo(0, 0));
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    if (width === 390)
      await page.screenshot({ path: "/private/tmp/mobile-dice.png" });
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.waitForTimeout(1000);
  for (const a of await page.locator(".faces a").all()) {
    await a.click();
    await page.waitForURL("**/" + (await a.getAttribute("href")), {
      timeout: 3000,
    });
    await page.evaluate(() => scrollTo(0, 0));
  }
  await page.locator("#lab .pill").click();
  await page
    .getByRole("button", { name: "Approve draft", exact: false })
    .click();
  await page.getByText(/Review A17 created/).waitFor();
  assert(await page.getByText(/Review A17 created/).count());
  await page.getByRole("button", { name: "Backend", exact: true }).click();
  assert(await page.locator(".lit").getByText("FastAPI").count());
  for (const slug of [
    "arcpay",
    "trialfinder",
    "grant-advisor",
    "freightclaw",
  ]) {
    const res = await page.request.get(url + "projects/" + slug + "/");
    assert(res.ok());
  }
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload();
  await page.locator(".hero .still").waitFor();
  console.log("passed");
} finally {
  await browser.close();
}
