import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1120, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") {
        console.log(m.text().slice(-550));
        errors.push(m.text());
      }
    });
    await page.addInitScript(() => {
      window.phases = [];
      window.marks = [];
      new MutationObserver(() => {
        const html = document.documentElement;
        const state = html?.dataset.opening || "idle";
        if (state !== phases.at(-1)) phases.push(state);
        if (
          document
            .querySelector(".hero .art")
            ?.style.getPropertyValue("--entry") &&
          state !== "idle"
        ) {
          marks.push([
            performance.now(),
            document
              .querySelector(".hero .art")
              .style.getPropertyValue("--entry"),
            document
              .querySelector(".hero .art")
              .style.getPropertyValue("--studio"),
          ]);
        }
      }).observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "data-opening"],
      });
    });
    await page.goto("http://127.0.0.1:3177/", {
      waitUntil: "domcontentloaded",
    });
    assert.equal(await page.locator(".still,.skip").count(), 0);
    await page.waitForFunction(() => window.marks.length > 1, null, {
      timeout: 15000,
    });
    await page.evaluate(
      () => (window.initial = document.querySelector(".hero canvas")),
    );
    for (const [key, level, name] of [
      ["--entry", 0.89, "solid"],
      ["--studio", 0.005, "particles"],
      ["--studio", 0.64, "return"],
    ]) {
      await page.waitForFunction(
        ([k, l]) =>
          Number(
            document.querySelector(".hero .art").style.getPropertyValue(k),
          ) > l || !document.documentElement.dataset.opening,
        [key, level],
      );
      await page.screenshot({ path: "/private/tmp/" + name + width + ".png" });
    }
    await page.waitForFunction(() => !document.documentElement.dataset.opening);
    console.log(
      width,
      await page.evaluate(() => [
        phases,
        marks.length,
        marks.at(-1)[0] - marks[0][0],
      ]),
    );
    assert(
      await page.evaluate(
        () =>
          initial === document.querySelector(".hero canvas") &&
          phases.includes("assemble") &&
          !location.hash &&
          scrollY === 0,
      ),
    );
    await page.reload();
    await page.locator(".hero canvas").waitFor();
    assert(!(await page.evaluate(() => phases.includes("prepare"))));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => sessionStorage.removeItem("dice"));
    await page.reload();
    await page.locator(".hero canvas").waitFor();
    assert(!(await page.evaluate(() => phases.includes("prepare"))));
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
