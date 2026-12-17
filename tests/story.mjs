import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await b.newPage({ viewport: { width: 1360, height: 850 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text());
});
const $ = (s) => page.locator(s);
async function shot(n) {
  await page.waitForTimeout(750);
  await page.screenshot({ path: "/private/tmp/story-" + n + ".png" });
  console.log(
    n,
    await page.evaluate(() => [scrollY, innerWidth, document.body.scrollWidth]),
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}
const show = async (s) => {
  await $(s)
    .first()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
};
try {
  await page.addInitScript(() => (sessionStorage.dice = "1"));
  await page.goto("http://127.0.0.1:3177/#about");
  await $(".hero canvas").waitFor({ state: "attached" });
  await page.waitForTimeout(1200);
  await show(".slices");
  await shot("about");
  await $(".galleryRun").evaluate((el) => el.scrollIntoView());
  await shot("work");
  assert(await $(".transport").isVisible());
  await $(".transport button").last().click();
  await page.waitForFunction(
    () =>
      document.querySelector(".chapters [aria-current]")?.textContent ===
      "FreightClaw",
  );
  await shot("freight");
  await $(".chapters button").nth(2).click();
  await page.waitForTimeout(1200);
  await $("#project-trialfinder .under").click();
  await page.waitForURL("**/projects/trialfinder/");
  await shot("case");
  await $(".case>a").first().click();
  await page.waitForURL("**/#frame-trialfinder");
  await page.waitForTimeout(1200);
  await shot("return");
  assert.equal(
    await $(".chapters [aria-current]").textContent(),
    "TrialFinder",
  );
  await show(".orbit");
  await shot("skills");
  await $("#lab .pill").click();
  await $("#lab .pill").filter({ hasText: "Approve" }).waitFor();
  await show(".agentFlow");
  await shot("lab");
  assert(await $(".agentFlow.held .now").count());
  await $("#lab .pill").click();
  await $("#lab .pill").filter({ hasText: "Restart" }).waitFor();
  await show(".win");
  await shot("memory");
  await show(".job");
  await $(".job summary").first().click();
  await shot("career");
  await show("#contact");
  await page.waitForTimeout(2300);
  await shot("contact");
  await $(".returnDie").click();
  await page.waitForURL("**/#home");
  await page.waitForSelector("html[data-flight]", { state: "detached" });
  await shot("home");
  await page.setViewportSize({ width: 390, height: 844 });
  await show(".slices");
  await shot("mobile-about");
  await show(".feature");
  await shot("mobile-work");
  assert(!(await $(".transport").isVisible()));
  await show(".agentFlow");
  await shot("mobile-lab");
  await show(".win");
  await shot("mobile-memory");
  console.log(errors);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
