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
    await page.addInitScript(() => {
      sessionStorage.dice = "1";
      // Only the test retains the previous WebGL frame for inspection.
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        kind,
        options,
        ...rest
      ) {
        if (kind === "webgl2")
          options = { ...options, preserveDrawingBuffer: true };
        return context.call(this, kind, options, ...rest);
      };
      window.coverage = [];
      const push = history.pushState.bind(history);
      history.pushState = (...args) => {
        const canvas = document.querySelector(".hero canvas");
        const gl = canvas.getContext("webgl2");
        const pixel = new Uint8Array(4);
        const corners = [];
        for (const x of [0, canvas.width - 1])
          for (const y of [0, canvas.height - 1]) {
            gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            corners.push(pixel[3]);
          }
        coverage.push(corners);
        return push(...args);
      };
    });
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
    const b = await page.locator(".hero .die").boundingBox(),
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
    const start = await page.evaluate(() => performance.now());
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await page.waitForURL(/#\w+/, { timeout: 10000 });
    const elapsed = (await page.evaluate(() => performance.now())) - start;
    assert(elapsed >= 1650, "navigation started before coverage");
    await page.waitForSelector("html[data-flight]", { state: "detached" });
    assert(await page.evaluate(() => scrollY > 0));
    console.log("coverage ms", elapsed);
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
        await page.waitForSelector("html[data-flight]", { state: "detached" });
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
        await page.waitForSelector("html[data-flight]", { state: "detached" });
        assert.equal(new URL(page.url()).hash, "#" + id);
        console.log(id, "passed");
      }
    assert.equal(await page.evaluate(() => sizes.length), 1);
    const frames = await page.evaluate(() => coverage);
    assert.equal(frames.length, mobile ? 1 : 13);
    assert(
      frames.flat().every((alpha) => alpha === 255),
      JSON.stringify(frames),
    );
    console.log(frames.length, "fully covered frames");
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  console.log("console errors", errors);
  await browser.close();
}
