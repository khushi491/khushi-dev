import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: mobile ? 390 : 1120, height: 844 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => (sessionStorage.dice = "1"));
    await page.goto("http://127.0.0.1:3177/");
    const canvas = page.locator(".hero canvas");
    await canvas.waitFor();
    await page.waitForFunction(
      () => document.querySelector(".hero canvas").width !== 300,
    );
    await page.waitForTimeout(350);
    await page.evaluate(() => {
      const c = document.querySelector(".hero canvas");
      window.original = c;
      window.sizes = [c.width];
      new MutationObserver(() => {
        if (c.width !== sizes.at(-1)) sizes.push(c.width);
      }).observe(c, { attributes: true, attributeFilter: ["width"] });
    });
    await page.waitForTimeout(1800);
    const idle = await canvas.screenshot();
    await page.waitForTimeout(1200);
    assert(!idle.equals(await canvas.screenshot()), "idle pose should animate");
    console.log("idle canvas widths", await page.evaluate(() => sizes));
    await page.screenshot({
      path: mobile
        ? "/private/tmp/dice-touch.png"
        : "/private/tmp/dice-fixed.png",
    });
    const b = await canvas.boundingBox(),
      x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    if (mobile) {
      const session = await page.context().newCDPSession(page);
      for (const [type, dx] of [
        ["touchStart", 0],
        ["touchMove", 35],
        ["touchMove", 85],
        ["touchEnd", 0],
      ])
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: type === "touchEnd" ? [] : [{ x: x + dx, y }],
        });
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      for (const d of [130, -120, 140, -85, 54])
        await page.mouse.move(x + d, y + d * 0.4, { steps: 3 });
      await page.mouse.up();
    }
    await page.waitForTimeout(1200);
    assert.equal(new URL(page.url()).hash, "");
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await page.waitForURL(/#\w+/, { timeout: 10000 });
    console.log(mobile ? "touch" : "mouse", page.url());
    if (!mobile)
      for (const [i, id] of [
        "about",
        "work",
        "architecture",
        "lab",
        "achievements",
        "experience",
      ].entries()) {
        await page.waitForTimeout(350);
        await page.evaluate(() => {
          location.hash = "home";
        });
        await page.waitForTimeout(350);
        await page.evaluate((i) => {
          const a = document.querySelectorAll(".faces a");
          a[i].click();
          a[(i + 1) % 6].click();
        }, i);
        assert.equal(
          await page.evaluate(() => scrollY),
          0,
          "scroll began before exit",
        );
        await page.waitForURL(/#(?!home)\w+/, { timeout: 10000 });
        assert.equal(new URL(page.url()).hash, "#" + id);
        assert(
          await page.evaluate(
            () => original === document.querySelector(".hero canvas"),
          ),
        );
        await page.waitForTimeout(350);
        await page.evaluate(() => {
          location.hash = "home";
        });
        await page.waitForTimeout(650);
        await page.mouse.click(x, y);
        assert.equal(
          await page.evaluate(() => scrollY),
          0,
          "scroll began before exit",
        );
        await page.waitForURL(/#(?!home)\w+/, { timeout: 10000 });
        assert.equal(new URL(page.url()).hash, "#" + id);
        console.log(id, "passed");
      }
    assert.equal(await page.evaluate(() => sizes.length), 1);
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  console.log("console errors", errors);
  await browser.close();
}
