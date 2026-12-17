import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = "http://127.0.0.1:3177/";
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const $ = (s) => page.locator(s);
const check = async () => {
  await page.waitForTimeout(200);
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    page.url(),
  );
};
try {
  await page.goto(url);
  await page.waitForSelector(".hero canvas");
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await check();
    for (const id of [
      "work",
      "architecture",
      "lab",
      "achievements",
      "experience",
      "contact",
    ]) {
      await page.evaluate(
        (id) => document.getElementById(id).scrollIntoView(),
        id,
      );
      await page.waitForTimeout(220);
      if (width !== 320)
        await page.screenshot({
          path: "/private/tmp/port-" + width + id + ".png",
        });
      await check();
    }
  }
  await page.setViewportSize({ width: 1280, height: 840 });
  await $(".indexBar button").click();
  await $(".indexBar a[href='#architecture']").click();
  await page.waitForURL("**/#architecture");
  await page.goBack();
  await page.goForward();
  await page.waitForURL("**/#architecture");
  for (const b of await $("#architecture .switches button").all()) {
    await b.click();
    for (const node of await $(".orbit button").all()) {
      await node.click();
      assert((await node.getAttribute("aria-pressed")) === "true");
    }
  }
  for (const b of await $("#lab .switches button").all()) {
    await b.click();
    await $("#lab .pill").click();
    await $("#lab .pill").filter({ hasText: "Approve" }).waitFor();
    await $("#lab .pill").click();
    await $("#lab .pill").filter({ hasText: "Restart" }).waitFor();
    assert(!(await $("#lab pre").innerText()).includes('"output": null'));
    console.log(await b.innerText(), "approved");
  }
  await $("#lab .pill").click();
  await $("#lab .pill").click();
  await page.getByText("Decline", { exact: true }).click();
  assert((await $("#lab pre").innerText()).includes('"output": null'));
  await $("#work .manifest button").last().click();
  await $("#work .signal button").first().click();
  await $("#work .capture").first().click();
  await page.keyboard.press("Escape");
  const pdf = await page.request.get(url + "resume/Khushi-Parmar.pdf");
  assert.equal((await pdf.body()).slice(0, 4).toString(), "%PDF");
  const links = await page
    .locator('a[href^="/projects/"]')
    .evaluateAll((as) => [...new Set(as.map((a) => a.href))]);
  assert(links.length === 5);
  for (const link of links) {
    await page.goto(link);
    assert(await $("h1").count());
    assert((await $(".blueprint li").count()) >= 4);
    for (const width of [1360, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      await check();
    }
    console.log(link);
  }
  console.log(errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
